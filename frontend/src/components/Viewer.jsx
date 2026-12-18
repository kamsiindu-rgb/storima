import { useEffect, useState } from "react";
import { loadVaultKey } from "../lib/vault";
import { loadOriginal, deletePhoto } from "../lib/photos";
import "./viewer.css";

function formatSize(bytes) {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

function Viewer({ photos, index, onClose, onChange, onDeleted }) {
  const photo = photos[index];
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cantPreview, setCantPreview] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const hasPrev = index > 0;
  const hasNext = index < photos.length - 1;

  // Unlock the full photo whenever a different photo is opened
  useEffect(() => {
    let cancelled = false;
    let objectUrl = null;

    setUrl("");
    setError("");
    setCantPreview(false);
    setConfirming(false);
    setBusy(false);
    setLoading(true);

    async function load() {
      try {
        const key = await loadVaultKey();
        if (!key) {
          throw new Error("Your vault is locked. Please log out and log in again.");
        }
        const type = photo.meta && photo.meta.type ? photo.meta.type : "image/jpeg";
        const blob = await loadOriginal(key, photo.storage_path, type);
        objectUrl = URL.createObjectURL(blob);
        if (cancelled) {
          URL.revokeObjectURL(objectUrl);
          return;
        }
        setUrl(objectUrl);
      } catch (err) {
        if (!cancelled) setError(err.message || "Could not open this photo.");
      }
      if (!cancelled) setLoading(false);
    }

    load();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [photo.id]);

  // Keyboard: Esc closes, arrows move
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && hasPrev) onChange(index - 1);
      if (e.key === "ArrowRight" && hasNext) onChange(index + 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, hasPrev, hasNext, onClose, onChange]);

  // Stop the page behind from scrolling
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  function download() {
    const link = document.createElement("a");
    link.href = url;
    link.download = photo.meta && photo.meta.name ? photo.meta.name : "photo";
    link.click();
  }

  async function confirmDelete() {
    setBusy(true);
    setError("");
    try {
      await deletePhoto(photo);
      onDeleted(photo.id);
    } catch (err) {
      setError(err.message || "Could not delete this photo.");
      setConfirming(false);
      setBusy(false);
    }
  }

  const name = photo.meta && photo.meta.name ? photo.meta.name : "Photo";

  return (
    <div className="viewer" onClick={onClose}>
      <div className="viewer-bar" onClick={(e) => e.stopPropagation()}>
        <div className="viewer-info">
          <strong>{name}</strong>
          <span>
            {index + 1} of {photos.length}
            {photo.meta && photo.meta.size
              ? " · " + formatSize(photo.meta.size)
              : ""}
          </span>
        </div>
        <div className="viewer-actions">
          <button className="viewer-btn" onClick={download} disabled={!url}>
            Download
          </button>
          <button
            className="viewer-btn viewer-danger"
            onClick={() => setConfirming(true)}
            disabled={busy}
          >
            Delete
          </button>
          <button className="viewer-btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>

      <div className="viewer-stage" onClick={(e) => e.stopPropagation()}>
        {hasPrev && (
          <button
            className="viewer-arrow viewer-prev"
            onClick={() => onChange(index - 1)}
            aria-label="Previous photo"
          >
            ‹
          </button>
        )}

        {loading && <p className="viewer-msg">Unlocking photo...</p>}
        {error && <p className="viewer-msg viewer-error">{error}</p>}
        {cantPreview && (
          <p className="viewer-msg">
            This photo cannot be shown here, but you can still download it.
          </p>
        )}
        {url && !cantPreview && (
          <img src={url} alt={name} onError={() => setCantPreview(true)} />
        )}

        {hasNext && (
          <button
            className="viewer-arrow viewer-next"
            onClick={() => onChange(index + 1)}
            aria-label="Next photo"
          >
            ›
          </button>
        )}
      </div>

      {confirming && (
        <div className="viewer-confirm" onClick={(e) => e.stopPropagation()}>
          <div className="viewer-confirm-box">
            <h3>Delete this photo?</h3>
            <p>It will be removed for good. This cannot be undone.</p>
            <div className="viewer-confirm-buttons">
              <button
                className="btn btn-outline"
                onClick={() => setConfirming(false)}
                disabled={busy}
              >
                Cancel
              </button>
              <button
                className="btn viewer-delete-yes"
                onClick={confirmDelete}
                disabled={busy}
              >
                {busy ? "Deleting..." : "Yes, delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Viewer;