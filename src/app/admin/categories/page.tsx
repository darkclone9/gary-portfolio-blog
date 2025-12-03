"use client";

import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  post_count?: number;
}

export default function CategoriesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newCategory, setNewCategory] = useState({ name: "", description: "" });
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/admin/categories");
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetchCategories();
    }
  }, [session]);

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories");
      if (response.ok) {
        const data = await response.json();
        setCategories(data.categories || []);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategory.name.trim()) return;

    setIsCreating(true);
    try {
      const response = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCategory),
      });

      if (response.ok) {
        setNewCategory({ name: "", description: "" });
        fetchCategories();
      }
    } catch (error) {
      console.error("Error creating category:", error);
    } finally {
      setIsCreating(false);
    }
  };

  if (status === "loading" || isLoading) {
    return (
      <div className="admin-loading">
        <div className="loading-spinner">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Loading categories...</p>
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
          <Link href="/admin/media" className="nav-item"><i className="fas fa-images"></i>Media Library</Link>
          <Link href="/admin/categories" className="nav-item active"><i className="fas fa-tags"></i>Categories</Link>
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
          <h1>Categories</h1>
        </header>

        <div className="categories-grid">
          <div className="create-category">
            <h3>Create New Category</h3>
            <form onSubmit={handleCreate}>
              <input
                type="text"
                placeholder="Category name"
                value={newCategory.name}
                onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                required
              />
              <textarea
                placeholder="Description (optional)"
                value={newCategory.description}
                onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                rows={3}
              />
              <button type="submit" disabled={isCreating}>
                {isCreating ? "Creating..." : "Create Category"}
              </button>
            </form>
          </div>

          <div className="categories-list">
            <h3>Existing Categories</h3>
            {categories.length === 0 ? (
              <p className="empty">No categories yet.</p>
            ) : (
              <ul>
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <span className="cat-name">{cat.name}</span>
                    <span className="cat-slug">/{cat.slug}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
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
        .admin-header { margin-bottom: 2rem; }
        .admin-header h1 { color: white; font-size: 1.75rem; font-weight: 600; }
        .categories-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; }
        .create-category, .categories-list { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 1.5rem; }
        .create-category h3, .categories-list h3 { color: white; margin-bottom: 1rem; }
        .create-category input, .create-category textarea { width: 100%; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; padding: 0.75rem; color: white; margin-bottom: 1rem; }
        .create-category button { width: 100%; padding: 0.875rem; background: linear-gradient(135deg, #667eea, #764ba2); border: none; border-radius: 8px; color: white; font-weight: 600; cursor: pointer; }
        .create-category button:disabled { opacity: 0.6; }
        .categories-list ul { list-style: none; padding: 0; }
        .categories-list li { display: flex; justify-content: space-between; padding: 0.75rem; border-bottom: 1px solid rgba(255,255,255,0.1); }
        .cat-name { color: white; }
        .cat-slug { color: rgba(255,255,255,0.5); font-size: 0.85rem; }
        .empty { color: rgba(255,255,255,0.5); }
        @media (max-width: 768px) {
          .admin-sidebar { display: none; }
          .admin-main { margin-left: 0; }
          .categories-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}

