// STORIMA encryption helpers. Everything here runs in the browser.

const enc = new TextEncoder();
const PBKDF2_ROUNDS = 600000;

// ---------- small helpers ----------

export function toBase64(bytes) {
  const arr = new Uint8Array(bytes);
  let s = "";
  for (let i = 0; i < arr.length; i++) s += String.fromCharCode(arr[i]);
  return btoa(s);
}

export function fromBase64(text) {
  const s = atob(text);
  const bytes = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
  return bytes;
}

function toHex(bytes) {
  return Array.from(new Uint8Array(bytes))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function joinBytes(a, b) {
  const out = new Uint8Array(a.length + b.length);
  out.set(a, 0);
  out.set(b, a.length);
  return out;
}

// ---------- password -> lock key + login code ----------

export async function deriveFromPassword(email, password) {
  const passwordKey = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  const masterBits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: enc.encode("storima-v1:" + email.trim().toLowerCase()),
      iterations: PBKDF2_ROUNDS,
    },
    passwordKey,
    256
  );

  const hkdfKey = await crypto.subtle.importKey(
    "raw",
    masterBits,
    "HKDF",
    false,
    ["deriveBits", "deriveKey"]
  );

  const lockKey = await crypto.subtle.deriveKey(
    {
      name: "HKDF",
      hash: "SHA-256",
      salt: new Uint8Array(0),
      info: enc.encode("storima-lock"),
    },
    hkdfKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );

  const loginBits = await crypto.subtle.deriveBits(
    {
      name: "HKDF",
      hash: "SHA-256",
      salt: new Uint8Array(0),
      info: enc.encode("storima-login"),
    },
    hkdfKey,
    256
  );

  return { lockKey, loginCode: toHex(loginBits) };
}

// ---------- the vault key and its locked boxes ----------

export async function generateVaultKey() {
  return crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, [
    "encrypt",
    "decrypt",
  ]);
}

export async function lockVaultKey(vaultKey, lockKey) {
  const raw = await crypto.subtle.exportKey("raw", vaultKey);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const box = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, lockKey, raw);
  return toBase64(joinBytes(iv, new Uint8Array(box)));
}

export async function unlockVaultKey(lockedText, lockKey, extractable = false) {
  const bytes = fromBase64(lockedText);
  const iv = bytes.slice(0, 12);
  const box = bytes.slice(12);
  const raw = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, lockKey, box);
  return crypto.subtle.importKey("raw", raw, { name: "AES-GCM" }, extractable, [
    "encrypt",
    "decrypt",
  ]);
}

// ---------- recovery key ----------

// No 0, O, 1 or I, so the code is easy to read and write down
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateRecoveryKey() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let chars = "";
  for (const b of bytes) chars += ALPHABET[b % 32];
  return chars.match(/.{1,4}/g).join("-");
}

export async function recoveryLockKey(recoveryKey) {
  const clean = recoveryKey.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const base = await crypto.subtle.importKey(
    "raw",
    enc.encode(clean),
    "HKDF",
    false,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    {
      name: "HKDF",
      hash: "SHA-256",
      salt: enc.encode("storima-v1-recovery"),
      info: enc.encode("storima-recovery"),
    },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

// ---------- locking photos and text ----------

export async function encryptBytes(vaultKey, bytes) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const box = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, vaultKey, bytes);
  return joinBytes(iv, new Uint8Array(box));
}

export async function decryptBytes(vaultKey, packed) {
  const iv = packed.slice(0, 12);
  const box = packed.slice(12);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, vaultKey, box);
  return new Uint8Array(plain);
}

export async function encryptText(vaultKey, text) {
  return toBase64(await encryptBytes(vaultKey, enc.encode(text)));
}

export async function decryptText(vaultKey, lockedText) {
  const plain = await decryptBytes(vaultKey, fromBase64(lockedText));
  return new TextDecoder().decode(plain);
}