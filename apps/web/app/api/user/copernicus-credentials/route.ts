// apps/web/app/api/user/copernicus-credentials/route.ts
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  getCopernicusCredentialsByUserId,
  upsertCopernicusCredentials,
  deleteCopernicusCredentials,
} from "@sikelia-soil/db";
import { getCurrentUserId } from "@/lib/auth/getCurrentUser";
import { encryptSecret } from "@/lib/crypto/secretBox";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "private, no-store" };

const SaveSchema = z.object({
  instanceId: z.string().trim().min(8, "Instance ID demasiado corto"),
  clientId: z.string().trim().min(8).optional().or(z.literal("")),
  clientSecret: z.string().trim().min(8).optional().or(z.literal("")),
});

export async function GET() {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: NO_STORE },
    );
  }

  const row = await getCopernicusCredentialsByUserId(userId);

  if (!row) {
    return NextResponse.json(
      {
        configured: false,
        envFallback: Boolean(process.env.COPERNICUS_INSTANCE_ID),
      },
      { headers: NO_STORE },
    );
  }

  return NextResponse.json(
    {
      configured: true,
      instanceId: row.instanceId,
      clientId: row.clientId ?? null,
      hasClientSecret: Boolean(row.clientSecretEncrypted),
      updatedAt: row.updatedAt,
      envFallback: Boolean(process.env.COPERNICUS_INSTANCE_ID),
    },
    { headers: NO_STORE },
  );
}

export async function POST(req: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: NO_STORE },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "JSON inválido" },
      { status: 400, headers: NO_STORE },
    );
  }

  const parsed = SaveSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos" },
      { status: 400, headers: NO_STORE },
    );
  }

  const { instanceId, clientId, clientSecret } = parsed.data;

  const existing = await getCopernicusCredentialsByUserId(userId);
  const encryptedSecret = clientSecret
    ? encryptSecret(clientSecret)
    : (existing?.clientSecretEncrypted ?? null);

  await upsertCopernicusCredentials({
    userId,
    instanceId,
    clientId: clientId || null,
    clientSecretEncrypted: encryptedSecret,
  });

  return NextResponse.json({ ok: true }, { headers: NO_STORE });
}

export async function DELETE() {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: NO_STORE },
    );
  }

  await deleteCopernicusCredentials(userId);

  return NextResponse.json({ ok: true }, { headers: NO_STORE });
}
