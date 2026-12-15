import { createClient } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";
import { projectsSeed, sortProjects, type Project } from "./projects-seed";

export type { Project } from "./projects-seed";
export { projectsSeed } from "./projects-seed";

function clean(row: Record<string, unknown>): Project {
  return {
    id: typeof row.id === "string" ? row.id : undefined,
    slug: String(row.slug ?? ""),
    name: String(row.name ?? ""),
    category: (row.category as Project["category"]) ?? "Website",
    status: (row.status as Project["status"]) ?? "Concept",
    colour: String(row.colour ?? "#7CCBFF"),
    description: String(row.description ?? ""),
    tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
    url: (row.url as string | null) ?? null,
    screenshot_url: (row.screenshot_url as string | null) ?? null,
    sort_order: Number(row.sort_order ?? 0),
    published: row.published !== false,
  };
}

async function loadPublished(): Promise<Project[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return sortProjects(projectsSeed.filter((project) => project.published));

  try {
    const supabase = createClient(url, key, {
      auth: { persistSession: false },
      global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(4000) }) },
    });
    const { data, error } = await supabase
      .from("projects")
      .select("slug,name,category,status,colour,description,tags,url,screenshot_url,sort_order,published")
      .eq("published", true);
    if (error || !data || data.length === 0) return sortProjects(projectsSeed);
    return sortProjects(data.map(clean));
  } catch {
    return sortProjects(projectsSeed);
  }
}

const cachedPublished = unstable_cache(loadPublished, ["published-projects"], {
  tags: ["projects"],
  revalidate: 60,
});

export async function getPublishedProjects(): Promise<Project[]> {
  try {
    return await cachedPublished();
  } catch {
    return sortProjects(projectsSeed);
  }
}
