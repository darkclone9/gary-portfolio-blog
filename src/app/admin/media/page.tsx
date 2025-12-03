"use client";

import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

interface MediaItem {
  url: string;
  pathname: string;
  uploadedAt: string;
}

export default function MediaLibraryPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/admin/media");
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      // For now, we don't have a list API for blob storage
      // This would need a database table to track uploads
      setIsLoading(false);
    }
  }, [session]);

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

  if (status === "loading" || isLoading) {
    return (
      <div className="admin-loading">
        <div className="loading-spinner">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Loading media...</p>
        </div>
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="admin-dashboard">
      <aside className="admin-sidebar">
        <div className="sidebar-header">
          <Link href="/" className="sidebar-logo"><span>G</span></Link>
          <h2>Admin Panel</h2>
        </div>
        <nav className="sidebar-nav">
          <Link href="/admin" className="nav-item"><i className="fas fa-home"></i>Dashboard</Link>
          <Link href="/admin/posts" className="nav-item"><i className="fas fa-file-alt"></i>Blog Posts</Link>
          <Link href="/admin/posts/new" className="nav-item"><i className="fas fa-plus"></i>New Post</Link>
          <Link href="/admin/media" className="nav-item active"><i className="fas fa-images"></i>Media Library</Link>
          <Link href="/admin/categories" className="nav-item"><i className="fas fa-tags"></i>Categories</Link>
        </nav>
        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">{session.user?.name?.charAt(0).toUpperCase()}</div>
            <div className="user-details">
              <span className="user-name">{session.user?.name}</span>
              <span className="user-role">Administrator</span>
            </div>
          </div>
          <button onClick={() => signOut({ callbackUrl: "/" })} className="logout-btn">
            <i className="fas fa-sign-out-alt"></i>Logout
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <h1>Media Library</h1>
          <div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleUpload}
              accept="image/*"
              multiple
              style={{ display: "none" }}
            />
            <button onClick={() => fileInputRef.current?.click()} className="upload-btn" disabled={isUploading}>
              <i className="fas fa-upload"></i>
              {isUploading ? "Uploading..." : "Upload Files"}
            </button>
          </div>
        </header>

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
      </main>

      <style jsx>{`
        .admin-dashboard { display: flex; min-height: 100vh; background: #0a0a0a; }
        .admin-loading { display: flex; align-items: center; justify-content: center; min-height: 100vh; background: #0a0a0a; }
        .loading-spinner { text-align: center; color: white; }
        .loading-spinner i { font-size: 2rem; margin-bottom: 1rem; }
        .admin-sidebar { width: 260px; background: rgba(255,255,255,0.03); border-right: 1px solid rgba(255,255,255,0.1); display: flex; flex-direction: column; position: fixed; height: 100vh; }
        .sidebar-header { padding: 1.5rem; border-bottom: 1px solid rgba(255,255,255,0.1); display: flex; align-items: center; gap: 1rem; }
        .sidebar-logo { width: 40px; height: 40px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 10px; display: flex; align-items: center; justify-content: center; color: white; font-weight: 700; font-size: 1.25rem; text-decoration: none; }
        .sidebar-header h2 { color: white; font-size: 1.1rem; font-weight: 600; }
        .sidebar-nav { flex: 1; padding: 1rem 0; display: flex; flex-direction: column; }
        .nav-item { display: flex; align-items: center; gap: 0.75rem; padding: 0.875rem 1.5rem; color: rgba(255,255,255,0.6); text-decoration: none; transition: all 0.2s ease; white-space: nowrap; }
        .nav-item:hover, .nav-item.active { color: white; background: rgba(255,255,255,0.05); }
        .nav-item.active { border-left: 3px solid #667eea; }
        .sidebar-footer { padding: 1rem 1.5rem; border-top: 1px solid rgba(255,255,255,0.1); }
        .user-info { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1rem; }
        .user-avatar { width: 36px; height: 36px; background: linear-gradient(135deg, #667eea, #764ba2); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: 600; }
        .user-details { display: flex; flex-direction: column; }
        .user-name { color: white; font-size: 0.9rem; font-weight: 500; }
        .user-role { color: rgba(255,255,255,0.5); font-size: 0.75rem; }
        .logout-btn { width: 100%; display: flex; align-items: center; justify-content: center; gap: 0.5rem; padding: 0.75rem; background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.3); border-radius: 8px; color: #ef4444; cursor: pointer; }
        .logout-btn:hover { background: rgba(239,68,68,0.2); }
        .admin-main { flex: 1; margin-left: 260px; padding: 2rem; }
        .admin-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
        .admin-header h1 { color: white; font-size: 1.75rem; font-weight: 600; }
        .upload-btn { display: flex; align-items: center; gap: 0.5rem; padding: 0.75rem 1.25rem; background: linear-gradient(135deg, #667eea, #764ba2); border: none; border-radius: 8px; color: white; font-weight: 500; cursor: pointer; }
        .upload-btn:disabled { opacity: 0.6; }
        .media-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1.5rem; }
        .empty-state { grid-column: 1 / -1; text-align: center; padding: 3rem; color: rgba(255,255,255,0.5); background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; }
        .empty-state i { font-size: 3rem; margin-bottom: 1rem; }
        .empty-state p { margin-bottom: 1.5rem; }
        .media-item { position: relative; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; overflow: hidden; }
        .media-item img { width: 100%; aspect-ratio: 1; object-fit: cover; }
        .media-actions { position: absolute; bottom: 0; left: 0; right: 0; padding: 0.5rem; background: rgba(0,0,0,0.7); display: flex; justify-content: center; gap: 0.5rem; opacity: 0; transition: opacity 0.2s; }
        .media-item:hover .media-actions { opacity: 1; }
        .media-actions button { background: rgba(255,255,255,0.1); border: none; padding: 0.5rem; border-radius: 6px; color: white; cursor: pointer; }
        .media-actions button:hover { background: rgba(255,255,255,0.2); }
        @media (max-width: 768px) {
          .admin-sidebar { display: none; }
          .admin-main { margin-left: 0; }
        }
      `}</style>
    </div>
  );
}

