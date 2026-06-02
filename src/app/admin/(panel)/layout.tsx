import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { AdminNav } from "@/components/admin/AdminNav";

export default async function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  // Real Supabase but not logged in → bounce to login.
  if (!session.demo && !session.authed) redirect("/admin/login");

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
      <AdminNav demo={session.demo} email={session.email} />
      <div className="min-w-0 flex-1">
        {session.demo && (
          <div className="mb-5 rounded-xl border border-amber/30 bg-amber/10 px-4 py-3 text-sm text-ink/80">
            <span className="font-semibold text-amber">Demo mode.</span> You&apos;re
            viewing sample data. Connect Supabase (see README) and log in to
            manage your real store — changes here won&apos;t be saved.
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
