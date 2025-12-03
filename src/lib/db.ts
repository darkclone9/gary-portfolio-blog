import { neon } from '@neondatabase/serverless';

// Create a SQL tagged template function using the DATABASE_URL
const sql = neon(process.env.POSTGRES_URL!);

// Database schema types
export interface User {
  id: string;
  username: string;
  password_hash: string;
  email: string;
  role: 'admin' | 'author';
  created_at: Date;
  updated_at: Date;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  featured_image: string | null;
  author_id: string;
  status: 'draft' | 'published' | 'archived';
  category_id: string | null;
  tags: string[];
  views: number;
  likes: number;
  published_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: Date;
}

export interface Media {
  id: string;
  filename: string;
  url: string;
  type: 'image' | 'video' | 'document';
  size: number;
  uploaded_by: string;
  created_at: Date;
}

// Initialize database tables
export async function initializeDatabase() {
  try {
    // Create users table
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        username VARCHAR(50) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        role VARCHAR(20) DEFAULT 'author' CHECK (role IN ('admin', 'author')),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Create categories table
    await sql`
      CREATE TABLE IF NOT EXISTS categories (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL,
        slug VARCHAR(100) UNIQUE NOT NULL,
        description TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Create blog_posts table
    await sql`
      CREATE TABLE IF NOT EXISTS blog_posts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title VARCHAR(255) NOT NULL,
        slug VARCHAR(255) UNIQUE NOT NULL,
        content TEXT NOT NULL,
        excerpt TEXT,
        featured_image TEXT,
        author_id UUID REFERENCES users(id) ON DELETE SET NULL,
        status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
        category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
        tags TEXT[] DEFAULT ARRAY[]::TEXT[],
        views INTEGER DEFAULT 0,
        likes INTEGER DEFAULT 0,
        published_at TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Create media table
    await sql`
      CREATE TABLE IF NOT EXISTS media (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        filename VARCHAR(255) NOT NULL,
        url TEXT NOT NULL,
        type VARCHAR(20) CHECK (type IN ('image', 'video', 'document')),
        size INTEGER,
        uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Create indexes for better query performance
    await sql`CREATE INDEX IF NOT EXISTS idx_posts_slug ON blog_posts(slug)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_posts_status ON blog_posts(status)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_posts_published_at ON blog_posts(published_at)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_posts_author ON blog_posts(author_id)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_posts_category ON blog_posts(category_id)`;

    // Migration: Rename view_count to views if it exists
    try {
      await sql`ALTER TABLE blog_posts RENAME COLUMN view_count TO views`;
      console.log('Migrated view_count to views');
    } catch {
      // Column already named views or doesn't exist, ignore
    }

    console.log('Database initialized successfully');
    return { success: true };
  } catch (error) {
    console.error('Database initialization error:', error);
    throw error;
  }
}

// Blog post queries
export async function getPublishedPosts(limit = 10, offset = 0) {
  const rows = await sql`
    SELECT
      bp.*,
      u.username as author_name,
      c.name as category_name
    FROM blog_posts bp
    LEFT JOIN users u ON bp.author_id = u.id
    LEFT JOIN categories c ON bp.category_id = c.id
    WHERE bp.status = 'published'
    ORDER BY bp.published_at DESC
    LIMIT ${limit} OFFSET ${offset}
  `;
  return rows;
}

export async function getPostBySlug(slug: string) {
  const rows = await sql`
    SELECT
      bp.*,
      u.username as author_name,
      c.name as category_name
    FROM blog_posts bp
    LEFT JOIN users u ON bp.author_id = u.id
    LEFT JOIN categories c ON bp.category_id = c.id
    WHERE bp.slug = ${slug}
  `;
  return rows[0] || null;
}

export async function getFeaturedPosts(limit = 3) {
  const rows = await sql`
    SELECT
      bp.*,
      u.username as author_name,
      c.name as category_name
    FROM blog_posts bp
    LEFT JOIN users u ON bp.author_id = u.id
    LEFT JOIN categories c ON bp.category_id = c.id
    WHERE bp.status = 'published'
    ORDER BY bp.views DESC, bp.published_at DESC
    LIMIT ${limit}
  `;
  return rows;
}

export async function incrementPostViews(postId: string) {
  await sql`
    UPDATE blog_posts
    SET views = views + 1
    WHERE id = ${postId}
  `;
}

// User queries
export async function getUserByUsername(username: string) {
  const rows = await sql`
    SELECT * FROM users WHERE username = ${username}
  `;
  return rows[0] || null;
}

export async function getUserById(id: string) {
  const rows = await sql`
    SELECT id, username, email, role, created_at FROM users WHERE id = ${id}
  `;
  return rows[0] || null;
}

// Category queries
export async function getAllCategories() {
  const rows = await sql`
    SELECT * FROM categories ORDER BY name
  `;
  return rows;
}
