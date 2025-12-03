"use client";

import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

interface AdminLayoutProps {
  children: React.ReactNode;
  title: string;
  headerAction?: React.ReactNode;
}

export default function AdminLayout({ children, title, headerAction }: AdminLayoutProps) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push(`/login?callbackUrl=${pathname}`);
    }
  }, [status, router, pathname]);

  if (status === "loading") {
    return (
      <div className="admin-loading">
        <div className="loading-spinner">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Loading...</p>
        </div>
        <style jsx>{`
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
            display: block;
          }
        `}</style>
      </div>
    );
  }

  if (!session) return null;

  const isActive = (path: string) => pathname === path;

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
          <Link href="/admin" className={`nav-item ${isActive("/admin") ? "active" : ""}`}>
            <i className="fas fa-home"></i>
            <span>Dashboard</span>
          </Link>
          <Link href="/admin/posts" className={`nav-item ${isActive("/admin/posts") ? "active" : ""}`}>
            <i className="fas fa-file-alt"></i>
            <span>Blog Posts</span>
          </Link>
          <Link href="/admin/posts/new" className={`nav-item ${isActive("/admin/posts/new") ? "active" : ""}`}>
            <i className="fas fa-plus"></i>
            <span>New Post</span>
          </Link>
          <Link href="/admin/media" className={`nav-item ${isActive("/admin/media") ? "active" : ""}`}>
            <i className="fas fa-images"></i>
            <span>Media Library</span>
          </Link>
          <Link href="/admin/categories" className={`nav-item ${isActive("/admin/categories") ? "active" : ""}`}>
            <i className="fas fa-tags"></i>
            <span>Categories</span>
          </Link>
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
            <i className="fas fa-sign-out-alt"></i>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <h1>{title}</h1>
          {headerAction && <div className="header-action">{headerAction}</div>}
        </header>
        <div className="admin-content">{children}</div>
      </main>

      <style jsx>{`
        .admin-dashboard {
          display: flex;
          min-height: 100vh;
          background: #0a0a0a;
        }

        .admin-sidebar {
          width: 260px;
          background: rgba(255, 255, 255, 0.03);
          border-right: 1px solid rgba(255, 255, 255, 0.1);
          display: flex;
          flex-direction: column;
          position: fixed;
          height: 100vh;
          z-index: 100;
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
          background: linear-gradient(135deg, #667eea, #764ba2);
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
          margin: 0;
        }

        .sidebar-nav {
          flex: 1;
          padding: 1rem 0;
          display: flex;
          flex-direction: column;
          overflow-y: auto;
        }

        .admin-sidebar :global(.nav-item) {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.875rem 1.5rem;
          color: rgba(255, 255, 255, 0.6);
          text-decoration: none;
          transition: all 0.2s ease;
          white-space: nowrap;
        }

        .admin-sidebar :global(.nav-item:hover),
        .admin-sidebar :global(.nav-item.active) {
          color: white;
          background: rgba(255, 255, 255, 0.05);
        }

        .admin-sidebar :global(.nav-item.active) {
          border-left: 3px solid #667eea;
        }

        .admin-sidebar :global(.nav-item i) {
          width: 20px;
          text-align: center;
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
          background: linear-gradient(135deg, #667eea, #764ba2);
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
          transition: background 0.2s ease;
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
          margin: 0;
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

