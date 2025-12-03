import { initializeDatabase } from "@/lib/db";
import { neon } from "@neondatabase/serverless";
import { hash } from "bcryptjs";
import { NextResponse } from "next/server";

const sql = neon(process.env.POSTGRES_URL!);

export async function POST(request: Request) {
  try {
    // Check for setup secret to prevent unauthorized access
    const { secret } = await request.json();

    if (secret !== process.env.NEXTAUTH_SECRET) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Initialize database tables
    await initializeDatabase();

    // Check if admin user already exists
    const existingAdmin = await sql`
      SELECT id FROM users WHERE role = 'admin' LIMIT 1
    `;

    if (existingAdmin.length > 0) {
      return NextResponse.json({
        message: "Setup already completed. Admin user exists.",
        success: true,
      });
    }

    // Create admin user from environment variables
    const adminUsername = process.env.ADMIN_USERNAME || "admin";
    const adminPassword = process.env.ADMIN_PASSWORD;
    const adminEmail = process.env.ADMIN_EMAIL || "admin@example.com";

    if (!adminPassword) {
      return NextResponse.json(
        { error: "ADMIN_PASSWORD environment variable is required" },
        { status: 400 }
      );
    }

    const passwordHash = await hash(adminPassword, 12);

    await sql`
      INSERT INTO users (username, password_hash, email, role)
      VALUES (${adminUsername}, ${passwordHash}, ${adminEmail}, 'admin')
    `;

    // Create default categories
    const defaultCategories = [
      { name: "Design", slug: "design", description: "Graphic design and visual projects" },
      { name: "Development", slug: "development", description: "Web and software development projects" },
      { name: "Photography", slug: "photography", description: "Photography and visual storytelling" },
      { name: "Videography", slug: "videography", description: "Video production and editing" },
      { name: "Music", slug: "music", description: "Music composition and production" },
    ];

    for (const category of defaultCategories) {
      await sql`
        INSERT INTO categories (name, slug, description)
        VALUES (${category.name}, ${category.slug}, ${category.description})
        ON CONFLICT (slug) DO NOTHING
      `;
    }

    return NextResponse.json({
      message: "Setup completed successfully",
      success: true,
      admin: {
        username: adminUsername,
        email: adminEmail,
      },
    });
  } catch (error) {
    console.error("Setup error:", error);
    return NextResponse.json(
      { error: "Setup failed", details: String(error) },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: "POST to this endpoint with { secret: NEXTAUTH_SECRET } to initialize the database",
  });
}
