// apps/web/app/api/satellite-stats/route.ts
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const CLIENT_ID = process.env.COPERNICUS_CLIENT_ID;
const CLIENT_SECRET = process.env.COPERNICUS_CLIENT_SECRET;

function getFincaBoundary() {
  const raw = process.env.FARM_BOUNDARY_JSON;
  if (!raw) {
    throw new Error("FARM_BOUNDARY_JSON env var missing");
  }
  return JSON.parse(raw);
}

const TOKEN_URL =
  "https://identity.dataspace.copernicus.eu/auth/realms/CDSE/protocol/openid-connect/token";
const STATS_URL = "https://sh.dataspace.copernicus.eu/api/v1/statistics";

/** Evalscripts por índice. Todos devuelven FLOAT32 + dataMask (requisito de la Statistical API). */
const EVALSCRIPTS: Record<string, string> = {
  NDVI: `//VERSION=3
function setup() {
  return {
    input: ["B04", "B08", "dataMask"],
    output: [
      { id: "value", bands: 1, sampleType: "FLOAT32" },
      { id: "dataMask", bands: 1 }
    ]
  };
}
function evaluatePixel(s) {
  return { value: [(s.B08 - s.B04) / (s.B08 + s.B04)], dataMask: [s.dataMask] };
}`,

  NDMI: `//VERSION=3
function setup() {
  return {
    input: ["B08", "B11", "dataMask"],
    output: [
      { id: "value", bands: 1, sampleType: "FLOAT32" },
      { id: "dataMask", bands: 1 }
    ]
  };
}
function evaluatePixel(s) {
  return { value: [(s.B08 - s.B11) / (s.B08 + s.B11)], dataMask: [s.dataMask] };
}`,

  BSI: `//VERSION=3
function setup() {
  return {
    input: ["B02", "B04", "B08", "B11", "dataMask"],
    output: [
      { id: "value", bands: 1, sampleType: "FLOAT32" },
      { id: "dataMask", bands: 1 }
    ]
  };
}
function evaluatePixel(s) {
  const num = (s.B11 + s.B04) - (s.B08 + s.B02);
  const den = (s.B11 + s.B04) + (s.B08 + s.B02) + 1e-6;
  return { value: [num / den], dataMask: [s.dataMask] };
}`,

  NDWI: `//VERSION=3
function setup() {
  return {
    input: ["B03", "B08", "dataMask"],
    output: [
      { id: "value", bands: 1, sampleType: "FLOAT32" },
      { id: "dataMask", bands: 1 }
    ]
  };
}
function evaluatePixel(s) {
  return { value: [(s.B03 - s.B08) / (s.B03 + s.B08)], dataMask: [s.dataMask] };
}`,
};

const SUPPORTED = Object.keys(EVALSCRIPTS);

// --- Token cache ---
let cachedToken: { value: string; expiresAt: number } | null = null;

async function getAccessToken(forceRefresh = false): Promise<string> {
  if (
    !forceRefresh &&
    cachedToken &&
    Date.now() < cachedToken.expiresAt - 60_000
  ) {
    return cachedToken.value;
  }
  const body = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: CLIENT_ID!,
    client_secret: CLIENT_SECRET!,
  });
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!res.ok)
    throw new Error(`OAuth error ${res.status}: ${await res.text()}`);
  const data = await res.json();
  cachedToken = {
    value: data.access_token,
    expiresAt: Date.now() + (data.expires_in ?? 600) * 1000,
  };
  return cachedToken.value;
}

// --- Series cache (in-memory, TTL 10 min) ---
interface SeriesPoint {
  from: string;
  to: string;
  mean: number;
  min: number;
  max: number;
  stDev: number;
}

const seriesCache = new Map<
  string,
  { data: SeriesPoint[]; expiresAt: number }
>();
const SERIES_TTL_MS = 10 * 60 * 1000;
const SERIES_MAX_SIZE = 200;

function cacheGet(key: string): SeriesPoint[] | null {
  const entry = seriesCache.get(key);
  if (!entry) return null;
  if (Date.now() >= entry.expiresAt) {
    seriesCache.delete(key);
    return null;
  }
  return entry.data;
}

