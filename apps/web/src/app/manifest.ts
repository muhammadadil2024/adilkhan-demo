import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AdilKhan Commerce",
    short_name: "AKCommerce",
    description: "A modern multi-vendor e-commerce platform.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#2543eb",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
