const MIN_PASSWORD_LENGTH = 12;
const MAX_BCRYPT_PASSWORD_BYTES = 72;

export function isPasswordAcceptable(password: unknown): password is string {
  return (
    typeof password === "string" &&
    Array.from(password).length >= MIN_PASSWORD_LENGTH &&
    new TextEncoder().encode(password).byteLength <= MAX_BCRYPT_PASSWORD_BYTES
  );
}
