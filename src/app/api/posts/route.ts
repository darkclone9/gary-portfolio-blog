import { authOptions } from "@/lib/auth";
import { neon } from "@neondatabase/serverless";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

const sql = neon(process.env.POSTGRES_URL!);

// GET - Fetch all posts (public: published only, admin: all)
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const limit = parseInt(searchParams.get("limit") || "10");
    const offset = parseInt(searchParams.get("offset") || "0");

    let rows;

    if (session) {
      // Admin can see all posts
      if (status) {
        rows = await sql`
          SELECT
            bp.*,
            u.username as author_name,
            c.name as category_name
          FROM blog_posts bp
          LEFT JOIN users u ON bp.author_id = u.id
          LEFT JOIN categories c ON bp.category_id = c.id
          WHERE bp.status = ${status}
          ORDER BY bp.created_at DESC
          LIMIT ${limit} OFFSET ${offset}
        `;
      } else {
        rows = await sql`
          SELECT
            bp.*,
            u.username as author_name,
            c.name as category_name
          FROM blog_posts bp
          LEFT JOIN users u ON bp.author_id = u.id
          LEFT JOIN categories c ON bp.category_id = c.id
          ORDER BY bp.created_at DESC
          LIMIT ${limit} OFFSET ${offset}
        `;
      }
    } else {
      // Public can only see published posts
      rows = await sql`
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
    }

    return NextResponse.json({ posts: rows });
  } catch (error) {
    console.error("Error fetching posts:", error);
    return NextResponse.json(
      { error: "Failed to fetch posts" },
      { status: 500 }
    );
  }
}

// POST - Create a new post (admin only)
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      title,
      content,
      excerpt,
      featured_image,
      category_id,
      tags,
      status,
    } = body;

    if (!title || !content) {
      return NextResponse.json(
        { error: "Title and content are required" },
        { status: 400 }
      );
    }

    // Generate slug from title
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    // Check if slug already exists
    const existingPost = await sql`
      SELECT id FROM blog_posts WHERE slug = ${slug}
    `;

    const finalSlug = existingPost.length > 0
      ? `${slug}-${Date.now()}`
      : slug;

    const publishedAt = status === "published" ? new Date().toISOString() : null;
    const userId = (session.user as { id: string }).id;

    const result = await sql`
      INSERT INTO blog_posts (
        title, slug, content, excerpt, featured_image,
        author_id, category_id, tags, status, published_at
      )
      VALUES (
        ${title}, ${finalSlug}, ${content}, ${excerpt || ""},
        ${featured_image || null}, ${userId}, ${category_id || null},
        ${tags || []}, ${status || "draft"}, ${publishedAt}
      )
      RETURNING *
    `;

    return NextResponse.json({
      message: "Post created successfully",
      post: result[0],
    });
  } catch (error) {
    console.error("Error creating post:", error);
    return NextResponse.json(
      { error: "Failed to create post" },
      { status: 500 }
    );
  }
}
