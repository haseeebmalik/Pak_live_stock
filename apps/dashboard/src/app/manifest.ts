import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Acme App",
    short_name: "Acme",
    description: "NextJS Boilerplate",
    start_url: "/",
    display: "standalone",
    background_color: "#020817",
    theme_color: "#020817",
    icons: [
      {
        src: "/logo.svg",
        sizes: "64x64 32x32 24x24 16x16",
      },
    ],
  }
}
