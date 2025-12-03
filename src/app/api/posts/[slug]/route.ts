import { neon } from "@neondatabase/serverless";
import { NextResponse } from "next/server";

const sql = neon(process.env.POSTGRES_URL!);

// GET - Fetch a single post by slug
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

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

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Post not found" },
        { status: 404 }
      );
    }

    const post = rows[0];

    // Increment view count for published posts
    if (post.status === "published") {
      await sql`
        UPDATE blog_posts
        SET views = views + 1
        WHERE id = ${post.id}
      `;
    }

    return NextResponse.json({ post });
  } catch (error) {
    console.error("Error fetching post:", error);
    return NextResponse.json(
      { error: "Failed to fetch post" },
      { status: 500 }
    );
  }
}
