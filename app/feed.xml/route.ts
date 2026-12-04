import { getAllProducts } from "@/lib/products-firestore";
import { getStoreSettings, defaultSettings } from "@/lib/settings-firestore";
import { SITE_URL, normalizeCategorySlug } from "@/lib/seo-data";

export const dynamic = "force-dynamic";

function escapeXml(raw: string): string {
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function getGoogleCategory(categorySlug: string): string {
  const normalized = normalizeCategorySlug(categorySlug);
  if (normalized === "hijab") {
    return "Apparel & Accessories > Clothing Accessories > Scarves & Shawls";
  }
  return "Apparel & Accessories > Clothing > Traditional & Ceremonial Clothing";
}

export async function GET() {
  const [products, settings] = await Promise.all([
    getAllProducts().catch(() => []),
    getStoreSettings().catch(() => defaultSettings),
  ]);

  const brandName = settings.storeName || "ALSayyedah";
  const shippingCharge =
    typeof settings.shippingCharge === "number" ? settings.shippingCharge : 99;
  const freeAbove =
    typeof settings.freeShippingAbove === "number"
      ? settings.freeShippingAbove
      : 1999;

  const itemsXml = products
    .filter((p) => Boolean(p.slug && p.name && p.price > 0))
    .map((p) => {
      const normalizedCat = normalizeCategorySlug(p.category || "abaya");
      const productUrl = `${SITE_URL}/product/${encodeURIComponent(p.slug)}`;
      const primaryImage = p.images?.[0] || `${SITE_URL}/og-image.jpg`;
      const extraImages = (p.images || []).slice(1, 5);
      const hasDiscount = typeof p.mrp === "number" && p.mrp > p.price;
      const regularPrice = hasDiscount ? Number(p.mrp) : p.price;
      const shippingFee = p.price >= freeAbove ? 0 : shippingCharge;
      const availability = p.stock > 0 ? "in_stock" : "out_of_stock";
      const description =
        p.description?.trim() ||
        `${p.name} crafted in ${p.fabric || "breathable modest fabric"} by ${brandName}. Pan-India shipping & Cash on Delivery available.`;

      return `    <item>
      <g:id>${escapeXml(p.id)}</g:id>
      <g:title>${escapeXml(`${p.name} — ${brandName}`)}</g:title>
      <g:description>${escapeXml(description)}</g:description>
      <g:link>${escapeXml(productUrl)}</g:link>
      <g:image_link>${escapeXml(primaryImage)}</g:image_link>
${extraImages
  .map(
    (img) =>
      `      <g:additional_image_link>${escapeXml(img)}</g:additional_image_link>`
  )
  .join("\n")}
      <g:availability>${availability}</g:availability>
      <g:price>${regularPrice.toFixed(2)} INR</g:price>
${hasDiscount ? `      <g:sale_price>${p.price.toFixed(2)} INR</g:sale_price>\n` : ""}      <g:brand>${escapeXml(brandName)}</g:brand>
      <g:condition>new</g:condition>
      <g:identifier_exists>no</g:identifier_exists>
      <g:google_product_category>${escapeXml(
        getGoogleCategory(normalizedCat)
      )}</g:google_product_category>
      <g:product_type>${escapeXml(
        `Modest Wear > ${normalizedCat.charAt(0).toUpperCase() + normalizedCat.slice(1)}`
      )}</g:product_type>
${p.fabric ? `      <g:material>${escapeXml(p.fabric)}</g:material>\n` : ""}      <g:shipping>
        <g:country>IN</g:country>
        <g:price>${shippingFee.toFixed(2)} INR</g:price>
      </g:shipping>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>${escapeXml(`${brandName} — Modest Fashion Catalog India`)}</title>
    <link>${SITE_URL}</link>
    <description>${escapeXml(
      "Handcrafted Abayas, Burkhas, Hijabs, Niqabs & Khimars in Korean Nida and Saudi Crepe with Pan-India Cash on Delivery."
    )}</description>
${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600",
    },
  });
}

