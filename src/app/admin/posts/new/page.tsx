"use client";

import { useSession } from "next-auth/react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

// Dynamically import TiptapEditor to avoid SSR issues
const TiptapEditor = dynamic(() => import("@/components/TiptapEditor"), {
  ssr: false,
  loading: () => (
    <div className="editor-loading">
      <i className="fas fa-spinner fa-spin"></i>
      Loading editor...
    </div>
  ),
});

interface Category {
  id: string;
  name: string;
  slug: string;
}

export default function NewPostPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [tags, setTags] = useState("");
  const [postStatus, setPostStatus] = useState("draft");
  const [featuredImage, setFeaturedImage] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/admin/posts/new");
    }
  }, [status, router]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories");
      if (response.ok) {
        const data = await response.json();
        setCategories(data.categories || []);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to upload image");
      }

      const data = await response.json();
      setFeaturedImage(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload image");
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveImage = async () => {
    if (!featuredImage) return;

    try {
      await fetch("/api/upload", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url: featuredImage }),
      });
      setFeaturedImage("");
    } catch (err) {
      console.error("Failed to delete image:", err);
      setFeaturedImage("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          content,
          excerpt,
          category_id: categoryId || null,
          tags: tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
          status: postStatus,
          featured_image: featuredImage || null,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to create post");
      }

      router.push("/admin");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="admin-loading">
        <div className="loading-spinner">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="new-post-page">
      <header className="page-header">
        <Link href="/admin" className="back-link">
          <i className="fas fa-arrow-left"></i>
          Back to Dashboard
        </Link>
        <h1>Create New Post</h1>
      </header>

      <form onSubmit={handleSubmit} className="post-form">
        {error && (
          <div className="form-error">
            <i className="fas fa-exclamation-circle"></i>
            {error}
          </div>
        )}

        <div className="form-main">
          <div className="form-group">
            <label htmlFor="title">Title</label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter post title..."
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="content">Content</label>
            <TiptapEditor
              content={content}
              onChange={setContent}
              placeholder="Write your post content here..."
            />
          </div>

          <div className="form-group">
            <label htmlFor="excerpt">Excerpt</label>
            <textarea
              id="excerpt"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Brief description of the post..."
              rows={3}
            />
          </div>
        </div>

        <div className="form-sidebar">
          <div className="sidebar-section">
            <h3>Publish</h3>
            <div className="form-group">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                value={postStatus}
                onChange={(e) => setPostStatus(e.target.value)}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
            <button
              type="submit"
              className="publish-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i>
                  Saving...
                </>
              ) : postStatus === "published" ? (
                <>
                  <i className="fas fa-paper-plane"></i>
                  Publish
                </>
              ) : (
                <>
                  <i className="fas fa-save"></i>
                  Save Draft
                </>
              )}
            </button>
          </div>

          <div className="sidebar-section">
            <h3>Category</h3>
            <div className="form-group">
              <select
                id="category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                <option value="">Select category...</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="sidebar-section">
            <h3>Tags</h3>
            <div className="form-group">
              <input
                type="text"
                id="tags"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="tag1, tag2, tag3..."
              />
              <small>Separate tags with commas</small>
            </div>
          </div>

          <div className="sidebar-section">
            <h3>Featured Image</h3>
            {featuredImage ? (
              <div className="image-preview">
                <img
                  src={featuredImage}
                  alt="Featured image preview"
                  className="preview-img"
                />
                <button
                  type="button"
                  className="remove-image-btn"
                  onClick={handleRemoveImage}
                >
                  <i className="fas fa-times"></i>
                  Remove
                </button>
              </div>
            ) : (
              <>
                <div className="form-group">
                  <input
                    type="url"
                    id="featuredImage"
                    value={featuredImage}
                    onChange={(e) => setFeaturedImage(e.target.value)}
                    placeholder="Image URL..."
                  />
                  <small>Enter image URL or upload below</small>
                </div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  accept="image/*"
                  style={{ display: "none" }}
                />
                <button
                  type="button"
                  className="upload-btn"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                >
                  {isUploading ? (
                    <>
                      <i className="fas fa-spinner fa-spin"></i>
                      Uploading...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-upload"></i>
                      Upload Image
                    </>
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      </form>

      <style jsx>{`
        .new-post-page {
          min-height: 100vh;
          background: #0a0a0a;
          padding: 2rem;
        }

        .admin-loading {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: #0a0a0a;
          color: white;
        }

        .loading-spinner {
          text-align: center;
        }

        .loading-spinner i {
          font-size: 2rem;
          margin-bottom: 1rem;
        }

        .page-header {
          max-width: 1200px;
          margin: 0 auto 2rem;
        }

        .back-link {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          color: rgba(255, 255, 255, 0.6);
          text-decoration: none;
          margin-bottom: 1rem;
          transition: color 0.2s ease;
        }

        .back-link:hover {
          color: white;
        }

        .page-header h1 {
          color: white;
          font-size: 1.75rem;
          font-weight: 600;
        }

        .post-form {
          max-width: 1200px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1fr 300px;
          gap: 2rem;
        }

        .form-error {
          grid-column: 1 / -1;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: #ef4444;
          padding: 1rem;
          border-radius: 10px;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .form-main {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .form-group label {
          color: rgba(255, 255, 255, 0.8);
          font-size: 0.9rem;
          font-weight: 500;
        }

        .form-group input,
        .form-group textarea,
        .form-group select {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          padding: 0.875rem 1rem;
          color: white;
          font-size: 1rem;
          font-family: inherit;
          transition: all 0.2s ease;
        }

        .form-group input:focus,
        .form-group textarea:focus,
        .form-group select:focus {
          outline: none;
          border-color: #667eea;
          background: rgba(255, 255, 255, 0.08);
        }

        .form-group textarea {
          resize: vertical;
          min-height: 200px;
        }

        .form-group small {
          color: rgba(255, 255, 255, 0.4);
          font-size: 0.8rem;
        }

        .form-sidebar {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .sidebar-section {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          padding: 1.25rem;
        }

        .sidebar-section h3 {
          color: white;
          font-size: 1rem;
          font-weight: 600;
          margin-bottom: 1rem;
        }

        .publish-btn,
        .upload-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.875rem;
          border-radius: 8px;
          font-size: 0.95rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
          margin-top: 1rem;
        }

        .publish-btn {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border: none;
          color: white;
        }

        .publish-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(102, 126, 234, 0.3);
        }

        .publish-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .upload-btn {
          background: rgba(255, 255, 255, 0.05);
          border: 1px dashed rgba(255, 255, 255, 0.2);
          color: rgba(255, 255, 255, 0.6);
        }

        .upload-btn:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.08);
          color: white;
        }

        .upload-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .image-preview {
          position: relative;
          border-radius: 8px;
          overflow: hidden;
        }

        .preview-img {
          width: 100%;
          height: auto;
          border-radius: 8px;
          display: block;
        }

        .remove-image-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.75rem;
          margin-top: 0.75rem;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.3);
          border-radius: 8px;
          color: #ef4444;
          font-size: 0.9rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .remove-image-btn:hover {
          background: rgba(239, 68, 68, 0.2);
        }

        @media (max-width: 900px) {
          .post-form {
            grid-template-columns: 1fr;
          }

          .form-sidebar {
            order: -1;
          }
        }
      `}</style>
    </div>
  );
}
