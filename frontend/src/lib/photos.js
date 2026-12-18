import { supabase } from "./supabase";
import {
  encryptBytes,
  encryptText,
  decryptBytes,
  decryptText,
} from "./crypto";

const MAX_BYTES = 25 * 1024 * 1024;
const THUMB_SIZE = 400;

// Makes a small preview picture. Returns null if the browser cannot read the photo.
async function makeThumbnail(file) {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, THUMB_SIZE / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d").drawImage(bitmap, 0, 0, width, height);

    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.8)
    );
    const full = { width: bitmap.width, height: bitmap.height };
    bitmap.close();

    if (!blob) return null;
    return { bytes: new Uint8Array(await blob.arrayBuffer()), ...full };
  } catch {
    return null;
  }
}

export async function uploadPhoto(vaultKey, userId, file) {
  if (!file.type.startsWith("image/")) {
    throw new Error("Only photos can be uploaded.");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("This photo is bigger than 25 MB.");
  }

  const id = crypto.randomUUID();
  const originalBytes = new Uint8Array(await file.arrayBuffer());
  const thumb = await makeThumbnail(file);

  const details = {
    name: file.name,
    type: file.type,
    size: file.size,
    modified: file.lastModified,
    width: thumb ? thumb.width : null,
    height: thumb ? thumb.height : null,
  };

  const lockedDetails = await encryptText(vaultKey, JSON.stringify(details));
  const lockedOriginal = await encryptBytes(vaultKey, originalBytes);
  const lockedThumb = thumb ? await encryptBytes(vaultKey, thumb.bytes) : null;

  const storagePath = userId + "/" + id + ".enc";
  const thumbPath = lockedThumb ? userId + "/" + id + ".thumb.enc" : null;
  const bucket = supabase.storage.from("photos");
  const options = { contentType: "application/octet-stream" };

  const { error: uploadError } = await bucket.upload(
    storagePath,
    new Blob([lockedOriginal]),
    options
  );
  if (uploadError) throw uploadError;

  if (lockedThumb) {
    const { error: thumbError } = await bucket.upload(
      thumbPath,
      new Blob([lockedThumb]),
      options
    );
    if (thumbError) {
      await bucket.remove([storagePath]);
      throw thumbError;
    }
  }

  const { error: rowError } = await supabase.from("photos").insert({
    id,
    storage_path: storagePath,
    thumb_path: thumbPath,
    encrypted_meta: lockedDetails,
    size_bytes: lockedOriginal.length + (lockedThumb ? lockedThumb.length : 0),
  });
  if (rowError) {
    await bucket.remove(thumbPath ? [storagePath, thumbPath] : [storagePath]);
    throw rowError;
  }

  return id;
}

// Gets the list of photos and unlocks each photo's details.
export async function listPhotos(vaultKey) {
  const { data, error } = await supabase
    .from("photos")
    .select("id, storage_path, thumb_path, encrypted_meta, size_bytes, created_at")
    .order("created_at", { ascending: false });
  if (error) throw error;

  const list = [];
  for (const row of data) {
    let meta = null;
    try {
      meta = JSON.parse(await decryptText(vaultKey, row.encrypted_meta));
    } catch {
      meta = null;
    }
    list.push({ ...row, meta });
  }
  return list;
}

// Downloads a locked thumbnail, unlocks it, and gives back a picture address.
export async function loadThumbnail(vaultKey, thumbPath) {
  const { data, error } = await supabase.storage
    .from("photos")
    .download(thumbPath);
  if (error) throw error;

  const bytes = new Uint8Array(await data.arrayBuffer());
  const plain = await decryptBytes(vaultKey, bytes);
  return URL.createObjectURL(new Blob([plain], { type: "image/jpeg" }));
}

// Downloads the full locked photo and unlocks it.
export async function loadOriginal(vaultKey, storagePath, type) {
  const { data, error } = await supabase.storage
    .from("photos")
    .download(storagePath);
  if (error) throw error;

  const bytes = new Uint8Array(await data.arrayBuffer());
  const plain = await decryptBytes(vaultKey, bytes);
  return new Blob([plain], { type });
}

// Removes the locked files first, then the record.
export async function deletePhoto(photo) {
  const paths = photo.thumb_path
    ? [photo.storage_path, photo.thumb_path]
    : [photo.storage_path];

  const { error: storageError } = await supabase.storage
    .from("photos")
    .remove(paths);
  if (storageError) throw storageError;

  const { error } = await supabase.from("photos").delete().eq("id", photo.id);
  if (error) throw error;
}