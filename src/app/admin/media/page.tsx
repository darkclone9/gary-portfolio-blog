"use client";

import AdminLayout from "@/components/AdminLayout";
import { useRef, useState } from "react";

interface MediaItem {
  url: string;
  pathname: string;
  uploadedAt: string;
}

export default function MediaLibraryPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);

    for (const file of Array.from(files)) {
      const formData = new FormData();
      formData.append("file", file);

      try {
        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (response.ok) {
          const data = await response.json();
          setMedia((prev) => [
            { url: data.url, pathname: data.pathname, uploadedAt: new Date().toISOString() },
            ...prev,
          ]);
        }
      } catch (error) {
        console.error("Upload error:", error);
      }
    }

    setIsUploading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const copyToClipboard = (url: string) => {
    navigator.clipboard.writeText(url);
    alert("URL copied to clipboard!");
  };

  const uploadButton = (
    <>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleUpload}
        accept="image/*"
        multiple
        style={{ display: "none" }}
      />
      <button
        onClick={() => fileInputRef.current?.click()}
        className="upload-btn"
        disabled={isUploading}
      >
        <i className="fas fa-upload"></i>
        {isUploading ? "Uploading..." : "Upload Files"}
      </button>
    </>
  );

  return (
    <AdminLayout title="Media Library" headerAction={uploadButton}>
      <div className="media-grid">
        {media.length === 0 ? (
          <div className="empty-state">
            <i className="fas fa-images"></i>
            <p>No media files yet. Upload some images!</p>
            <button onClick={() => fileInputRef.current?.click()} className="upload-btn">
              <i className="fas fa-upload"></i>
              Upload Files
            </button>
          </div>
        ) : (
          media.map((item, index) => (
            <div key={index} className="media-item">
              <img src={item.url} alt="" />
              <div className="media-actions">
                <button onClick={() => copyToClipboard(item.url)} title="Copy URL">
                  <i className="fas fa-copy"></i>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <style jsx>{`
        .upload-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.25rem;
          background: linear-gradient(135deg, #667eea, #764ba2);
          border: none;
          border-radius: 8px;
          color: white;
          font-weight: 500;
          cursor: pointer;
        }

        .upload-btn:disabled {
          opacity: 0.6;
        }

        .media-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 1.5rem;
        }

        .empty-state {
          grid-column: 1 / -1;
          text-align: center;
          padding: 3rem;
          color: rgba(255, 255, 255, 0.5);
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
        }

        .empty-state i {
          font-size: 3rem;
          margin-bottom: 1rem;
          display: block;
        }

        .empty-state p {
          margin-bottom: 1.5rem;
        }

        .media-item {
          position: relative;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          overflow: hidden;
        }

        .media-item img {
          width: 100%;
          aspect-ratio: 1;
          object-fit: cover;
        }

        .media-actions {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          padding: 0.5rem;
          background: rgba(0, 0, 0, 0.7);
          display: flex;
          justify-content: center;
          gap: 0.5rem;
          opacity: 0;
          transition: opacity 0.2s;
        }

        .media-item:hover .media-actions {
          opacity: 1;
        }

        .media-actions button {
          background: rgba(255, 255, 255, 0.1);
          border: none;
          padding: 0.5rem;
          border-radius: 6px;
          color: white;
          cursor: pointer;
        }

        .media-actions button:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      `}</style>
    </AdminLayout>
  );
}
