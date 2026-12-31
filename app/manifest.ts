import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Wonder Tales Studio", short_name: "Wonder Tales", start_url: "/", display: "standalone",
    background_color: "#f8f3e8", theme_color: "#241a3f",
    description: "Make personalised illustrated storybooks for children.",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
