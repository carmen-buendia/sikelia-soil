// packages/db/src/queries.ts
import { eq, and, isNull } from "drizzle-orm";
import { createDb } from "./client";
import { users, userCredentials, memberships } from "./schema/auth";
import { farms } from "./schema/farms";
import { randomUUID } from "crypto";
import { userCopernicusCredentials } from "./schema/copernicus";

export class DuplicateUserError extends Error {
  constructor() {
    super("El usuario ya existe");
    this.name = "DuplicateUserError";
  }
}

export async function getUserWithCredentialsByEmail(email: string) {
  const db = await createDb();
  const normalizedEmail = email.trim().toLowerCase();

  const result = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      passwordHash: userCredentials.passwordHash,
      status: users.status,
    })
    .from(users)
    .innerJoin(userCredentials, eq(users.id, userCredentials.userId))
    .where(eq(users.email, normalizedEmail))
    .limit(1);

  return result[0];
}

export async function updateLastLogin(userId: string) {
  const db = await createDb();
  await db
    .update(users)
    .set({ lastLoginAt: new Date().toISOString() })
    .where(eq(users.id, userId));
}

export async function createUser(
  email: string,
  passwordHash: string,
  name: string,
) {
  const db = await createDb();
  const userId = randomUUID();
  const now = new Date().toISOString();
  const normalizedEmail = email.trim().toLowerCase();

  // Comprobar si el usuario ya existe
  const existing = await db
    .select()
    .from(users)
    .where(eq(users.email, normalizedEmail))
    .limit(1);
  if (existing.length > 0) {
    throw new DuplicateUserError();
  }

  // Insertar usuario
  await db.insert(users).values({
    id: userId,
    email: normalizedEmail,
    name: name,
    role: "user",
    status: "active",
    createdAt: now,
    updatedAt: now,
  });

  // Insertar credenciales
  await db.insert(userCredentials).values({
    userId: userId,
    passwordHash: passwordHash,
    passwordUpdatedAt: now,
  });

  return userId;
}

async function executeWithRetry<T>(
  queryFn: () => Promise<T>,
  retries = 3,
  delayMs = 500,
): Promise<T> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await queryFn();
    } catch (error) {
      if (attempt === retries) throw error;
      console.warn(
        `[DB] Query failed on attempt ${attempt}. Retrying in ${delayMs}ms...`,
      );
      await new Promise((resolve) => setTimeout(resolve, delayMs * attempt));
    }
  }
  throw new Error("All retry attempts exhausted");
}

export async function getUserById(userId: string) {
  return executeWithRetry(async () => {
    const db = await createDb();
    const result = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    return result[0];
  });
}

// ---------------------------------------------------------------------------
// Farms & Spatial Boundaries (Multi-usuario aislado)
// ---------------------------------------------------------------------------

export async function getFarmByUserId(userId: string) {
  const db = await createDb();

  // 1. Buscar finca donde el usuario es propietario directo
  const owned = await db
    .select()
    .from(farms)
    .where(and(eq(farms.ownerId, userId), isNull(farms.deletedAt)))
    .limit(1);

  if (owned[0]) return owned[0];

  // 2. Si no es dueño, buscar si tiene membresía activa en alguna finca compartida
  const memberFarm = await db
    .select({
      id: farms.id,
      ownerId: farms.ownerId,
      name: farms.name,
      boundaryGeoJson: farms.boundaryGeoJson,
      createdAt: farms.createdAt,
      updatedAt: farms.updatedAt,
      deletedAt: farms.deletedAt,
    })
    .from(farms)
    .innerJoin(memberships, eq(farms.id, memberships.farmId))
    .where(
      and(
        eq(memberships.userId, userId),
        eq(memberships.status, "active"),
        isNull(farms.deletedAt),
      ),
    )
    .limit(1);

  return memberFarm[0] ?? null;
}

