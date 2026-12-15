import { createHash } from "node:crypto";
import { Resend } from "resend";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LIMIT_BYTES = 8 * 1024;
const TOO_FAST_MS = 3000;
const TOO_OLD_MS = 2 * 60 * 60 * 1000;
const MAX_PER_HOUR = 3;

const schema = z.object({
  name: z.string().trim().min(1, "Add your name.").max(60, "Keep the name under 60 characters."),
  contact: z
    .string()
    .trim()
    .min(3, "Add an email or a phone number.")
    .max(80, "Keep the contact under 80 characters."),
  message: z
    .string()
    .trim()
    .min(5, "Add a little more detail.")
    .max(1000, "Keep the message under 1000 characters."),
  consent: z.boolean().refine((value) => value === true, { message: "Tick the consent box so I can reply." }),
  company: z.string().optional().default(""),
  elapsed: z.number().int().nonnegative().optional(),
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function stripControl(value: string) {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
}

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const allowed = new Set<string>();
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) allowed.add(new URL(configured).origin);
  try {
    allowed.add(new URL(request.url).origin);
  } catch {
    // ignore
  }
  const host = request.headers.get("host");
  if (host) allowed.add(`${new URL(request.url).protocol}//${host}`);
  return allowed.has(origin);
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return json({ ok: false, message: "That request came from another site." }, 403);
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    return json({ ok: false, message: "Send the form as JSON." }, 415);
  }

  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > LIMIT_BYTES) {
    return json({ ok: false, message: "That message is too large." }, 413);
  }

  const raw = await request.text();
  if (raw.length > LIMIT_BYTES) {
    return json({ ok: false, message: "That message is too large." }, 413);
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ ok: false, message: "The form could not be read." }, 400);
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (typeof field === "string" && !errors[field]) errors[field] = issue.message;
    }
    return json({ ok: false, message: "Check the fields and try again.", errors }, 422);
  }

  const data = parsed.data;

  // Honeypot and timing. A bot gets the same answer as a person.
  const elapsed = data.elapsed ?? TOO_FAST_MS;
  if (data.company.trim().length > 0 || elapsed < TOO_FAST_MS || elapsed > TOO_OLD_MS) {
    return json({ ok: true });
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return json(
      { ok: false, message: "The form is not connected yet. Please send a WhatsApp message." },
      503,
    );
  }

  const forwarded = request.headers.get("x-forwarded-for") ?? "";
  const ip = forwarded.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  const salt = process.env.IP_HASH_SALT || "mystrey";
  const ipHash = createHash("sha256").update(`${ip}${salt}`).digest("hex");

  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count, error: countError } = await admin
    .from("messages")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", since);

  if (countError) {
    return json({ ok: false, message: "That did not go through. Please try again." }, 500);
  }
  if ((count ?? 0) >= MAX_PER_HOUR) {
    return json(
      { ok: false, message: "You have sent a few messages already. Please send a WhatsApp message instead." },
      429,
    );
  }

  const name = stripControl(data.name);
  const contact = stripControl(data.contact);
  const message = stripControl(data.message);

  const { data: inserted, error: insertError } = await admin
    .from("messages")
    .insert({ name, contact, message, consent: true, ip_hash: ipHash, email_sent: false })
    .select("id")
    .single();

  if (insertError || !inserted) {
    return json({ ok: false, message: "That did not go through. Please try again." }, 500);
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  let emailSent = false;

  if (apiKey && to) {
    try {
      const resend = new Resend(apiKey);
      const result = await resend.emails.send({
        from: "Mystrey portfolio <onboarding@resend.dev>",
        to,
        subject: `New message from ${name}`.slice(0, 150),
        text: `Name: ${name}\nContact: ${contact}\n\n${message}`,
      });
      emailSent = !result.error;
    } catch {
      emailSent = false;
    }
  }

  if (emailSent) {
    await admin.from("messages").update({ email_sent: true }).eq("id", inserted.id);
  }

  return json({ ok: true });
}
