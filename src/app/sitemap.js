export default function sitemap() {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "https://gy-hub.vercel.app";

  const routes = [
    "",
    "/wallpapers",
    "/products",
    "/pricing",
    "/about",
    "/contact",
    "/help",
    "/faq",
    "/privacy-policy",
    "/terms",
    "/refund-policy",
    "/cookie-policy",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/wallpapers" ? "daily" : "monthly",
    priority: route === "" ? 1 : route === "/wallpapers" || route === "/products" ? 0.8 : 0.5,
  }));
}