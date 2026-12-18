import { useEffect, useState } from "react";
import { loadVaultKey } from "../lib/vault";
import { listPhotos, loadThumbnail } from "../lib/photos";
import Viewer from "./Viewer";
import "./gallery.css";

function Gallery({ refreshKey }) {
  const [photos, setPhotos] = useState(null);
  const [thumbs, setThumbs] = useState({});
  const [error, setError] = useState("");
  const [openIndex, setOpenIndex] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const urls = [];
    setThumbs({});

    async function load() {
      try {
        const vaultKey = await loadVaultKey();
        if (!vaultKey) {
          setError("Your vault is locked. Please log out and log in again.");
          setPhotos([]);
          return;
        }

        const list = await listPhotos(vaultKey);
        if (cancelled) return;
        setError("");
        setPhotos(list);

        for (let i = 0; i < list.length; i += 4) {
          const batch = list.slice(i, i + 4);
          await Promise.all(
            batch.map(async (photo) => {
              if (!photo.thumb_path) return;
              try {
                const url = await loadThumbnail(vaultKey, photo.thumb_path);
                urls.push(url);
                if (cancelled) {
                  URL.revokeObjectURL(url);
                  return;
                }
                setThumbs((t) => ({ ...t, [photo.id]: url }));
              } catch {
                // this tile stays without a picture
              }
            })
          );
          if (cancelled) return;
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Could not load your photos.");
          setPhotos([]);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [refreshKey]);

  function handleDeleted(id) {
    const remaining = photos.filter((p) => p.id !== id);
    setPhotos(remaining);
    if (remaining.length === 0) {
      setOpenIndex(null);
    } else {
      setOpenIndex(Math.min(openIndex, remaining.length - 1));
    }
  }

  if (photos === null) {
    return <p className="gallery-note">Loading your photos...</p>;
  }

  return (
    <section>
      <h3 className="gallery-title">
        Your photos {photos.length > 0 && <span>({photos.length})</span>}
      </h3>

      {error && <p className="auth-error">{error}</p>}

      {photos.length === 0 && !error && (
        <div className="dash-empty">
          <p>No photos yet. Click Add photos to start your collection.</p>
        </div>
      )}

      <div className="gallery-grid">
        {photos.map((photo, i) => (
          <button
            key={photo.id}
            className="tile"
            title={photo.meta ? photo.meta.name : "Photo"}
            onClick={() => setOpenIndex(i)}
          >
            {thumbs[photo.id] ? (
              <img
                src={thumbs[photo.id]}
                alt={photo.meta ? photo.meta.name : "Photo"}
              />
            ) : (
              <div
                className={
                  "tile-placeholder" + (photo.thumb_path ? " tile-loading" : "")
                }
              >
                {!photo.thumb_path && (photo.meta ? photo.meta.name : "Photo")}
              </div>
            )}
          </button>
        ))}
      </div>

      {openIndex !== null && photos[openIndex] && (
        <Viewer
          photos={photos}
          index={openIndex}
          onClose={() => setOpenIndex(null)}
          onChange={setOpenIndex}
          onDeleted={handleDeleted}
        />
      )}
    </section>
  );
}

export default Gallery;