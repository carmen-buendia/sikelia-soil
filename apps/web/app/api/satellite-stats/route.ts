import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import os from "os";
import { getCurrentUserId } from "@/lib/auth/getCurrentUser";
import { getFarmByUserId } from "@sikelia-soil/db";

const CLIENT_ID = process.env.COPERNICUS_CLIENT_ID;
const CLIENT_SECRET = process.env.COPERNICUS_CLIENT_SECRET;

const IDENTITY_HOST = ["identity", "dataspace", "copernicus", "eu"].join(".");
const SH_HOST = ["sh", "dataspace", "copernicus", "eu"].join(".");
const OGC_HOST = ["www", "opengis", "net"].join(".");

const TOKEN_URL = `https://${IDENTITY_HOST}/auth/realms/CDSE/protocol/openid-connect/token`;
const STATS_URL = `https://${SH_HOST}/api/v1/statistics`;
const CRS_URI = `http://${OGC_HOST}/def/crs/OGC/1.3/CRS84`;

const BASE_CACHE_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "sikelia-satellite-cache")
  : path.join(process.cwd(), ".satellite-cache");

const STATS_CACHE_DIR = path.join(BASE_CACHE_DIR, "stats");

const EVALSCRIPTS: Record<string, string> = {
  NDVI: `//VERSION=3
function setup() {
  return {
    input: [{ bands: ["B04", "B08", "dataMask"] }],
    output: [
      { id: "value", bands: 1, sampleType: "FLOAT32" },
      { id: "dataMask", bands: 1 }
    ]
  };
}
function evaluatePixel(s) {
  const zero = new Array(1).fill(0);
  if (s.dataMask === 0) return { value: zero, dataMask: zero };
  const den = s.B08 + s.B04;
  const val = den === 0 ? 0 : (s.B08 - s.B04) / den;
  return { value: [Number.isFinite(val) ? val : 0], dataMask: [s.dataMask] };
}`,

  NDMI: `//VERSION=3
function setup() {
  return {
    input: [{ bands: ["B08", "B11", "dataMask"] }],
    output: [
      { id: "value", bands: 1, sampleType: "FLOAT32" },
      { id: "dataMask", bands: 1 }
    ]
  };
}
function evaluatePixel(s) {
  const zero = new Array(1).fill(0);
  if (s.dataMask === 0) return { value: zero, dataMask: zero };
  const den = s.B08 + s.B11;
  const val = den === 0 ? 0 : (s.B08 - s.B11) / den;
  return { value: [Number.isFinite(val) ? val : 0], dataMask: [s.dataMask] };
}`,

  BSI: `//VERSION=3
function setup() {
  return {
    input: [{ bands: ["B02", "B04", "B08", "B11", "dataMask"] }],
    output: [
      { id: "value", bands: 1, sampleType: "FLOAT32" },
      { id: "dataMask", bands: 1 }
    ]
  };
}
function evaluatePixel(s) {
  const zero = new Array(1).fill(0);
  if (s.dataMask === 0) return { value: zero, dataMask: zero };
  const num = (s.B11 + s.B04) - (s.B08 + s.B02);
  const den = (s.B11 + s.B04) + (s.B08 + s.B02);
  const val = den === 0 ? 0 : num / den;
  return { value: [Number.isFinite(val) ? val : 0], dataMask: [s.dataMask] };
}`,

  NDWI: `//VERSION=3
function setup() {
  return {
    input: [{ bands: ["B03", "B08", "dataMask"] }],
    output: [
      { id: "value", bands: 1, sampleType: "FLOAT32" },
      { id: "dataMask", bands: 1 }
    ]
  };
}
function evaluatePixel(s) {
  const zero = new Array(1).fill(0);
  if (s.dataMask === 0) return { value: zero, dataMask: zero };
  const den = s.B03 + s.B08;
  const val = den === 0 ? 0 : (s.B03 - s.B08) / den;
  return { value: [Number.isFinite(val) ? val : 0], dataMask: [s.dataMask] };
}`,
};

