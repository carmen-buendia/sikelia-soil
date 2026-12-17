import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import zlib from "zlib";
import os from "os";
import { getCurrentUserId } from "@/lib/auth/getCurrentUser";

const SH_HOST = ["sh", "dataspace", "copernicus", "eu"].join(".");
const BASE_CACHE_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "sikelia-satellite-cache")
  : path.join(process.cwd(), ".satellite-cache");

const CACHE_DIR = path.join(BASE_CACHE_DIR, "wms");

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
  return new NextResponse(new Uint8Array(buf), {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": maxAge > 0 ? `private, max-age=${maxAge}` : "no-store",
      "X-Offline-Cache": cacheStatus,
    },
  });
}

export async function GET(req: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return new NextResponse(null, { status: 401 });
  }

  const instanceId = process.env.COPERNICUS_INSTANCE_ID?.trim();
  const params = new URLSearchParams(req.nextUrl.searchParams);
  const forceRefresh = params.get("refresh") === "1";
  params.delete("refresh");

  const stableKey = `${userId}|${params.get("layers")}|${params.get("bbox")}|${params.get("width")}`;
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
      // No existe en caché aún
    }
  }

  if (process.env.SATELLITE_OFFLINE_ONLY === "true" || !instanceId) {
    console.error("[WMS] Falta COPERNICUS_INSTANCE_ID o modo offline activo");
    return pngResponse(EMPTY_PNG, "OFFLINE-EMPTY", 0);
  }

  try {
    const upstreamUrl = `https://${SH_HOST}/ogc/wms/${instanceId}?${params.toString()}`;
    const res = await fetch(upstreamUrl, {
      signal: AbortSignal.timeout(15_000),
    });

    const contentType = res.headers.get("content-type") ?? "";
    const buffer = Buffer.from(await res.arrayBuffer());

    if (!res.ok || !contentType.includes("image/") || !isValidPng(buffer)) {
      const errorPreview = !contentType.includes("image/")
        ? buffer.toString("utf-8").slice(0, 300)
        : `HTTP ${res.status}`;
      console.error(
        "[WMS] Error upstream Copernicus:",
        res.status,
        errorPreview,
      );
      return pngResponse(EMPTY_PNG, "INVALID-UPSTREAM", 0);
    }

    try {
      await fs.mkdir(CACHE_DIR, { recursive: true });
      await fs.writeFile(cacheFile, buffer);
    } catch (fsErr) {
      console.warn("[WMS] No se pudo guardar en caché de disco:", fsErr);
    }

    return pngResponse(buffer, "DOWNLOADED", 86400);
  } catch (err) {
    console.error("[WMS] Excepción conectando con Copernicus:", err);
    return pngResponse(EMPTY_PNG, "OFFLINE-FALLBACK", 0);
  }
}
