import React from 'react';
import portfolioData from '../../data/portfolio.json';

interface SEOHeadProps {
  title: string;
  description: string;
  path?: string;
  type?: 'website' | 'article';
  publishedTime?: string;
  authorName?: string;
  tags?: string[];
  image?: string;
}

export const SEOHead: React.FC<SEOHeadProps> = ({
  title,
  description,
  path = '',
  type = 'website',
  publishedTime,
  authorName,
  tags,
  image,
}) => {
  const siteUrl = (import.meta.env.VITE_SITE_URL || 'https://kaidev99.netlify.app').replace(/\/$/, '');
  const fullUrl = `${siteUrl}${path}`;
  const siteName = `${portfolioData.profile.name} - ${portfolioData.profile.role}`;
  const fullTitle = path === '' ? siteName : `${title} | ${portfolioData.profile.name}`;
  const normalizeImageUrl = (value: string): string => {
    const driveMatch = value.match(/drive\.google\.com\/file\/d\/([^/?#]+)/);
    if (driveMatch?.[1]) return `https://drive.google.com/uc?export=view&id=${driveMatch[1]}`;
    if (value.startsWith('//')) return `https:${value}`;
    if (/^https?:\/\//i.test(value)) return value;
    return `${siteUrl}${value.startsWith('/') ? value : `/${value}`}`;
  };

  const socialImage = image
    ? normalizeImageUrl(image)
    : `${siteUrl}/images/og-default.png`;

  // Schema giúp Google hiển thị Sitelinks (Home, About, Projects, Blog, Contact)
  const websiteSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        name: portfolioData.profile.name,
        jobTitle: portfolioData.profile.role,
        url: siteUrl,
        sameAs: portfolioData.profile.socials.map((s) => s.url),
      },
      {
        '@type': 'WebSite',
        name: siteName,
        url: siteUrl,
      },
      {
        '@type': 'ItemList',
        itemListElement: [
          { '@type': 'SiteNavigationElement', position: 1, name: 'Home', url: `${siteUrl}/` },
          { '@type': 'SiteNavigationElement', position: 2, name: 'About', url: `${siteUrl}/about` },
          { '@type': 'SiteNavigationElement', position: 3, name: 'Projects', url: `${siteUrl}/projects` },
          { '@type': 'SiteNavigationElement', position: 4, name: 'Blog', url: `${siteUrl}/blog` },
          { '@type': 'SiteNavigationElement', position: 5, name: 'Contact', url: `${siteUrl}/contact` },
        ],
      },
    ],
  };

  // Schema riêng cho bài viết Blog (hiển thị ngày đăng, tác giả trên Google Search)
  const articleSchema =
    type === 'article'
      ? {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: title,
          description,
          url: fullUrl,
          datePublished: publishedTime,
          author: {
            '@type': 'Person',
            name: authorName || portfolioData.profile.name,
          },
          keywords: tags?.join(', '),
        }
      : null;

  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={fullUrl} />

      {/* Open Graph / Social */}
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={fullUrl} />
      <meta property="og:image" content={socialImage} />
      <meta property="og:image:secure_url" content={socialImage} />
      <meta property="og:image:alt" content={fullTitle} />
      <meta property="og:locale" content="vi_VN" />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={socialImage} />
      <meta name="twitter:image:alt" content={fullTitle} />

      {/* Structured Data JSON-LD */}
      <script type="application/ld+json">{JSON.stringify(websiteSchema)}</script>
      {articleSchema && <script type="application/ld+json">{JSON.stringify(articleSchema)}</script>}
    </>
  );
};