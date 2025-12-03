import { neon } from "@neondatabase/serverless";
import { NextResponse } from "next/server";

const sql = neon(process.env.POSTGRES_URL!);

// Helper to check if string is UUID
function isUUID(str: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str);
}

// GET - Fetch a single post by slug or ID
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    // Check if slug is actually a UUID (ID)
    const isId = isUUID(slug);

    const rows = isId
      ? await sql`
          SELECT
            bp.*,
            u.username as author_name,
            c.name as category_name
          FROM blog_posts bp
          LEFT JOIN users u ON bp.author_id = u.id
          LEFT JOIN categories c ON bp.category_id = c.id
          WHERE bp.id = ${slug}::uuid
        `
      : await sql`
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

    // Increment view count for published posts (only for slug-based requests, not admin)
    if (!isId && post.status === "published") {
      await sql`
        UPDATE blog_posts
        SET views = views + 1
        WHERE id = ${post.id}
      `;
    }

    return NextResponse.json(post);
  } catch (error) {
    console.error("Error fetching post:", error);
    return NextResponse.json(
      { error: "Failed to fetch post" },
      { status: 500 }
    );
  }
}

// PUT - Update a post by ID
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug: id } = await params;
    const body = await request.json();

    const {
      title,
      content,
      excerpt,
      category_id,
      tags,
      status,
      featured_image,
    } = body;

    // Generate new slug from title
    const baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    // Check if slug exists for other posts
    const existingSlug = await sql`
      SELECT id FROM blog_posts
      WHERE slug = ${baseSlug} AND id != ${id}::uuid
    `;

    const finalSlug = existingSlug.length > 0
      ? `${baseSlug}-${Date.now()}`
      : baseSlug;

    await sql`
      UPDATE blog_posts
      SET
        title = ${title},
        slug = ${finalSlug},
        content = ${content},
        excerpt = ${excerpt || null},
        category_id = ${category_id || null}::uuid,
        tags = ${JSON.stringify(tags || [])},
        status = ${status},
        featured_image = ${featured_image || null},
        updated_at = NOW()
      WHERE id = ${id}::uuid
    `;

    return NextResponse.json({ success: true, slug: finalSlug });
  } catch (error) {
    console.error("Error updating post:", error);
    return NextResponse.json(
      { error: "Failed to update post" },
      { status: 500 }
    );
  }
}

// DELETE - Delete a post by ID
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug: id } = await params;

    await sql`DELETE FROM blog_posts WHERE id = ${id}::uuid`;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting post:", error);
    return NextResponse.json(
      { error: "Failed to delete post" },
      { status: 500 }
    );
  }
}
