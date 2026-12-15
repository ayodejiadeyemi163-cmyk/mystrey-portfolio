import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin: Mystrey",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="admin-shell">{children}</div>;
}