const SUPPORTED = Object.keys(EVALSCRIPTS);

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
const SERIES_TTL_MS = 5 * 24 * 60 * 60 * 1000;
const SERIES_MAX_SIZE = 200;

async function cacheGet(key: string): Promise<SeriesPoint[] | null> {
  const memEntry = seriesCache.get(key);
  if (memEntry && Date.now() < memEntry.expiresAt) {
    return memEntry.data;
  }

  try {
    const hash = crypto.createHash("sha256").update(key).digest("hex");
    const filePath = path.join(STATS_CACHE_DIR, `${hash}.json`);
    const raw = await fs.readFile(filePath, "utf-8");
    const parsed = JSON.parse(raw) as {
      data: SeriesPoint[];
      expiresAt: number;
    };

    if (Date.now() < parsed.expiresAt) {
      seriesCache.set(key, parsed);
      return parsed.data;
    }
  } catch {
    // No existe en disco aún
  }

  return null;
}

async function cacheSet(key: string, data: SeriesPoint[]): Promise<void> {
  const entry = { data, expiresAt: Date.now() + SERIES_TTL_MS };

  if (seriesCache.size >= SERIES_MAX_SIZE) {
    const oldest = seriesCache.keys().next().value;
    if (oldest) seriesCache.delete(oldest);
  }
  seriesCache.set(key, entry);

  try {
    const hash = crypto.createHash("sha256").update(key).digest("hex");
    const filePath = path.join(STATS_CACHE_DIR, `${hash}.json`);
    await fs.mkdir(STATS_CACHE_DIR, { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(entry), "utf-8");
  } catch (err) {
    console.warn("[satellite-stats] No se pudo escribir caché en disco:", err);
  }
}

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
      if (res.ok || res.status < 500) return res;
      lastErr = new Error(
        `HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`,
      );
    } catch (e) {
      clearTimeout(timer);
      lastErr = e;
    }
    if (i < attempts - 1) {
      await new Promise((r) => setTimeout(r, 1000 * (i + 1)));
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}

async function fetchIndexSeries(
  geometry: unknown,
  index: string,
  from: string,
  to: string,
): Promise<SeriesPoint[]> {
  const evalscript = EVALSCRIPTS[index];

  const requestBody = {
    input: {
      bounds: {
        geometry,
        properties: { crs: CRS_URI },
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
      aggregationInterval: { of: "P10D" },
      evalscript,
      width: 64,
      height: 64,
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
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!CLIENT_ID || !CLIENT_SECRET) {
    return NextResponse.json(
      { error: "Faltan COPERNICUS_CLIENT_ID / COPERNICUS_CLIENT_SECRET" },
      { status: 500 },
    );
  }

  let body: { from?: string; to?: string; index?: string; refresh?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body JSON inválido" }, { status: 400 });
  }

  const { from, to, index = "NDVI", refresh = false } = body;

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

  const farm = await getFarmByUserId(userId);
  const boundary = farm?.boundaryGeoJson as any;
  const geometry = boundary?.type === "Feature" ? boundary.geometry : boundary;

  if (!geometry) {
    return NextResponse.json(
      { index, series: [], unconfigured: true },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  }

  const cacheKey = `${userId}|${index}|${from}|${to}`;
  if (!refresh) {
    const cached = await cacheGet(cacheKey);
    if (cached) {
      return NextResponse.json(
        { index, series: cached, cached: true },
        { headers: { "Cache-Control": "private, no-store" } },
      );
    }
  }

  if (process.env.SATELLITE_OFFLINE_ONLY === "true") {
    return NextResponse.json(
      { index, series: [], offlineLocked: true },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  }
  try {
    const series = await fetchIndexSeries(geometry, index, from, to);
    await cacheSet(cacheKey, series);
    return NextResponse.json(
      { index, series },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return NextResponse.json(
      { error: "Statistical API error", detail: message },
      { status: 502 },
    );
  }
}