function cacheSet(key: string, data: SeriesPoint[]): void {
  if (seriesCache.size >= SERIES_MAX_SIZE) {
    const oldest = seriesCache.keys().next().value;
    if (oldest) seriesCache.delete(oldest);
  }
  seriesCache.set(key, { data, expiresAt: Date.now() + SERIES_TTL_MS });
}

// --- fetch con retry + timeout ---
async function fetchWithRetry(
  url: string,
  init: RequestInit,
  attempts = 3,
): Promise<Response> {
  let lastErr: unknown;
  for (let i = 0; i < attempts; i++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25_000);
    try {
      const res = await fetch(url, { ...init, signal: controller.signal });
      clearTimeout(timer);
      // 2xx o 4xx → no reintentar (el cliente decide)
      if (res.ok || res.status < 500) return res;
      // 5xx → reintentar
      lastErr = new Error(
        `HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`,
      );
    } catch (e) {
      clearTimeout(timer);
      lastErr = e;
    }
    // backoff: 1s, 2s, ...
    if (i < attempts - 1) {
      await new Promise((r) => setTimeout(r, 1000 * (i + 1)));
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}

async function fetchIndexSeries(
  index: string,
  from: string,
  to: string,
): Promise<SeriesPoint[]> {
  const evalscript = EVALSCRIPTS[index];

  const requestBody = {
    input: {
      bounds: {
        geometry: getFincaBoundary().geometry,
        properties: { crs: "http://www.opengis.net/def/crs/OGC/1.3/CRS84" },
      },
      data: [
        {
          type: "sentinel-2-l2a",
          dataFilter: { timeRange: { from, to }, maxCloudCoverage: 40 },
        },
      ],
    },
    aggregation: {
      timeRange: { from, to },
      aggregationInterval: { of: "P5D" },
      evalscript,
      resx: 0.0001134,
      resy: 0.0000898,
    },
    calculations: {
      default: { statistics: { mean: {}, min: {}, max: {}, stDev: {} } },
    },
  };

  const doFetch = async (token: string) =>
    fetchWithRetry(STATS_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(requestBody),
    });

  let token = await getAccessToken();
  let res = await doFetch(token);

  // Si Sentinel Hub dice 401 → refrescamos token y reintentamos una vez
  if (res.status === 401) {
    token = await getAccessToken(true);
    res = await doFetch(token);
  }

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`[${index}] ${res.status}: ${body.slice(0, 500)}`);
  }

  const json = await res.json();

  return (json.data ?? [])
    .map((d: any): SeriesPoint | null => {
      const stats = d.outputs?.value?.bands?.B0?.stats;
      if (!stats || stats.mean == null) return null;
      return {
        from: d.interval?.from,
        to: d.interval?.to,
        mean: stats.mean,
        min: stats.min,
        max: stats.max,
        stDev: stats.stDev,
      };
    })
    .filter((p: SeriesPoint | null): p is SeriesPoint => p != null);
}

export async function POST(req: NextRequest) {
  if (!CLIENT_ID || !CLIENT_SECRET) {
    return NextResponse.json(
      { error: "Faltan COPERNICUS_CLIENT_ID / COPERNICUS_CLIENT_SECRET" },
      { status: 500 },
    );
  }

  let body: { from?: string; to?: string; index?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body JSON inválido" }, { status: 400 });
  }

  const { from, to, index = "NDVI" } = body;

  if (!from || !to) {
    return NextResponse.json(
      { error: "Faltan los campos `from` y `to` (ISO 8601)" },
      { status: 400 },
    );
  }

  if (!SUPPORTED.includes(index)) {
    return NextResponse.json(
      {
        error: `Índice no soportado: ${index}. Opciones: ${SUPPORTED.join(", ")}`,
      },
      { status: 400 },
    );
  }

  const cacheKey = `${index}|${from}|${to}`;
  const cached = cacheGet(cacheKey);
  if (cached) {
    return NextResponse.json({ index, series: cached, cached: true });
  }

  try {
    const series = await fetchIndexSeries(index, from, to);
    cacheSet(cacheKey, series);
    return NextResponse.json({ index, series });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.error(`[satellite-stats] ${cacheKey} →`, message);
    return NextResponse.json(
      { error: "Statistical API error", detail: message },
      { status: 502 },
    );
  }
}
