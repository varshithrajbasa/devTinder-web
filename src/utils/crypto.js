import CryptoJS from "crypto-js";

const ENC_PREFIX = "enc::";

const getEncryptionKey = () => {
    return import.meta.env.VITE_ENC_KEY || "";
};

/**
 * Encrypts a plaintext chat message on the frontend before storing in DB.
 * Uses AES encryption with VITE_ENC_KEY from environment variables.
 */
export const encryptMessage = (plainText) => {
    if (!plainText || typeof plainText !== "string") return "";
    const key = getEncryptionKey();
    if (!key) {
        console.warn("VITE_ENC_KEY is not configured; sending unencrypted message.");
        return plainText;
    }
    const encrypted = CryptoJS.AES.encrypt(plainText, key).toString();
    return `${ENC_PREFIX}${encrypted}`;
};

/**
 * Decrypts a ciphertext chat message received from DB / Socket.IO.
 * Gracefully falls back if a legacy message was stored unencrypted.
 */
export const decryptMessage = (cipherText) => {
    if (!cipherText || typeof cipherText !== "string") return "";
    const key = getEncryptionKey();
    if (!key) return cipherText;

    const hasPrefix = cipherText.startsWith(ENC_PREFIX);
    const isLikelyOpenSSLAES = cipherText.startsWith("U2FsdGVkX1");

    if (!hasPrefix && !isLikelyOpenSSLAES) {
        return cipherText;
    }

    try {
        const rawPayload = hasPrefix
            ? cipherText.slice(ENC_PREFIX.length)
            : cipherText;
        const bytes = CryptoJS.AES.decrypt(rawPayload, key);
        const decrypted = bytes.toString(CryptoJS.enc.Utf8);

        if (decrypted) {
            return decrypted;
        }
        return hasPrefix ? "[Unable to decrypt message]" : cipherText;
    } catch {
        return hasPrefix ? "[Unable to decrypt message]" : cipherText;
    }
};

const extractId = (val) => {
    if (!val) return "";
    if (typeof val === "object") {
        return val._id || val.id ? String(val._id || val.id) : "";
    }
    return String(val);
};

/**
 * Normalizes a message object from REST / Socket.IO and decrypts its text content.
 */
export const normalizeAndDecryptMessage = (rawPayload) => {
    if (!rawPayload) return null;

    // Unwrap nested payloads such as { message: { ... } }, { newMessage: { ... } }, { data: { ... } }
    const msg =
        (rawPayload.message && typeof rawPayload.message === "object"
            ? rawPayload.message
            : null) ||
        (rawPayload.newMessage && typeof rawPayload.newMessage === "object"
            ? rawPayload.newMessage
            : null) ||
        (rawPayload.savedMessage && typeof rawPayload.savedMessage === "object"
            ? rawPayload.savedMessage
            : null) ||
        (rawPayload.data && typeof rawPayload.data === "object" && !Array.isArray(rawPayload.data)
            ? rawPayload.data
            : null) ||
        rawPayload;

    const rawText =
        typeof msg.text === "string"
            ? msg.text
            : typeof msg.message === "string"
              ? msg.message
              : typeof msg.content === "string"
                ? msg.content
                : "";

    const senderObj =
        msg.senderId ||
        msg.fromUserId ||
        msg.sender ||
        msg.from ||
        msg.author ||
        msg.userId;
    const receiverObj =
        msg.receiverId ||
        msg.toUserId ||
        msg.receiver ||
        msg.to ||
        msg.targetUserId;

    const senderId = extractId(senderObj);
    const receiverId = extractId(receiverObj);

    return {
        ...msg,
        _id: msg._id || msg.id || `msg-${Date.now()}-${Math.random()}`,
        senderId,
        receiverId,
        senderProfile:
            typeof senderObj === "object" && senderObj !== null
                ? senderObj
                : null,
        text: decryptMessage(rawText),
        createdAt: msg.createdAt || msg.timestamp || new Date().toISOString(),
        isRead: Boolean(msg.isRead || msg.read),
    };
};
