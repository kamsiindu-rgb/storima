import { useRef, useState } from "react";
import { loadVaultKey } from "../lib/vault";
import { uploadPhoto } from "../lib/photos";
import "./uploader.css";

function Uploader({ userId, onUploaded }) {
  const inputRef = useRef(null);
  const [items, setItems] = useState([]);
  const [busy, setBusy] = useState(false);

  function updateItem(index, changes) {
    setItems((list) =>
      list.map((item, i) => (i === index ? { ...item, ...changes } : item))
    );
  }

  async function handleFiles(e) {
    const files = Array.from(e.target.files);
    e.target.value = "";
    if (files.length === 0) return;

    const vaultKey = await loadVaultKey();
    if (!vaultKey) {
      setItems([
        {
          name: "Your vault is locked",
          status: "error",
          note: "Please log out and log in again.",
        },
      ]);
      return;
    }

    setItems(files.map((f) => ({ name: f.name, status: "waiting", note: "Waiting" })));
    setBusy(true);

    let failed = false;
    for (let i = 0; i < files.length; i++) {
      updateItem(i, { status: "working", note: "Locking and uploading..." });
      try {
        await uploadPhoto(vaultKey, userId, files[i]);
        updateItem(i, { status: "done", note: "Uploaded" });
        if (onUploaded) onUploaded();
      } catch (err) {
        failed = true;
        updateItem(i, { status: "error", note: err.message || "Failed" });
      }
    }

    setBusy(false);
    if (!failed) {
      setTimeout(() => setItems([]), 2500);
    }
  }

  return (
    <div className="uploader">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={handleFiles}
      />
      <button
        className="btn btn-primary"
        disabled={busy}
        onClick={() => inputRef.current.click()}
      >
        {busy ? "Uploading..." : "Add photos"}
      </button>

      {items.length > 0 && (
        <ul className="upload-list">
          {items.map((item, i) => (
            <li key={i} className={"upload-item upload-" + item.status}>
              <span className="upload-name">{item.name}</span>
              <span className="upload-note">{item.note}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Uploader;