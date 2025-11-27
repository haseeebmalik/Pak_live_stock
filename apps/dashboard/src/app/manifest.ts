import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "VitoFarms",
    short_name: "VitoFarms",
    description:
      "VitoFarms Poultry Marketplace. A place where Poultry Farmers and Poultry Transporters can connect and trade.",
    start_url: "/",
    display: "standalone",
    background_color: "#020817",
    theme_color: "#020817",
    icons: [
      {
        src: "/favicon-vitofarms.svg",
        sizes: "192x192",
        type: "image/svg+xml",
      },
      {
        src: "/favicon-vitofarms.svg",
        sizes: "512x512",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  }
}
