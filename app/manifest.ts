import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ALSayyedah — Luxury Modest Fashion India",
    short_name: "ALSayyedah",
    description:
      "Handcrafted luxury Abayas, Burkhas, Niqabs & Hijabs crafted in Saudi Crepe & Korean Nida with Pan-India delivery and Cash on Delivery.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF7F2",
    theme_color: "#6B5B4E",
    icons: [
      {
        src: "/icon-48x48.png",
        sizes: "48x48",
        type: "image/png",
      },
      {
        src: "/icon-96x96.png",
        sizes: "96x96",
        type: "image/png",
      },
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
