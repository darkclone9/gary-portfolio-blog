"use client";

import { useSession } from "next-auth/react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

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

interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  featured_image: string;
  status: string;
  category_id: string;
  tags: string[];
}

export default function EditPostPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const postId = params.id as string;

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
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/admin/posts/" + postId + "/edit");
    }
  }, [status, router, postId]);

  useEffect(() => {
    if (session && postId) {
      fetchPost();
      fetchCategories();
    }
  }, [session, postId]);

  const fetchPost = async () => {
    try {
      const response = await fetch(`/api/posts/${postId}`);
      if (response.ok) {
        const data = await response.json();
        setTitle(data.title || "");
        setContent(data.content || "");
        setExcerpt(data.excerpt || "");
        setCategoryId(data.category_id || "");
        setTags(data.tags?.join(", ") || "");
        setPostStatus(data.status || "draft");
        setFeaturedImage(data.featured_image || "");
      } else {
        setError("Post not found");
      }
    } catch (err) {
      console.error("Error fetching post:", err);
      setError("Failed to load post");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories");
      if (response.ok) {
        const data = await response.json();
        setCategories(data.categories || []);
      }
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setFeaturedImage(data.url);
      } else {
        setError("Failed to upload image");
      }
    } catch (err) {
      console.error("Upload error:", err);
      setError("Failed to upload image");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    try {
      const response = await fetch(`/api/posts/${postId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          content,
          excerpt,
          category_id: categoryId || null,
          tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
          status: postStatus,
          featured_image: featuredImage,
        }),
      });

      if (response.ok) {
        router.push("/admin/posts");
      } else {
        const data = await response.json();
        setError(data.error || "Failed to update post");
      }
    } catch (err) {
      console.error("Submit error:", err);
      setError("Failed to update post");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (status === "loading" || isLoading) {
    return (
      <div className="loading-container">
        <i className="fas fa-spinner fa-spin"></i>
        <p>Loading post...</p>
        <style jsx>{`
          .loading-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            background: #0a0a0a;
            color: white;
          }
          .loading-container i {
            font-size: 2rem;
            margin-bottom: 1rem;
          }
        `}</style>
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="edit-post-page">
      <header className="page-header">
        <Link href="/admin/posts" className="back-link">
          <i className="fas fa-arrow-left"></i>
          Back to Posts
        </Link>
        <h1>Edit Post</h1>
      </header>

      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit} className="post-form">
        <div className="form-main">
          <div className="form-group">
            <label htmlFor="title">Title</label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="Enter post title"
            />
          </div>

          <div className="form-group">
            <label>Content</label>
            <TiptapEditor content={content} onChange={setContent} />
          </div>

          <div className="form-group">
            <label htmlFor="excerpt">Excerpt</label>
            <textarea
              id="excerpt"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Brief description of the post"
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
            <button type="submit" className="publish-btn" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Update Post"}
            </button>
          </div>

          <div className="sidebar-section">
            <h3>Category</h3>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">Select category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div className="sidebar-section">
            <h3>Tags</h3>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="tag1, tag2, tag3"
            />
          </div>

          <div className="sidebar-section">
            <h3>Featured Image</h3>
            {featuredImage && (
              <div className="image-preview">
                <img src={featuredImage} alt="Featured" />
                <button type="button" onClick={() => setFeaturedImage("")} className="remove-image">
                  <i className="fas fa-times"></i>
                </button>
              </div>
            )}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageUpload}
              accept="image/*"
              style={{ display: "none" }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="upload-btn"
              disabled={isUploading}
            >
              {isUploading ? "Uploading..." : "Upload Image"}
            </button>
          </div>
        </div>
      </form>

      <style jsx>{`
        .edit-post-page {
          min-height: 100vh;
          background: #0a0a0a;
          padding: 2rem;
        }
        .page-header {
          margin-bottom: 2rem;
        }
        .back-link {
          color: rgba(255, 255, 255, 0.6);
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }
        .back-link:hover { color: white; }
        h1 { color: white; font-size: 1.75rem; }
        .error-message {
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: #ef4444;
          padding: 1rem;
          border-radius: 8px;
          margin-bottom: 1.5rem;
        }
        .post-form {
          display: grid;
          grid-template-columns: 1fr 300px;
          gap: 2rem;
        }
        .form-main {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }
        .form-group { display: flex; flex-direction: column; gap: 0.5rem; }
        .form-group label {
          color: rgba(255, 255, 255, 0.7);
          font-size: 0.9rem;
        }
        .form-group input,
        .form-group textarea,
        .form-group select {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          padding: 0.75rem;
          color: white;
          font-size: 1rem;
        }
        .form-group input:focus,
        .form-group textarea:focus,
        .form-group select:focus {
          outline: none;
          border-color: #667eea;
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
          margin-bottom: 1rem;
        }
        .sidebar-section select,
        .sidebar-section input {
          width: 100%;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          padding: 0.75rem;
          color: white;
        }
        .publish-btn {
          width: 100%;
          padding: 0.875rem;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border: none;
          border-radius: 8px;
          color: white;
          font-weight: 600;
          cursor: pointer;
          margin-top: 1rem;
        }
        .publish-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .image-preview {
          position: relative;
          margin-bottom: 1rem;
        }
        .image-preview img {
          width: 100%;
          border-radius: 8px;
        }
        .remove-image {
          position: absolute;
          top: 0.5rem;
          right: 0.5rem;
          width: 24px;
          height: 24px;
          background: rgba(239, 68, 68, 0.9);
          border: none;
          border-radius: 50%;
          color: white;
          cursor: pointer;
        }
        .upload-btn {
          width: 100%;
          padding: 0.75rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px dashed rgba(255, 255, 255, 0.3);
          border-radius: 8px;
          color: rgba(255, 255, 255, 0.7);
          cursor: pointer;
        }
        .upload-btn:hover { background: rgba(255, 255, 255, 0.1); }
        @media (max-width: 768px) {
          .post-form { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}

