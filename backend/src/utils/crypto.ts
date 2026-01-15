import crypto from "crypto";

/**
 * PII encryption helper (AES-256-GCM).
 * Key must be 32 bytes (hex or utf8 with length 32). For demo we accept utf8 length=32.
 */
const rawKey = process.env.PII_ENCRYPTION_KEY ?? "0123456789abcdef0123456789abcdef";
const key = Buffer.from(rawKey, "utf8");

export function encryptPII(plain: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, enc]).toString("base64");
}

export function decryptPII(payload: string): string {
  const buf = Buffer.from(payload, "base64");
  const iv = buf.subarray(0, 12);
  const tag = buf.subarray(12, 28);
  const enc = buf.subarray(28);
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  const plain = Buffer.concat([decipher.update(enc), decipher.final()]);
  return plain.toString("utf8");
}
