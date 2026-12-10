import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export function hashPassword(plain: string): string {
    const salt = randomBytes(16).toString("hex");
    const hash = scryptSync(plain, salt, 64).toString("hex");
    return `${salt}:${hash}`;
}

export function verifyPassword(plain: string, stored: string): { ok: boolean; needsUpgrade: boolean } {
    if (!stored.includes(":")) {
        return { ok: plain === stored, needsUpgrade: plain === stored };
    }
    const [salt, hash] = stored.split(":");
    const esperado = Buffer.from(hash, "hex");
    const calculado = scryptSync(plain, salt, esperado.length);
    return { ok: timingSafeEqual(esperado, calculado), needsUpgrade: false };
}
