"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  featured_image: string | null;
  author_name: string;
  category_name: string | null;
  tags: string[];
  status: string;
  views: number;
  published_at: string;
  created_at: string;
}

export default function BlogPostPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (slug) {
      fetchPost();
    }
  }, [slug]);

  const fetchPost = async () => {
    try {
      const response = await fetch(`/api/posts/${slug}`);
      if (!response.ok) {
        if (response.status === 404) {
          setError("Post not found");
        } else {
          setError("Failed to load post");
        }
        return;
      }
      const data = await response.json();
      // API returns post directly or wrapped in { post }
      setPost(data.post || data);
    } catch (err) {
      setError("Failed to load post");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Check if content is HTML (from Tiptap) or markdown
  const isHTML = (content: string) => {
    return /<[a-z][\s\S]*>/i.test(content);
  };

  // Render content - supports both HTML and markdown
  const renderContent = (content: string) => {
    // If content is HTML (from Tiptap editor), render it directly
    if (isHTML(content)) {
      return (
        <div
          className="html-content"
          dangerouslySetInnerHTML={{ __html: content }}
        />
      );
    }

    // Fallback: Simple markdown to HTML converter for legacy content
    return content
      .split("\n\n")
      .map((paragraph, index) => {
        // Handle headers
        if (paragraph.startsWith("## ")) {
          return (
            <h2 key={index} className="content-h2">
              {paragraph.slice(3)}
            </h2>
          );
        }
        if (paragraph.startsWith("# ")) {
          return (
            <h1 key={index} className="content-h1">
              {paragraph.slice(2)}
            </h1>
          );
        }
        // Handle lists
        if (paragraph.includes("\n- ")) {
          const items = paragraph.split("\n- ").filter(Boolean);
          return (
            <ul key={index} className="content-list">
              {items.map((item, i) => (
                <li key={i}>{item.replace(/^- /, "")}</li>
              ))}
            </ul>
          );
        }
        // Regular paragraph
        return (
          <p key={index} className="content-paragraph">
            {paragraph}
          </p>
        );
      });
  };

  if (loading) {
    return (
      <div className="blog-loading">
        <div className="loading-spinner">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Loading post...</p>
        </div>
        <style jsx>{`
          .blog-loading {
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
        `}</style>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="blog-error">
        <div className="error-content">
          <i className="fas fa-exclamation-circle"></i>
          <h1>{error || "Post not found"}</h1>
          <p>The post you're looking for doesn't exist or has been removed.</p>
          <Link href="/" className="back-link">
            <i className="fas fa-arrow-left"></i>
            Back to Home
          </Link>
        </div>
        <style jsx>{`
          .blog-error {
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            background: #0a0a0a;
            color: white;
          }
          .error-content {
            text-align: center;
          }
          .error-content i {
            font-size: 4rem;
            color: #ef4444;
            margin-bottom: 1rem;
          }
          .error-content h1 {
            font-size: 1.5rem;
            margin-bottom: 0.5rem;
          }
          .error-content p {
            color: rgba(255, 255, 255, 0.6);
            margin-bottom: 2rem;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="blog-post-page">
      <nav className="blog-nav">
        <Link href="/" className="nav-logo">G</Link>
        <Link href="/" className="back-link">
          <i className="fas fa-arrow-left"></i>
          Back to Home
        </Link>
      </nav>

      <article className="blog-article">
        {post.featured_image && (
          <div className="featured-image">
            <img src={post.featured_image} alt={post.title} />
          </div>
        )}

        <header className="article-header">
          <div className="article-meta">
            {post.category_name && (
              <span className="category">{post.category_name}</span>
            )}
            <span className="date">{formatDate(post.published_at || post.created_at)}</span>
            <span className="views">
              <i className="fas fa-eye"></i> {post.views} views
            </span>
          </div>
          <h1 className="article-title">{post.title}</h1>
          {post.excerpt && (
            <p className="article-excerpt">{post.excerpt}</p>
          )}
          <div className="author-info">
            <div className="author-avatar">
              {post.author_name?.charAt(0).toUpperCase() || "A"}
            </div>
            <span className="author-name">By {post.author_name || "Admin"}</span>
          </div>
        </header>

        <div className="article-content">
          {renderContent(post.content)}
        </div>

        {post.tags && post.tags.length > 0 && (
          <div className="article-tags">
            {post.tags.map((tag, index) => (
              <span key={index} className="tag">#{tag}</span>
            ))}
          </div>
        )}
      </article>

      <style jsx>{`
        .blog-post-page {
          min-height: 100vh;
          background: #0a0a0a;
          color: white;
        }

        .blog-nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1.5rem 2rem;
          max-width: 900px;
          margin: 0 auto;
        }

        .nav-logo {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 50%;
          color: white;
          font-weight: 700;
          text-decoration: none;
        }

        .back-link {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: rgba(255, 255, 255, 0.6);
          text-decoration: none;
          transition: color 0.2s ease;
        }

        .back-link:hover {
          color: white;
        }

        .blog-article {
          max-width: 800px;
          margin: 0 auto;
          padding: 0 2rem 4rem;
        }

        .featured-image {
          margin-bottom: 2rem;
          border-radius: 16px;
          overflow: hidden;
        }

        .featured-image img {
          width: 100%;
          height: auto;
          display: block;
        }

        .article-header {
          margin-bottom: 3rem;
        }

        .article-meta {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1rem;
          flex-wrap: wrap;
        }

        .category {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 500;
        }

        .date, .views {
          color: rgba(255, 255, 255, 0.5);
          font-size: 0.9rem;
        }

        .views i {
          margin-right: 0.25rem;
        }

        .article-title {
          font-size: 2.5rem;
          font-weight: 700;
          line-height: 1.2;
          margin-bottom: 1rem;
        }

        .article-excerpt {
          font-size: 1.25rem;
          color: rgba(255, 255, 255, 0.7);
          line-height: 1.6;
          margin-bottom: 1.5rem;
        }

        .author-info {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .author-avatar {
          width: 40px;
          height: 40px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
        }

        .author-name {
          color: rgba(255, 255, 255, 0.7);
        }

        .article-content {
          font-size: 1.1rem;
          line-height: 1.8;
        }

        .article-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          margin-top: 3rem;
          padding-top: 2rem;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
        }

        .tag {
          background: rgba(255, 255, 255, 0.05);
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.85rem;
          color: rgba(255, 255, 255, 0.6);
        }

        @media (max-width: 768px) {
          .article-title {
            font-size: 1.75rem;
          }
          .article-excerpt {
            font-size: 1.1rem;
          }
        }
      `}</style>

      <style jsx global>{`
        .content-h1 {
          font-size: 2rem;
          font-weight: 700;
          margin: 2rem 0 1rem;
        }
        .content-h2 {
          font-size: 1.5rem;
          font-weight: 600;
          margin: 2rem 0 1rem;
          color: #667eea;
        }
        .content-paragraph {
          margin-bottom: 1.5rem;
          color: rgba(255, 255, 255, 0.85);
        }
        .content-list {
          margin: 1rem 0 1.5rem 1.5rem;
          color: rgba(255, 255, 255, 0.85);
        }
        .content-list li {
          margin-bottom: 0.5rem;
        }

        /* HTML content styles for Tiptap editor output */
        .html-content {
          color: rgba(255, 255, 255, 0.85);
        }
        .html-content p {
          margin-bottom: 1.5rem;
        }
        .html-content h1 {
          font-size: 2rem;
          font-weight: 700;
          margin: 2rem 0 1rem;
        }
        .html-content h2 {
          font-size: 1.5rem;
          font-weight: 600;
          margin: 2rem 0 1rem;
          color: #667eea;
        }
        .html-content h3 {
          font-size: 1.25rem;
          font-weight: 600;
          margin: 1.5rem 0 0.75rem;
        }
        .html-content ul,
        .html-content ol {
          margin: 1rem 0 1.5rem 1.5rem;
        }
        .html-content li {
          margin-bottom: 0.5rem;
        }
        .html-content li p {
          margin-bottom: 0;
        }
        .html-content blockquote {
          border-left: 3px solid #667eea;
          padding-left: 1rem;
          margin: 1.5rem 0;
          color: rgba(255, 255, 255, 0.7);
          font-style: italic;
        }
        .html-content pre {
          background: rgba(0, 0, 0, 0.3);
          border-radius: 8px;
          padding: 1rem;
          margin: 1.5rem 0;
          overflow-x: auto;
        }
        .html-content code {
          font-family: "Fira Code", monospace;
          font-size: 0.9rem;
        }
        .html-content a {
          color: #667eea;
          text-decoration: underline;
        }
        .html-content img {
          max-width: 100%;
          height: auto;
          border-radius: 8px;
          margin: 1.5rem 0;
        }
        .html-content hr {
          border: none;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          margin: 2rem 0;
        }
        .html-content strong {
          font-weight: 600;
        }
        .html-content em {
          font-style: italic;
        }
        .html-content s {
          text-decoration: line-through;
          opacity: 0.7;
        }
      `}</style>
    </div>
  );
}
