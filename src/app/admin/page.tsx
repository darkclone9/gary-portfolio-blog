"use client";

import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface Post {
  id: string;
  title: string;
  slug: string;
  status: string;
  views: number;
  created_at: string;
}

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/admin");
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetchPosts();
    }
  }, [session]);

  const fetchPosts = async () => {
    try {
      const response = await fetch("/api/posts");
      if (response.ok) {
        const data = await response.json();
        setPosts(data.posts || []);
      }
    } catch (error) {
      console.error("Error fetching posts:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (status === "loading" || isLoading) {
    return (
      <div className="admin-loading">
        <div className="loading-spinner">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="admin-dashboard">
      <aside className="admin-sidebar">
        <div className="sidebar-header">
          <Link href="/" className="sidebar-logo">
            <span>G</span>
          </Link>
          <h2>Admin Panel</h2>
        </div>

        <nav className="sidebar-nav">
          <Link href="/admin" className="nav-item active">
            <i className="fas fa-home"></i>
            Dashboard
          </Link>
          <Link href="/admin/posts" className="nav-item">
            <i className="fas fa-file-alt"></i>
            Blog Posts
          </Link>
          <Link href="/admin/posts/new" className="nav-item">
            <i className="fas fa-plus"></i>
            New Post
          </Link>
          <Link href="/admin/media" className="nav-item">
            <i className="fas fa-images"></i>
            Media Library
          </Link>
          <Link href="/admin/categories" className="nav-item">
            <i className="fas fa-tags"></i>
            Categories
          </Link>
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">
              {session.user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="user-details">
              <span className="user-name">{session.user?.name}</span>
              <span className="user-role">Administrator</span>
            </div>
          </div>
          <button onClick={() => signOut({ callbackUrl: "/" })} className="logout-btn">
            <i className="fas fa-sign-out-alt"></i>
            Logout
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <h1>Dashboard</h1>
          <Link href="/admin/posts/new" className="create-btn">
            <i className="fas fa-plus"></i>
            Create New Post
          </Link>
        </header>

        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon">
              <i className="fas fa-file-alt"></i>
            </div>
            <div className="stat-content">
              <span className="stat-number">{posts.length}</span>
              <span className="stat-label">Total Posts</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon published">
              <i className="fas fa-check-circle"></i>
            </div>
            <div className="stat-content">
              <span className="stat-number">
                {posts.filter(p => p.status === "published").length}
              </span>
              <span className="stat-label">Published</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon draft">
              <i className="fas fa-edit"></i>
            </div>
            <div className="stat-content">
              <span className="stat-number">
                {posts.filter(p => p.status === "draft").length}
              </span>
              <span className="stat-label">Drafts</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon views">
              <i className="fas fa-eye"></i>
            </div>
            <div className="stat-content">
              <span className="stat-number">
                {posts.reduce((sum, p) => sum + p.views, 0)}
              </span>
              <span className="stat-label">Total Views</span>
            </div>
          </div>
        </div>

        <section className="recent-posts">
          <h2>Recent Posts</h2>
          {posts.length === 0 ? (
            <div className="empty-state">
              <i className="fas fa-file-alt"></i>
              <p>No posts yet. Create your first blog post!</p>
              <Link href="/admin/posts/new" className="create-btn">
                <i className="fas fa-plus"></i>
                Create Post
              </Link>
            </div>
          ) : (
            <div className="posts-table">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Status</th>
                    <th>Views</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {posts.slice(0, 5).map((post) => (
                    <tr key={post.id}>
                      <td>{post.title}</td>
                      <td>
                        <span className={`status-badge ${post.status}`}>
                          {post.status}
                        </span>
                      </td>
                      <td>{post.views}</td>
                      <td>{new Date(post.created_at).toLocaleDateString()}</td>
                      <td>
                        <Link href={`/admin/posts/${post.id}/edit`} className="action-btn">
                          <i className="fas fa-edit"></i>
                        </Link>
                        <Link href={`/blog/${post.slug}`} className="action-btn" target="_blank">
                          <i className="fas fa-external-link-alt"></i>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <style jsx>{`
        .admin-dashboard {
          display: flex;
          min-height: 100vh;
          background: #0a0a0a;
        }

        .admin-loading {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: #0a0a0a;
        }

        .loading-spinner {
          text-align: center;
          color: white;
        }

        .loading-spinner i {
          font-size: 2rem;
          margin-bottom: 1rem;
        }

        .admin-sidebar {
          width: 260px;
          background: rgba(255, 255, 255, 0.03);
          border-right: 1px solid rgba(255, 255, 255, 0.1);
          display: flex;
          flex-direction: column;
          position: fixed;
          height: 100vh;
        }

        .sidebar-header {
          padding: 1.5rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .sidebar-logo {
          width: 40px;
          height: 40px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 700;
          font-size: 1.25rem;
          text-decoration: none;
        }

        .sidebar-header h2 {
          color: white;
          font-size: 1.1rem;
          font-weight: 600;
        }

        .sidebar-nav {
          flex: 1;
          padding: 1rem 0;
          display: flex;
          flex-direction: column;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.875rem 1.5rem;
          color: rgba(255, 255, 255, 0.6);
          text-decoration: none;
          transition: all 0.2s ease;
          white-space: nowrap;
        }

        .nav-item:hover,
        .nav-item.active {
          color: white;
          background: rgba(255, 255, 255, 0.05);
        }

        .nav-item.active {
          border-left: 3px solid #667eea;
        }

        .sidebar-footer {
          padding: 1rem 1.5rem;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
        }

        .user-info {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }

        .user-avatar {
          width: 36px;
          height: 36px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 600;
        }

        .user-details {
          display: flex;
          flex-direction: column;
        }

        .user-name {
          color: white;
          font-size: 0.9rem;
          font-weight: 500;
        }

        .user-role {
          color: rgba(255, 255, 255, 0.5);
          font-size: 0.75rem;
        }

        .logout-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.75rem;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.3);
          border-radius: 8px;
          color: #ef4444;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .logout-btn:hover {
          background: rgba(239, 68, 68, 0.2);
        }

        .admin-main {
          flex: 1;
          margin-left: 260px;
          padding: 2rem;
        }

        .admin-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .admin-header h1 {
          color: white;
          font-size: 1.75rem;
          font-weight: 600;
        }

        .create-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.25rem;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 8px;
          color: white;
          text-decoration: none;
          font-weight: 500;
          transition: all 0.2s ease;
        }

        .create-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(102, 126, 234, 0.3);
        }

        .dashboard-stats {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .stat-card {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          padding: 1.5rem;
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .stat-icon {
          width: 50px;
          height: 50px;
          background: rgba(102, 126, 234, 0.1);
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #667eea;
          font-size: 1.25rem;
        }

        .stat-icon.published {
          background: rgba(34, 197, 94, 0.1);
          color: #22c55e;
        }

        .stat-icon.draft {
          background: rgba(234, 179, 8, 0.1);
          color: #eab308;
        }

        .stat-icon.views {
          background: rgba(59, 130, 246, 0.1);
          color: #3b82f6;
        }

        .stat-content {
          display: flex;
          flex-direction: column;
        }

        .stat-number {
          color: white;
          font-size: 1.5rem;
          font-weight: 700;
        }

        .stat-label {
          color: rgba(255, 255, 255, 0.5);
          font-size: 0.85rem;
        }

        .recent-posts {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          padding: 1.5rem;
        }

        .recent-posts h2 {
          color: white;
          font-size: 1.25rem;
          margin-bottom: 1.5rem;
        }

        .empty-state {
          text-align: center;
          padding: 3rem;
          color: rgba(255, 255, 255, 0.5);
        }

        .empty-state i {
          font-size: 3rem;
          margin-bottom: 1rem;
        }

        .empty-state p {
          margin-bottom: 1.5rem;
        }

        .posts-table table {
          width: 100%;
          border-collapse: collapse;
        }

        .posts-table th,
        .posts-table td {
          padding: 1rem;
          text-align: left;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .posts-table th {
          color: rgba(255, 255, 255, 0.5);
          font-weight: 500;
          font-size: 0.85rem;
          text-transform: uppercase;
        }

        .posts-table td {
          color: white;
        }

        .status-badge {
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 500;
          text-transform: capitalize;
        }

        .status-badge.published {
          background: rgba(34, 197, 94, 0.1);
          color: #22c55e;
        }

        .status-badge.draft {
          background: rgba(234, 179, 8, 0.1);
          color: #eab308;
        }

        .action-btn {
          color: rgba(255, 255, 255, 0.5);
          margin-right: 0.5rem;
          transition: color 0.2s ease;
        }

        .action-btn:hover {
          color: #667eea;
        }

        @media (max-width: 768px) {
          .admin-sidebar {
            display: none;
          }

          .admin-main {
            margin-left: 0;
          }
        }
      `}</style>
    </div>
  );
}
