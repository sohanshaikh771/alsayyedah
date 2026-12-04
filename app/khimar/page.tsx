import type { Metadata } from "next";
import CategoryLandingView from "@/components/CategoryLandingView";
import { buildCategoryMetadata } from "@/lib/seo-data";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  return buildCategoryMetadata("khimar");
}

export default function KhimarCollectionPage() {
  return <CategoryLandingView categorySlug="khimar" />;
}

