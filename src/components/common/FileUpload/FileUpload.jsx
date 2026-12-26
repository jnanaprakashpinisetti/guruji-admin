import React, { useRef, useState } from "react";
import PhotoCapture from "../PhotoCapture/PhotoCapture";
export default function FileUpload({
  accept,
  multiple = false,
  maxSizeMB = 10,
  onFilesChange,
  disabled = false,
  label = "Choose files",
  className = "",
}) {
  const inputRef = useRef(null);
  const [error, setError] = useState("");
  const handle = (files) => {
    const selected = Array.from(files || []);
    const oversized = selected.find(
      (file) => file.size > maxSizeMB * 1024 * 1024
    );
    if (oversized) {
      setError(`${oversized.name} exceeds ${maxSizeMB} MB.`);
      return;
    }
    setError("");
    onFilesChange?.(multiple ? selected : selected[0] || null);
  };
  return (
    <div className={className}>
      <div className="admin-file-drop">
        <i className="bi bi-cloud-arrow-up fs-3" />
        <div className="mt-1">{label}</div>
        <small className="admin-help d-block mb-2">
          Maximum {maxSizeMB} MB per file
        </small>
        <input
          ref={inputRef}
          type="file"
          hidden
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={(e) => handle(e.target.files)}
        />
        <button
          type="button"
          className="admin-btn admin-btn--outline admin-btn--sm"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
        >
          Browse
        </button>
      </div>
      {accept?.includes("image") && !multiple && <PhotoCapture showUpload={false} label="Take Photo" onChange={(file)=>handle([file])} maxSizeMB={maxSizeMB}/>}
      {error && (
        <div className="admin-error mt-1" role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
