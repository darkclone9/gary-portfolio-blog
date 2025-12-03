"use client";

import AdminLayout from "@/components/AdminLayout";
import { useEffect, useState } from "react";

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  post_count?: number;
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newCategory, setNewCategory] = useState({ name: "", description: "" });
  const [isCreating, setIsCreating] = useState(false);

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

  if (isLoading) {
    return (
      <AdminLayout title="Categories">
        <div className="loading">Loading categories...</div>
        <style jsx>{`
          .loading {
            color: rgba(255, 255, 255, 0.5);
            text-align: center;
            padding: 2rem;
          }
        `}</style>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Categories">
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

      <style jsx>{`
        .categories-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
        }

        .create-category,
        .categories-list {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          padding: 1.5rem;
        }

        .create-category h3,
        .categories-list h3 {
          color: white;
          margin-bottom: 1rem;
          margin-top: 0;
        }

        .create-category input,
        .create-category textarea {
          width: 100%;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          padding: 0.75rem;
          color: white;
          margin-bottom: 1rem;
          box-sizing: border-box;
        }

        .create-category input::placeholder,
        .create-category textarea::placeholder {
          color: rgba(255, 255, 255, 0.4);
        }

        .create-category button {
          width: 100%;
          padding: 0.875rem;
          background: linear-gradient(135deg, #667eea, #764ba2);
          border: none;
          border-radius: 8px;
          color: white;
          font-weight: 600;
          cursor: pointer;
        }

        .create-category button:disabled {
          opacity: 0.6;
        }

        .categories-list ul {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .categories-list li {
          display: flex;
          justify-content: space-between;
          padding: 0.75rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .cat-name {
          color: white;
        }

        .cat-slug {
          color: rgba(255, 255, 255, 0.5);
          font-size: 0.85rem;
        }

        .empty {
          color: rgba(255, 255, 255, 0.5);
        }

        @media (max-width: 768px) {
          .categories-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </AdminLayout>
  );
}
