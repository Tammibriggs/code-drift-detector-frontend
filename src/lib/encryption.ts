import crypto from "crypto";

// The encryption key should be a 32-byte (256-bit) base64 or hex string,
// but for simplicity we can use a hash of whatever string the user provides.
function getKey() {
    const secret = process.env.ENCRYPTION_KEY || process.env.NEXTAUTH_SECRET || "default_unsafe_key";
    return crypto.createHash("sha256").update(String(secret)).digest("base64").substr(0, 32);
}

const ALGORITHM = "aes-256-gcm";

export function encrypt(text: string): string {
    const iv = crypto.randomBytes(16);
    const key = getKey();
    const cipher = crypto.createCipheriv(ALGORITHM, Buffer.from(key), iv);

    let encrypted = cipher.update(text, "utf8", "hex");
    encrypted += cipher.final("hex");

    const authTag = cipher.getAuthTag().toString("hex");

    // Format: iv:authTag:encryptedText
    return `${iv.toString("hex")}:${authTag}:${encrypted}`;
}

export function decrypt(text: string): string {
    const parts = text.split(":");
    if (parts.length !== 3) {
        throw new Error("Invalid encrypted text format");
    }

    const [ivHex, authTagHex, encryptedText] = parts;
    const key = getKey();

    const decipher = crypto.createDecipheriv(
        ALGORITHM,
        Buffer.from(key),
        Buffer.from(ivHex, "hex")
    );

    decipher.setAuthTag(Buffer.from(authTagHex, "hex"));

    let decrypted = decipher.update(encryptedText, "hex", "utf8");
    decrypted += decipher.final("utf8");

    return decrypted;
}
