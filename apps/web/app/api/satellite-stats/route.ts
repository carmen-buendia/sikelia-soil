import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import os from "os";
import type { Feature, Geometry } from "geojson";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { getFarmByUserId } from "@sikelia-soil/db";
import { resolveCopernicusCreds } from "@/lib/copernicus/credentials";
import { rateLimit } from "../rateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const isProd = process.env.NODE_ENV === "production";

const IDENTITY_HOST = ["identity", "dataspace", "copernicus", "eu"].join(".");
const SH_HOST = ["sh", "dataspace", "copernicus", "eu"].join(".");
const OGC_HOST = ["www", "opengis", "net"].join(".");

const TOKEN_URL =
  "https://" +
  IDENTITY_HOST +
  "/auth/realms/CDSE/protocol/openid-connect/token";
const STATS_URL = "https://" + SH_HOST + "/api/v1/statistics";
const CRS_URI = "http://" + OGC_HOST + "/def/crs/OGC/1.3/CRS84";

const MAX_RANGE_DAYS = 730;

const BASE_CACHE_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "sikelia-satellite-cache")
  : path.join(process.cwd(), ".satellite-cache");
const STATS_CACHE_DIR = path.join(BASE_CACHE_DIR, "stats");

const MULTI_EVALSCRIPT = [
  "//VERSION=3",
  "function setup() {",
  "  return {",
  '    input: [{ bands: ["B02", "B03", "B04", "B05", "B08", "B11", "dataMask"] }],',
  "    output: [",
  '      { id: "ndvi", bands: 1, sampleType: "FLOAT32" },',
  '      { id: "ndvi_green", bands: 1, sampleType: "FLOAT32" },',
  '      { id: "ndmi", bands: 1, sampleType: "FLOAT32" },',
  '      { id: "bsi", bands: 1, sampleType: "FLOAT32" },',
  '      { id: "ndwi", bands: 1, sampleType: "FLOAT32" },',
  '      { id: "red_edge_ndvi", bands: 1, sampleType: "FLOAT32" },',
  '      { id: "re_ndwi", bands: 1, sampleType: "FLOAT32" },',
  '      { id: "ndi45", bands: 1, sampleType: "FLOAT32" },',
  '      { id: "dataMask", bands: 1 }',
  "    ]",
  "  };",
  "}",
  "function evaluatePixel(s) {",
  "  const zero = [0];",
  "  if (s.dataMask === 0) {",
  "    return {",
  "      ndvi: zero,",
  "      ndvi_green: zero,",
  "      ndmi: zero,",
  "      bsi: zero,",
  "      ndwi: zero,",
  "      red_edge_ndvi: zero,",
  "      re_ndwi: zero,",
  "      ndi45: zero,",
  "      dataMask: zero",
  "    };",
  "  }",
  "  const ndviDen = s.B08 + s.B04;",
  "  const ndvi = ndviDen === 0 ? 0 : (s.B08 - s.B04) / ndviDen;",
  "  const gndviDen = s.B08 + s.B03;",
  "  const ndvi_green = gndviDen === 0 ? 0 : (s.B08 - s.B03) / gndviDen;",
  "  const ndmiDen = s.B08 + s.B11;",
  "  const ndmi = ndmiDen === 0 ? 0 : (s.B08 - s.B11) / ndmiDen;",
  "  const bsiDen = (s.B11 + s.B04) + (s.B08 + s.B02);",
  "  const bsi = bsiDen === 0 ? 0 : ((s.B11 + s.B04) - (s.B08 + s.B02)) / bsiDen;",
  "  const ndwiDen = s.B03 + s.B08;",
  "  const ndwi = ndwiDen === 0 ? 0 : (s.B03 - s.B08) / ndwiDen;",
  "  const ndreDen = s.B08 + s.B05;",
  "  const red_edge_ndvi = ndreDen === 0 ? 0 : (s.B08 - s.B05) / ndreDen;",
  "  const reNdwiDen = s.B05 + s.B08;",
  "  const re_ndwi = reNdwiDen === 0 ? 0 : (s.B05 - s.B08) / reNdwiDen;",
  "  const ndi45Den = s.B05 + s.B04;",
  "  const ndi45 = ndi45Den === 0 ? 0 : (s.B05 - s.B04) / ndi45Den;",
  "  return {",
  "    ndvi: [Number.isFinite(ndvi) ? ndvi : 0],",
  "    ndvi_green: [Number.isFinite(ndvi_green) ? ndvi_green : 0],",
  "    ndmi: [Number.isFinite(ndmi) ? ndmi : 0],",
  "    bsi: [Number.isFinite(bsi) ? bsi : 0],",
  "    ndwi: [Number.isFinite(ndwi) ? ndwi : 0],",
  "    red_edge_ndvi: [Number.isFinite(red_edge_ndvi) ? red_edge_ndvi : 0],",
  "    re_ndwi: [Number.isFinite(re_ndwi) ? re_ndwi : 0],",
  "    ndi45: [Number.isFinite(ndi45) ? ndi45 : 0],",
  "    dataMask: [s.dataMask]",
  "  };",
  "}",
].join("\n");