export async function upsertFarmBoundary(
  userId: string,
  boundaryGeoJson: unknown,
  farmName = "Mi Finca",
): Promise<string | null> {
  const db = await createDb();
  const now = new Date().toISOString();

  const owned = await db
    .select({ id: farms.id })
    .from(farms)
    .where(and(eq(farms.ownerId, userId), isNull(farms.deletedAt)))
    .limit(1);

  let existingFarmId = owned[0]?.id;

  if (!existingFarmId) {
    const memberFarm = await db
      .select({ id: farms.id, role: memberships.role })
      .from(farms)
      .innerJoin(memberships, eq(farms.id, memberships.farmId))
      .where(
        and(
          eq(memberships.userId, userId),
          eq(memberships.status, "active"),
          isNull(farms.deletedAt),
        ),
      )
      .limit(1);

    if (memberFarm[0]) {
      if (!["owner", "manager", "worker"].includes(memberFarm[0].role)) {
        return null;
      }
      existingFarmId = memberFarm[0].id;
    }
  }

  if (existingFarmId) {
    await db
      .update(farms)
      .set({
        boundaryGeoJson,
        updatedAt: now,
      })
      .where(eq(farms.id, existingFarmId));

    return existingFarmId;
  }

  const farmId = randomUUID();

  await db.insert(farms).values({
    id: farmId,
    ownerId: userId,
    name: farmName,
    boundaryGeoJson,
    createdAt: now,
    updatedAt: now,
  });

  await db.insert(memberships).values({
    id: randomUUID(),
    userId,
    farmId,
    role: "owner",
    status: "active",
    acceptedAt: now,
    createdAt: now,
    updatedAt: now,
  });

  return farmId;
}

// ---------------------------------------------------------------------------
// User Copernicus credentials (BYOK)
// ---------------------------------------------------------------------------

export async function getUserCopernicusCreds(userId: string) {
  const db = await createDb();
  const result = await db
    .select()
    .from(userCopernicusCredentials)
    .where(eq(userCopernicusCredentials.userId, userId))
    .limit(1);
  return result[0] ?? null;
}

export async function upsertUserCopernicusCreds(
  userId: string,
  instanceId: string,
  clientId: string,
  clientSecretEnc: string,
) {
  const db = await createDb();
  const now = new Date().toISOString();
  const existing = await getUserCopernicusCreds(userId);

  if (existing) {
    await db
      .update(userCopernicusCredentials)
      .set({ instanceId, clientId, clientSecretEnc, updatedAt: now })
      .where(eq(userCopernicusCredentials.userId, userId));
    return;
  }

  await db.insert(userCopernicusCredentials).values({
    userId,
    instanceId,
    clientId,
    clientSecretEnc,
    createdAt: now,
    updatedAt: now,
  });
}

export async function deleteUserCopernicusCreds(userId: string) {
  const db = await createDb();
  await db
    .delete(userCopernicusCredentials)
    .where(eq(userCopernicusCredentials.userId, userId));
}

export async function markCopernicusCredsUsed(userId: string) {
  const db = await createDb();
  await db
    .update(userCopernicusCredentials)
    .set({ lastUsedAt: new Date().toISOString() })
    .where(eq(userCopernicusCredentials.userId, userId));
}

// packages/db/src/queries.ts — añadir al final

/**
 * Devuelve TODAS las fincas del usuario:
 *  - las que posee (ownerId = userId)
 *  - las que tiene como miembro activo (memberships)
 * Deduplicadas por id.
 */
export async function getFarmsByUserId(userId: string) {
  const db = await createDb();

  const owned = await db
    .select()
    .from(farms)
    .where(and(eq(farms.ownerId, userId), isNull(farms.deletedAt)));

  const memberFarms = await db
    .select({
      id: farms.id,
      ownerId: farms.ownerId,
      name: farms.name,
      boundaryGeoJson: farms.boundaryGeoJson,
      createdAt: farms.createdAt,
      updatedAt: farms.updatedAt,
      deletedAt: farms.deletedAt,
    })
    .from(farms)
    .innerJoin(memberships, eq(farms.id, memberships.farmId))
    .where(
      and(
        eq(memberships.userId, userId),
        eq(memberships.status, "active"),
        isNull(farms.deletedAt),
      ),
    );

  const map = new Map<string, (typeof owned)[number]>();
  for (const f of [...owned, ...memberFarms]) map.set(f.id, f);
  return Array.from(map.values());
}

/**
 * Crea una finca nueva. NO toca las existentes (a diferencia de
 * upsertFarmBoundary, que actualiza la activa).
 */
export async function createFarm(
  userId: string,
  farmName: string,
  boundaryGeoJson: unknown,
) {
  const db = await createDb();
  const now = new Date().toISOString();
  const farmId = randomUUID();

  await db.insert(farms).values({
    id: farmId,
    ownerId: userId,
    name: farmName || "Mi Finca",
    boundaryGeoJson,
    createdAt: now,
    updatedAt: now,
  });

  await db.insert(memberships).values({
    id: randomUUID(),
    userId,
    farmId,
    role: "owner",
    status: "active",
    acceptedAt: now,
    createdAt: now,
    updatedAt: now,
  });

  return farmId;
}
