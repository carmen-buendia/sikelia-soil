import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const INSTANCE_ID = process.env.COPERNICUS_INSTANCE_ID;
const UPSTREAM = `https://sh.dataspace.copernicus.eu/ogc/wms/${INSTANCE_ID}`;

export async function GET(req: NextRequest) {
  if (!INSTANCE_ID) {
    return NextResponse.json(
      { error: "COPERNICUS_INSTANCE_ID not configured" },
      { status: 500 },
    );
  }

  const upstreamUrl = `${UPSTREAM}${req.nextUrl.search}`;
  const res = await fetch(upstreamUrl, { cache: "no-store" });

  if (!res.ok) {
    return NextResponse.json(
      { error: "Sentinel Hub error", status: res.status },
      { status: res.status },
    );
  }

  const buffer = await res.arrayBuffer();
  const headers = new Headers();
  headers.set("Content-Type", res.headers.get("content-type") ?? "image/png");
  headers.set("Cache-Control", "no-store, no-cache, must-revalidate");

  return new NextResponse(buffer, { status: 200, headers });
}
