import Link from "next/link";
import CopyButton from "@/components/admin/CopyButton";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { deleteMessage, markMessage, requireAdmin, signOut } from "./actions";

export const dynamic = "force-dynamic";

type Message = {
  id: string;
  created_at: string;
  name: string;
  contact: string;
  message: string;
  is_read: boolean;
  email_sent: boolean;
};

function replyHref(contact: string) {
  const digits = contact.replace(/[^\d+]/g, "");
  if (digits.replace(/\D/g, "").length >= 10 && !contact.includes("@")) {
    return `https://wa.me/${digits.replace(/^\+/, "")}`;
  }
  return `mailto:${contact}`;
}

export default async function AdminMessagesPage() {
  await requireAdmin();
  const admin = createSupabaseAdminClient();
  const { data } = admin
    ? await admin.from("messages").select("id,created_at,name,contact,message,is_read,email_sent").order("created_at", { ascending: false }).limit(100)
    : { data: null };

  const messages = (data ?? []) as Message[];

  return (
    <>
      <div className="admin-bar">
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <strong style={{ letterSpacing: ".12em", fontSize: 13 }}>MYSTREY ADMIN</strong>
          <Link href="/admin/books" className="admin-btn">
            Books
          </Link>
        </div>
        <form action={signOut}>
          <button type="submit" className="admin-btn">
            Sign out
          </button>
        </form>
      </div>
      <main className="admin-main">
        <h1 style={{ fontSize: 26, letterSpacing: "-.02em", margin: "8px 0 18px" }}>Messages</h1>

        {!admin ? (
          <p className="admin-card">Supabase is not configured. Add the environment variables to read messages.</p>
        ) : messages.length === 0 ? (
          <p className="admin-card">No messages yet. New messages arrive when someone uses the contact form.</p>
        ) : (
          messages.map((message) => (
            <article className="admin-card" key={message.id}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {!message.is_read ? (
                    <span
                      aria-label="Unread"
                      style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--blue)", display: "block" }}
                    />
                  ) : null}
                  <strong>{message.name}</strong>
                  <span style={{ color: "var(--muted)", fontSize: 13 }}>{message.contact}</span>
                </div>
                <span style={{ color: "var(--muted)", fontSize: 12 }}>
                  {new Date(message.created_at).toLocaleString("en-GB")}
                  {message.email_sent ? "" : " . email not sent"}
                </span>
              </div>
              <p style={{ margin: "10px 0 12px", whiteSpace: "pre-wrap" }}>{message.message}</p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <form action={markMessage}>
                  <input type="hidden" name="id" value={message.id} />
                  <input type="hidden" name="read" value={message.is_read ? "false" : "true"} />
                  <button type="submit" className="admin-btn">
                    {message.is_read ? "Mark unread" : "Mark read"}
                  </button>
                </form>
                <form action={deleteMessage}>
                  <input type="hidden" name="id" value={message.id} />
                  <button type="submit" className="admin-btn">
                    Delete
                  </button>
                </form>
                <CopyButton value={message.contact} />
                <a className="admin-btn" href={replyHref(message.contact)} target="_blank" rel="noopener noreferrer">
                  Reply
                </a>
              </div>
            </article>
          ))
        )}
      </main>
    </>
  );
}
