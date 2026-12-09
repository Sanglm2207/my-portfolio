export default async (request: Request, context: any) => {
  const userAgent = request.headers.get("user-agent") || "";
  const socialCrawler =
    /facebookexternalhit|facebot|twitterbot|linkedinbot|telegrambot|zalo|discordbot|slackbot|whatsapp|applebot|pinterest|vkshare|skypeuripreview|meta-externalagent|meta-externalfetcher/i.test(
      userAgent,
    );

  if (!socialCrawler) return context.next();

  const url = new URL(request.url);
  let backendUrl: string;

  if (url.pathname === "/") {
    backendUrl = "https://my-portfolio-4beb.onrender.com/api/seo/home";
  } else if (url.pathname === "/blog") {
    backendUrl = "https://my-portfolio-4beb.onrender.com/api/seo/blog";
  } else {
    const match = url.pathname.match(/^\/blog\/([^/]+)\/?$/);
    if (!match) return context.next();
    backendUrl = `https://my-portfolio-4beb.onrender.com/api/posts/og/${encodeURIComponent(
      decodeURIComponent(match[1]),
    )}`;
  }

  const response = await fetch(backendUrl, {
    headers: { "User-Agent": userAgent },
  });

  if (!response.ok) return context.next();

  return new Response(response.body, {
    status: response.status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=300",
      "X-Robots-Tag": "index, follow",
    },
  });
};