type Index =
  | "NDVI"
  | "NDVI_GREEN"
  | "NDMI"
  | "BSI"
  | "NDWI"
  | "RED_EDGE_NDVI"
  | "RE_NDWI"
  | "NDI45";

const OUTPUT_ID: Record<Index, string> = {
  NDVI: "ndvi",
  NDVI_GREEN: "ndvi_green",
  NDMI: "ndmi",
  BSI: "bsi",
  NDWI: "ndwi",
  RED_EDGE_NDVI: "red_edge_ndvi",
  RE_NDWI: "re_ndwi",
  NDI45: "ndi45",
};

function numeric(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string") {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  if (Array.isArray(v) && v.length > 0) return numeric(v[0]);
  return null;
}

const ALL_INDICES = Object.keys(OUTPUT_ID) as Index[];

const tokensByClientId = new Map<
  string,
  { value: string; expiresAt: number }
>();

async function getAccessToken(
  clientId: string,
  clientSecret: string,
  forceRefresh = false,
): Promise<string> {
  const cached = tokensByClientId.get(clientId);
  if (!forceRefresh && cached && Date.now() < cached.expiresAt - 60_000) {
    return cached.value;
  }
  const body = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: clientId,
    client_secret: clientSecret,
  });
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!res.ok) {
    throw new Error("OAuth error " + res.status + ": " + (await res.text()));
  }
  const data = await res.json();
  const entry = {
    value: data.access_token as string,
    expiresAt: Date.now() + (data.expires_in ?? 600) * 1000,
  };
  tokensByClientId.set(clientId, entry);
  return entry.value;
}

interface SeriesPoint {
  from: string;
  to: string;
  mean: number;
  min: number;
  max: number;
  stDev: number;
}
type MultiSeries = Record<Index, SeriesPoint[]>;

const seriesCache = new Map<string, { data: MultiSeries; expiresAt: number }>();
const inflightStats = new Map<string, Promise<MultiSeries>>();

const SERIES_TTL_MS = 5 * 24 * 60 * 60 * 1000;
const EMPTY_SERIES_TTL_MS = 60 * 60 * 1000;
const SERIES_MAX_SIZE = 200;

function hasAnyData(data: MultiSeries): boolean {
  return Object.values(data).some(
    (arr) => Array.isArray(arr) && arr.length > 0,
  );
}

async function cacheGet(key: string): Promise<MultiSeries | null> {
  const memEntry = seriesCache.get(key);
  if (memEntry && Date.now() < memEntry.expiresAt) return memEntry.data;

  try {
    const hash = crypto.createHash("sha256").update(key).digest("hex");
    const filePath = path.join(STATS_CACHE_DIR, hash + ".json");
    const raw = await fs.readFile(filePath, "utf-8");
    const parsed = JSON.parse(raw) as { data: MultiSeries; expiresAt: number };
    if (Date.now() < parsed.expiresAt) {
      seriesCache.set(key, parsed);
      return parsed.data;
    }
  } catch {
    // miss
  }
  return null;
}

