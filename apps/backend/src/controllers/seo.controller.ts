import { Request, Response } from "express";
import { PostModel } from "../models/Post.model";

export const getDynamicSitemap = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    const baseUrl = (process.env.CLIENT_URL || "https://kaidev99.netlify.app").replace(
      /\/$/,
      "",
    );
    const posts = await PostModel.find()
      .select("slug updatedAt createdAt")
      .sort({ createdAt: -1 })
      .lean();

    const staticPages = [
      { url: "/", priority: "1.0", changefreq: "weekly" },
      { url: "/about", priority: "0.8", changefreq: "monthly" },
      { url: "/projects", priority: "0.9", changefreq: "weekly" },
      { url: "/blog", priority: "0.9", changefreq: "daily" },
      { url: "/contact", priority: "0.7", changefreq: "monthly" },
    ];

    const staticUrlsXml = staticPages
      .map(
        (page) => `
  <url>
    <loc>${baseUrl}${page.url}</loc>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`,
      )
      .join("");

    const postUrlsXml = posts
      .map((post) => {
        const lastMod = new Date(
          post.updatedAt || post.createdAt,
        ).toISOString();
        return `
  <url>
    <loc>${baseUrl}/blog/${post.slug}</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
      })
      .join("");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticUrlsXml}
${postUrlsXml}
</urlset>`;

    res.header("Content-Type", "application/xml");
    res.status(200).send(xml);
  } catch (error) {
    res.status(500).send("Error generating sitemap");
  }
};

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const sendSocialMeta = (
  res: Response,
  options: {
    title: string;
    description: string;
    url: string;
    image: string;
    type: "website" | "article";
  },
): void => {
  const title = escapeHtml(options.title);
  const description = escapeHtml(options.description);
  const url = escapeHtml(options.url);
  const image = escapeHtml(options.image);

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=300");
  res.status(200).send(`<!doctype html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
    <meta name="description" content="${description}" />
    <link rel="canonical" href="${url}" />
    <meta property="og:locale" content="vi_VN" />
    <meta property="og:site_name" content="Kai Dev" />
    <meta property="og:type" content="${options.type}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:secure_url" content="${image}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${title}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <meta name="twitter:image" content="${image}" />
    <meta name="twitter:image:alt" content="${title}" />
  </head>
  <body></body>
</html>`);
};

export const getHomeOgMeta = (_req: Request, res: Response): void => {
  const baseUrl = (process.env.CLIENT_URL || "https://kaidev99.netlify.app").replace(/\/$/, "");
  sendSocialMeta(res, {
    title: "Kai Dev - Software Developer",
    description: "I architect, scale, and ship resilient production systems from zero to millions of users.",
    url: `${baseUrl}/`,
    image: `${baseUrl}/images/og-default.png`,
    type: "website",
  });
};

export const getBlogOgMeta = (_req: Request, res: Response): void => {
  const baseUrl = (process.env.CLIENT_URL || "https://kaidev99.netlify.app").replace(/\/$/, "");
  sendSocialMeta(res, {
    title: "Blog | Kai Dev",
    description: "Engineering notes on backend architecture, distributed systems, databases, and fullstack development.",
    url: `${baseUrl}/blog`,
    image: `${baseUrl}/images/og-default.png`,
    type: "website",
  });
};
