import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin/",
        "/account/",
        "/checkout/",
        "/cart/",
        "/login/",
        "/wishlist/",
        "/order-success/",
      ],
    },
    sitemap: "https://alsayyedah.us.ci/sitemap.xml",
    host: "https://alsayyedah.us.ci",
  };
}