async function cacheSet(key: string, data: MultiSeries): Promise<void> {
  const ttl = hasAnyData(data) ? SERIES_TTL_MS : EMPTY_SERIES_TTL_MS;
  const entry = { data, expiresAt: Date.now() + ttl };
  if (seriesCache.size >= SERIES_MAX_SIZE) {
    const oldest = seriesCache.keys().next().value;
    if (oldest) seriesCache.delete(oldest);
  }
  seriesCache.set(key, entry);
  try {
    const hash = crypto.createHash("sha256").update(key).digest("hex");
    const filePath = path.join(STATS_CACHE_DIR, hash + ".json");
    await fs.mkdir(STATS_CACHE_DIR, { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(entry), "utf-8");
  } catch (err) {
    console.warn("[satellite-stats] cache write failed:", err);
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
        "HTTP " + res.status + ": " + (await res.text()).slice(0, 200),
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

async function fetchMultiSeries(
  geometry: Geometry,
  indices: Index[],
  from: string,
  to: string,
  clientId: string,
  clientSecret: string,
): Promise<MultiSeries> {
  const requestBody = {
    input: {
      bounds: { geometry, properties: { crs: CRS_URI } },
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
      evalscript: MULTI_EVALSCRIPT,
      width: 10,
      height: 10,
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
        Authorization: "Bearer " + token,
      },
      body: JSON.stringify(requestBody),
    });

  let token = await getAccessToken(clientId, clientSecret);
  let res = await doFetch(token);
  if (res.status === 401) {
    token = await getAccessToken(clientId, clientSecret, true);
    res = await doFetch(token);
  }
  if (!res.ok) {
    const body = await res.text();
    throw new Error("[multi] " + res.status + ": " + body.slice(0, 500));
  }

  const json = await res.json();

  const out = {} as MultiSeries;
  for (const idx of indices) out[idx] = [];

  for (const d of json.data ?? []) {
    for (const idx of indices) {
      const outputId = OUTPUT_ID[idx];
      const stats = d.outputs?.[outputId]?.bands?.B0?.stats;
      if (!stats) continue;

      const mean = numeric(stats.mean);
      if (mean == null) continue;

      out[idx].push({
        from: d.interval?.from,
        to: d.interval?.to,
        mean,
        min: numeric(stats.min) ?? 0,
        max: numeric(stats.max) ?? 0,
        stDev: numeric(stats.stDev) ?? 0,
      });
    }
  }
  return out;
}
function validateDateRange(
  from: unknown,
  to: unknown,
): { from: string; to: string } | { error: string } {
  if (typeof from !== "string" || typeof to !== "string") {
    return { error: "from and to must be ISO 8601 strings" };
  }
  const f = new Date(from);
  const t = new Date(to);
  if (isNaN(f.getTime()) || isNaN(t.getTime())) {
    return { error: "Invalid ISO 8601 date" };
  }
  if (t <= f) return { error: "to must be after from" };
  const days = (t.getTime() - f.getTime()) / (1000 * 60 * 60 * 24);
  if (days > MAX_RANGE_DAYS) {
    return { error: "Range exceeds " + MAX_RANGE_DAYS + " days" };
  }
  if (t > new Date()) return { error: "to cannot be in the future" };
  return { from: f.toISOString(), to: t.toISOString() };
}
interface StatsRequestBody {
  index?: unknown;
  indices?: unknown;
  from?: unknown;
  to?: unknown;
  refresh?: boolean;
}
export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const creds = await resolveCopernicusCreds(user.id, user.email);
  if (!creds) {
    return NextResponse.json(
      {
        error:
          "Copernicus no configurado. Añade tus credenciales en /configuration/copernicus.",
      },
      { status: 412 },
    );
  }

  const rl = rateLimit({
    key: "satstats:" + user.id,
    max: creds.source === "env" ? 20 : 60,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests" },
      {
        status: 429,
        headers: {
          "Retry-After": String(Math.ceil((rl.retryAfterMs ?? 60_000) / 1000)),
        },
      },
    );
  }
  let body: StatsRequestBody;
  try {
    body = (await req.json()) as StatsRequestBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const hasIndices = Array.isArray(body?.indices);
  const hasIndex = typeof body?.index === "string";
  if (!hasIndex && !hasIndices) {
    return NextResponse.json(
      { error: "Provide either index (string) or indices (array)" },
      { status: 400 },
    );
  }
  const indices: Index[] = hasIndices
    ? (body.indices as Index[])
    : ([body.index] as Index[]);
  if (indices.length === 0) {
    return NextResponse.json({ error: "indices required" }, { status: 400 });
  }
  for (const idx of indices) {
    if (!(idx in OUTPUT_ID)) {
      return NextResponse.json(
        {
          error:
            "Unsupported index: " +
            idx +
            ". Options: " +
            ALL_INDICES.join(", "),
        },
        { status: 400 },
      );
    }
  }
  const { from: rawFrom, to: rawTo, refresh = false } = body;
  const validated = validateDateRange(rawFrom, rawTo);
  if ("error" in validated) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }
  let farm;
  try {
    farm = await getFarmByUserId(user.id);
  } catch (dbErr) {
    console.error("[satellite-stats] DB error leyendo finca:", dbErr);
    return NextResponse.json(
      { error: "Database temporarily unavailable" },
      { status: 503 },
    );
  }
  const boundary = farm?.boundaryGeoJson as
    | Feature
    | Geometry
    | null
    | undefined;
  const geometry =
    boundary && "type" in boundary && boundary.type === "Feature"
      ? boundary.geometry
      : (boundary as Geometry | null | undefined);
  if (!geometry) {
    return NextResponse.json(
      { series: {}, unconfigured: true },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  }
  const geomHash = crypto
    .createHash("sha256")
    .update(JSON.stringify(geometry))
    .digest("hex")
    .slice(0, 16);
  const sortedIndices = [...indices].sort().join(",");
  const cacheKey = [
    user.id,
    sortedIndices,
    validated.from,
    validated.to,
    geomHash,
  ].join("|");
  if (!refresh) {
    const cached = await cacheGet(cacheKey);
    if (cached) {
      if (hasIndices) {
        return NextResponse.json(
          { series: cached, cached: true },
          { headers: { "Cache-Control": "private, no-store" } },
        );
      }
      return NextResponse.json(
        { index: indices[0], series: cached[indices[0]], cached: true },
        { headers: { "Cache-Control": "private, no-store" } },
      );
    }
  }
  if (!isProd && process.env.SATELLITE_OFFLINE_ONLY === "true") {
    if (hasIndices) {
      return NextResponse.json({ series: {}, offlineLocked: true });
    }
    return NextResponse.json({
      index: indices[0],
      series: [],
      offlineLocked: true,
    });
  }
  console.info("[DEBUG-FINCA]", {
    userId: user.id,
    userEmail: user.email,
    credsSource: creds.source, // 'db' (propia) o 'env' (compartida)
    clientIdPrefix: creds.clientId.slice(0, 8) + "...",
    farmId: farm?.id,
    farmName: farm?.name,
    geomHash,
    primerPuntoGeoJson:
      "coordinates" in geometry
        ? JSON.stringify(geometry.coordinates).slice(0, 60)
        : "sin-coords",
  });
  try {
    let pending = inflightStats.get(cacheKey);
    if (!pending) {
      pending = fetchMultiSeries(
        geometry,
        indices,
        validated.from,
        validated.to,
        creds.clientId,
        creds.clientSecret,
      )
        .then(async (result) => {
          await cacheSet(cacheKey, result);
          return result;
        })
        .finally(() => {
          inflightStats.delete(cacheKey);
        });
      inflightStats.set(cacheKey, pending);
    }
    const series = await pending;
    if (hasIndices) {
      return NextResponse.json(
        { series },
        { headers: { "Cache-Control": "private, no-store" } },
      );
    }
    return NextResponse.json(
      { index: indices[0], series: series[indices[0]] },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (e) {
    console.error("[satellite-stats] " + cacheKey, e);
    return NextResponse.json(
      { error: "Statistical API error" },
      { status: 502 },
    );
  }
}
