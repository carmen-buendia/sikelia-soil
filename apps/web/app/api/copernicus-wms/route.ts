// apps/web/app/api/copernicus-wms/route.ts
import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import zlib from "zlib";
import os from "os";
import { getCurrentUserId } from "@/lib/auth/getCurrentUser";
import { resolveInstanceId } from "@/lib/copernicus/credentials";
import { ALL_WMS_LAYER_NAMES } from "@/data/layerConfig";

const SH_HOST = ["sh", "dataspace", "copernicus", "eu"].join(".");
const BASE_CACHE_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "sikelia-satellite-cache")
  : path.join(process.cwd(), ".satellite-cache");
const CACHE_DIR = path.join(BASE_CACHE_DIR, "wms");

const EMPTY_CACHE_SECONDS = 300;
const FETCH_TIMEOUT_MS = 12_000;

// Caché en memoria para no consultar la BD por cada tile del mapa
const instanceIdCache = new Map<
  string,
  { value: string | null; expiresAt: number }
>();
const INSTANCE_TTL_MS = 5 * 60 * 1000; // 5 minutos

// Deduplicación de peticiones simultáneas a Copernicus para la misma tile
const inflightRequests = new Map<string, Promise<Buffer | null>>();

async function getCachedInstanceId(userId: string): Promise<string | null> {
  const now = Date.now();
  const cached = instanceIdCache.get(userId);
  if (cached && cached.expiresAt > now) {
    return cached.value;
  }

  const instanceId = await resolveInstanceId(userId);
  instanceIdCache.set(userId, {
    value: instanceId,
    expiresAt: now + INSTANCE_TTL_MS,
  });
  return instanceId;
}

function createTransparentPng1x1(): Buffer {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdrData = Buffer.from([0, 0, 0, 1, 0, 0, 0, 1, 8, 6, 0, 0, 0]);
  const ihdr = makeChunk("IHDR", ihdrData);
  const rawScanline = Buffer.from([0, 0, 0, 0, 0]);
  const idat = makeChunk("IDAT", zlib.deflateSync(rawScanline));
  const iend = makeChunk("IEND", Buffer.alloc(0));
  return Buffer.concat([sig, ihdr, idat, iend]);
}

function makeChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crc = crc32(Buffer.concat([typeBuf, data]));
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc >>> 0, 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
  }
  return c ^ 0xffffffff;
}

const EMPTY_PNG = createTransparentPng1x1();

function isValidPng(buf: Buffer): boolean {
  return (
    buf.length > 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  );
}

function pngResponse(buf: Buffer, cacheStatus: string, maxAge = 86400) {
  const effectiveMaxAge = maxAge > 0 ? maxAge : EMPTY_CACHE_SECONDS;
  return new NextResponse(new Uint8Array(buf), {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": `private, max-age=${effectiveMaxAge}`,
      "X-Offline-Cache": cacheStatus,
    },
  });
}

async function fetchUpstream(url: string, attempts = 2): Promise<Response> {
  let lastErr: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fetch(url, {
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });
    } catch (e) {
      lastErr = e;
      if (i < attempts - 1) {
        await new Promise((r) => setTimeout(r, 400 * (i + 1)));
      }
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}

async function downloadAndCacheTile(
  upstreamUrl: string,
  cacheFile: string,
): Promise<Buffer | null> {
  const res = await fetchUpstream(upstreamUrl);
  const contentType = res.headers.get("content-type") ?? "";
  const buffer = Buffer.from(await res.arrayBuffer());

  if (!res.ok || !contentType.includes("image/") || !isValidPng(buffer)) {
    const errorPreview = !contentType.includes("image/")
      ? buffer.toString("utf-8").slice(0, 300)
      : `HTTP ${res.status}`;
    console.error("[WMS] Error upstream Copernicus:", res.status, errorPreview);
    return null;
  }

  try {
    await fs.mkdir(CACHE_DIR, { recursive: true });
    await fs.writeFile(cacheFile, buffer);
  } catch (fsErr) {
    console.warn("[WMS] No se pudo guardar en caché de disco:", fsErr);
  }

  return buffer;
}

export async function GET(req: NextRequest) {
  let userId: string | null = null;
  try {
    userId = await getCurrentUserId();
  } catch (err) {
    console.error("[WMS] auth error:", err);
    return new NextResponse(null, { status: 401 });
  }
  if (!userId) {
    return new NextResponse(null, { status: 401 });
  }

  // BYOK: Instance ID del usuario cacheado en memoria (con fallback a env).
  const instanceId = await getCachedInstanceId(userId);

  const params = new URLSearchParams(req.nextUrl.searchParams);
  const forceRefresh = params.get("refresh") === "1";
  params.delete("refresh");

  // 🔒 Validación de capas
  const requestedLayers = params.get("layers") ?? "";
  const layerList = requestedLayers
    .split(",")
    .map((l) => l.trim())
    .filter(Boolean);

  if (
    layerList.length === 0 ||
    layerList.some((l) => !ALL_WMS_LAYER_NAMES.has(l))
  ) {
    console.warn("[WMS] Capa no permitida:", requestedLayers);
    return pngResponse(EMPTY_PNG, "LAYER-NOT-ALLOWED", 0);
  }

  // 🔑 Cache key — incluye instanceId, maxcc y styles para evitar colisiones
  const stableKey = [
    userId,
    instanceId ?? "",
    requestedLayers,
    params.get("styles") ?? "",
    params.get("bbox") ?? "",
    params.get("width") ?? "",
    params.get("height") ?? "",
    params.get("time") ?? "",
    params.get("maxcc") ?? "",
    params.get("srs") ?? params.get("crs") ?? "",
  ].join("|");

  const hash = crypto.createHash("sha256").update(stableKey).digest("hex");
  const cacheFile = path.join(CACHE_DIR, `${hash}.png`);

  if (!forceRefresh) {
    try {
      const cached = await fs.readFile(cacheFile);
      if (isValidPng(cached)) {
        return pngResponse(cached, "HIT", 86400);
      }
      await fs.unlink(cacheFile).catch(() => {});
    } catch {
      // no existe en caché
    }
  }

  if (process.env.SATELLITE_OFFLINE_ONLY === "true" || !instanceId) {
    return pngResponse(EMPTY_PNG, "OFFLINE-EMPTY", 0);
  }

  try {
    const upstreamUrl = `https://${SH_HOST}/ogc/wms/${instanceId}?${params.toString()}`;

    // Evita descargar dos veces la misma tile si llegan 2 peticiones a la vez
    let pending = inflightRequests.get(hash);
    if (!pending) {
      pending = downloadAndCacheTile(upstreamUrl, cacheFile).finally(() => {
        inflightRequests.delete(hash);
      });
      inflightRequests.set(hash, pending);
    }

    const buffer = await pending;
    if (!buffer) {
      return pngResponse(EMPTY_PNG, "INVALID-UPSTREAM", 0);
    }

    return pngResponse(buffer, "DOWNLOADED", 86400);
  } catch (err) {
    console.error("[WMS] Excepción conectando con Copernicus:", err);
    return pngResponse(EMPTY_PNG, "OFFLINE-FALLBACK", 0);
  }
}
