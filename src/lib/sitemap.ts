type SitemapEntry = {
  path: string;
  changefreq: "weekly" | "monthly";
  priority: string;
};

const staticEntries: SitemapEntry[] = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/about", changefreq: "monthly", priority: "0.8" },
  { path: "/services", changefreq: "monthly", priority: "0.9" },
  { path: "/projects", changefreq: "monthly", priority: "0.8" },
  { path: "/fleet", changefreq: "monthly", priority: "0.8" },
  { path: "/contact", changefreq: "monthly", priority: "0.7" },
];

function escapeXml(value: string) {
  return value.replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[ch]!);
}

export function renderSitemap(requestUrl: string, projectSlugs: string[]) {
  // Same origin as the actual request; no inferred/custom production domain.
  const origin = new URL(requestUrl).origin;
  const entries: SitemapEntry[] = [
    ...staticEntries,
    ...projectSlugs.map(slug => ({ path: "/projects/" + encodeURIComponent(slug), changefreq: "monthly" as const, priority: "0.6" })),
  ];
  const urls = entries.map(entry => {
    const loc = escapeXml(new URL(entry.path, origin).href);
    return `  <url><loc>${loc}</loc><changefreq>${entry.changefreq}</changefreq><priority>${entry.priority}</priority></url>`;
  }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
}
