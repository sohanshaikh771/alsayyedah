import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ALSayyedah — Your Modest Identity",
    short_name: "ALSayyedah",
    description:
      "Handcrafted luxury Abayas, Burkhas, Niqabs & Hijabs crafted in Saudi Crepe & Korean Nida with Pan-India delivery.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF7F2",
    theme_color: "#6B5B4E",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon.svg",
        sizes: "180x180",
        type: "image/svg+xml",
      },
    ],
  };
}

