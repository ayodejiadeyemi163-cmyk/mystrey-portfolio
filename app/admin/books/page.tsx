import Link from "next/link";
import BooksClient from "@/components/admin/BooksClient";
import { projectsSeed } from "@/lib/projects-seed";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireAdmin, signOut } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminBooksPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const admin = createSupabaseAdminClient();
  const { data } = admin
    ? await admin
        .from("projects")
        .select("id,slug,name,category,status,colour,description,tags,url,screenshot_url,sort_order,published")
        .order("sort_order", { ascending: true })
    : { data: null };

  const books = (data ?? projectsSeed).map((row) => ({
    ...row,
    tags: row.tags ?? [],
    url: row.url ?? null,
    screenshot_url: row.screenshot_url ?? null,
  }));

  return (
    <>
      <div className="admin-bar">
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <strong style={{ letterSpacing: ".12em", fontSize: 13 }}>MYSTREY ADMIN</strong>
          <Link href="/admin" className="admin-btn">
            Messages
          </Link>
        </div>
        <form action={signOut}>
          <button type="submit" className="admin-btn">
            Sign out
          </button>
        </form>
      </div>
      <main className="admin-main">
        <h1 style={{ fontSize: 26, letterSpacing: "-.02em", margin: "8px 0 18px" }}>Books</h1>
        {!admin ? (
          <p className="admin-card">Showing the seed list. Add Supabase keys to edit the real shelf.</p>
        ) : null}
        <BooksClient books={books} saved={params.saved === "1"} />
      </main>
    </>
  );
}
