"use server";

import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "devsbymystrey@gmail.com";

export async function requireAdmin() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/login?setup=1");
  const { data } = await supabase.auth.getUser();
  if (!data.user || data.user.email !== ADMIN_EMAIL) redirect("/admin/login");
  return data.user;
}

function client() {
  const admin = createSupabaseAdminClient();
  if (!admin) throw new Error("Supabase is not configured.");
  return admin;
}

const bookSchema = z.object({
  name: z.string().trim().min(1).max(80),
  category: z.enum(["Website", "Platform", "App"]),
  status: z.enum(["Live", "Live preview", "In build", "Concept"]),
  colour: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  description: z.string().trim().min(1).max(140),
  tags: z.string().optional().default(""),
  url: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine((value) => value === "" || value.startsWith("https://"), { message: "URL must start with https://" }),
});

export async function markMessage(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const read = String(formData.get("read") ?? "true") === "true";
  if (!id) return;
  await client().from("messages").update({ is_read: read }).eq("id", id);
  revalidateTag("messages");
}

export async function deleteMessage(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await client().from("messages").delete().eq("id", id);
  revalidateTag("messages");
}

export async function updateBook(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const parsed = bookSchema.safeParse({
    name: formData.get("name"),
    category: formData.get("category"),
    status: formData.get("status"),
    colour: formData.get("colour"),
    description: formData.get("description"),
    tags: formData.get("tags"),
    url: formData.get("url"),
  });
  if (!parsed.success) return;

  const published = String(formData.get("published") ?? "false") === "true";
  const tags = (parsed.data.tags || "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 6);

  const supabase = client();
  let screenshotUrl: string | null = null;

  const file = formData.get("screenshot");
  if (file instanceof File && file.size > 0) {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type) || file.size > 2 * 1024 * 1024) {
      return;
    }
    const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const path = `${id}-${Date.now()}.${extension}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    const { error } = await supabase.storage.from("screenshots").upload(path, buffer, {
      contentType: file.type,
      upsert: true,
    });
    if (!error) {
      const { data } = supabase.storage.from("screenshots").getPublicUrl(path);
      screenshotUrl = data.publicUrl;
    }
  }

  await supabase
    .from("projects")
    .update({
      name: parsed.data.name,
      category: parsed.data.category,
      status: parsed.data.status,
      colour: parsed.data.colour,
      description: parsed.data.description,
      tags,
      url: parsed.data.url || null,
      published,
      updated_at: new Date().toISOString(),
      ...(screenshotUrl ? { screenshot_url: screenshotUrl } : {}),
    })
    .eq("id", id);

  revalidateTag("projects");
  redirect("/admin/books?saved=1");
}

export async function moveBook(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const direction = String(formData.get("direction") ?? "up");
  if (!id) return;
  const supabase = client();
  const { data } = await supabase.from("projects").select("id,sort_order").order("sort_order", { ascending: true });
  if (!data) return;
  const index = data.findIndex((row) => row.id === id);
  if (index < 0) return;
  const swapWith = direction === "up" ? index - 1 : index + 1;
  if (swapWith < 0 || swapWith >= data.length) return;
  const a = data[index];
  const b = data[swapWith];
  await supabase.from("projects").update({ sort_order: b.sort_order }).eq("id", a.id);
  await supabase.from("projects").update({ sort_order: a.sort_order }).eq("id", b.id);
  revalidateTag("projects");
  redirect("/admin/books");
}

export async function addBook() {
  await requireAdmin();
  const supabase = client();
  const { data } = await supabase.from("projects").select("sort_order").order("sort_order", { ascending: false }).limit(1);
  const next = (data?.[0]?.sort_order ?? 0) + 1;
  const slug = `new-book-${Date.now().toString(36)}`;
  await supabase.from("projects").insert({
    slug,
    name: "New book",
    category: "Website",
    status: "Concept",
    colour: "#7CCBFF",
    description: "Add a one line description.",
    tags: [],
    url: null,
    screenshot_url: null,
    sort_order: next,
    published: false,
  });
  revalidateTag("projects");
  redirect("/admin/books");
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  await supabase?.auth.signOut();
  redirect("/admin/login");
}
