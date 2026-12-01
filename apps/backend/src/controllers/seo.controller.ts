import { Request, Response } from "express";
import { PostModel } from "../models/Post.model";

export const getDynamicSitemap = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    const baseUrl = (process.env.CLIENT_URL || "https://kaidev99.com").replace(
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
