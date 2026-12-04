import type { Metadata } from "next";
import CategoryLandingView from "@/components/CategoryLandingView";
import { buildCategoryMetadata } from "@/lib/seo-data";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  return buildCategoryMetadata("burkha");
}

export default function BurkhaCollectionPage() {
  return <CategoryLandingView categorySlug="burkha" />;
}

