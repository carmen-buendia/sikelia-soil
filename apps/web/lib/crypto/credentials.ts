// apps/web/lib/crypto/credentials.ts
import crypto from "crypto";

const KEY_ENV = process.env.CREDENTIALS_ENCRYPTION_KEY;

function loadKey(): Buffer {
  if (!KEY_ENV) {
    throw new Error(
      "CREDENTIALS_ENCRYPTION_KEY missing. Generate with: " +
        "node -e \"console.log(require('crypto').randomBytes(32).toString('base64'))\"",
    );
  }
  const key = Buffer.from(KEY_ENV, "base64");
  if (key.length !== 32) {
    throw new Error(
      "CREDENTIALS_ENCRYPTION_KEY must decode to 32 bytes (base64)",
    );
  }
  return key;
}

const KEY = loadKey();

export function encryptSecret(plain: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", KEY, iv);
  const ct = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, ct]).toString("base64");
}

export function decryptSecret(enc: string): string {
  const buf = Buffer.from(enc, "base64");
  if (buf.length < 12 + 16) {
    throw new Error("Invalid ciphertext (too short)");
  }
  const iv = buf.subarray(0, 12);
  const tag = buf.subarray(12, 28);
  const ct = buf.subarray(28);
  const decipher = crypto.createDecipheriv("aes-256-gcm", KEY, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ct), decipher.final()]).toString(
    "utf8",
  );
}
