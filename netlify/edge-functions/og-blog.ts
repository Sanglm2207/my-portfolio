const BOT_AGENTS = [
  'facebookexternalhit',
  'Facebot',
  'Twitterbot',
  'LinkedInBot',
  'TelegramBot',
  'Zalo',
  'Slackbot',
  'Discordbot',
  'WhatsApp',
];

function extractFirstImageFromContent(content?: string): string | null {
  if (!content) return null;

  // Bắt thẻ <img ... src="..."> hoặc <img ... src='...'>
  const htmlImgMatch = content.match(/<img[^>]+src=["']([^"']+)["']/i);
  if (htmlImgMatch?.[1]) {
    return htmlImgMatch[1].replace(/&amp;/g, '&');
  }

  // Phòng trường hợp content có ảnh dạng Markdown ![alt](url)
  const mdImgMatch = content.match(/!\[[^\]]*\]\(([^)\s]+)/);
  if (mdImgMatch?.[1]) {
    return mdImgMatch[1].replace(/&amp;/g, '&');
  }

  return null;
}

export default async (
  request: Request,
  context: { next: () => Promise<Response> }
) => {
  const userAgent = request.headers.get('user-agent') || '';
  const isBot = BOT_AGENTS.some((bot) =>
    userAgent.toLowerCase().includes(bot.toLowerCase())
  );

  if (!isBot) return context.next();

  const url = new URL(request.url);
  const slug = url.pathname.replace(/^\/blog\//, '').replace(/\/$/, '');
  if (!slug) return context.next();

  try {
    const apiRes = await fetch(
      `https://my-portfolio-4beb.onrender.com/api/posts/${slug}`
    );
    if (!apiRes.ok) return context.next();

    const json = await apiRes.json();
    const post = json.data?.post || json.data || json;
    if (!post?.title) return context.next();

    const title = post.title.replace(/"/g, '&quot;');
    const description = (post.summary || '').replace(/"/g, '&quot;');

    // Ưu tiên: coverImage -> ảnh đầu tiên trong content -> ảnh fallback
    const contentImage = extractFirstImageFromContent(post.content);
    let image =
      post.coverImage ||
      contentImage ||
      'https://kaidev99.netlify.app/images/hero-illustration.png';

    if (image.startsWith('/')) {
      image = `https://kaidev99.netlify.app${image}`;
    }

    return new Response(
      `<!doctype html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <title>${title}</title>
    <meta property="og:type" content="article" />
    <meta property="og:url" content="https://kaidev99.netlify.app/blog/${slug}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:image" content="${image}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <meta name="twitter:image" content="${image}" />
  </head>
  <body></body>
</html>`,
      { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } }
    );
  } catch {
    return context.next();
  }
};