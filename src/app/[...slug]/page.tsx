import { notFound } from "next/navigation";
import { Dashboard } from "@/components/dashboard";
import { getCurrentUser, requireAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AppError } from "@/lib/errors";

const sections = new Set([
  "dashboard",
  "market",
  "pairs",
  "watchlist",
  "signals",
  "analysis",
  "calendar",
  "risk",
  "backtesting",
  "strategies",
  "journal",
  "performance",
  "assistant",
  "notifications",
  "settings",
  "admin",
]);

export default async function WorkspaceRoute({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  if (
    !sections.has(slug[0]) ||
    slug.length > 2 ||
    (slug[0] === "signals" && slug.length > 1 && !/^\d+$/.test(slug[1]))
  )
    notFound();
  const user = await getCurrentUser();
  if (!user)
    redirect(`/login?next=${encodeURIComponent(`/${slug.join("/")}`)}`);
  if (slug[0] === "admin") {
    try {
      await requireAdmin();
    } catch (error) {
      if (error instanceof AppError && error.status === 403) notFound();
      throw error;
    }
  }
  return <Dashboard section={slug[0]} slug={slug[1]} />;
}
