import { Request, Response } from 'express';
import { z } from 'zod';
import { IApiResponse, IBlogRecommendationPost, IBlogRecommendations, ICreatePostRequest } from '@portfolio/shared';
import { PostModel } from '../models/Post.model';
import { CommentModel } from '../models/Comment.model';
import { calculateReadingTime, sanitizeTiptapContent } from '../utils/html.util';
import { maskPhoneNumber } from '../utils/phone.util';

const COOKIE_NAME = 'portfolio_commenter';
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

const normalizeImageUrl = (value: string, baseUrl: string): string => {
  const trimmed = value.trim();
  if (!trimmed) return '';

  const driveFileMatch = trimmed.match(/drive\.google\.com\/file\/d\/([^/?#]+)/);
  if (driveFileMatch?.[1]) {
    return `https://drive.google.com/uc?export=view&id=${driveFileMatch[1]}`;
  }

  if (trimmed.startsWith('//')) return `https:${trimmed}`;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/')) return `${baseUrl}${trimmed}`;
  return `${baseUrl}/${trimmed.replace(/^\/+/, '')}`;
};

const createCommentSchema = z.object({
  authorName: z.string().min(2, 'Name must be at least 2 characters').max(80).optional(),
  authorPhone: z
    .string()
    .regex(/^(0|\+84)[0-9]{9,10}$/, 'Invalid phone number format')
    .optional(),
  content: z.string().min(1, 'Comment cannot be empty').max(2000),
  parentId: z.string().nullable().optional(),
});

const voteSchema = z.object({
  upDelta: z.number().int().min(-1).max(1),
  downDelta: z.number().int().min(-1).max(1),
});

const serializeComment = (c: {
  _id: unknown;
  postId: unknown;
  parentId?: unknown;
  authorName: string;
  authorPhone: string;
  content: string;
  upvotes?: number;
  downvotes?: number;
  createdAt: Date;
}) => ({
  _id: String(c._id),
  postId: String(c.postId),
  parentId: c.parentId ? String(c.parentId) : null,
  authorName: c.authorName,
  maskedPhone: maskPhoneNumber(c.authorPhone),
  content: c.content,
  upvotes: c.upvotes ?? 0,
  downvotes: c.downvotes ?? 0,
  createdAt: c.createdAt,
});

export const getAllPosts = async (_req: Request, res: Response<IApiResponse<unknown>>): Promise<void> => {
  try {
    const posts = await PostModel.find({ $or: [{ status: 'published' }, { status: { $exists: false } }] }).select('-content').sort({ createdAt: -1 }).lean();
    res.status(200).json({
      success: true,
      message: 'Fetched posts successfully',
      data: posts,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error while fetching posts' });
  }
};

export const createPost = async (
  req: Request<unknown, unknown, ICreatePostRequest>,
  res: Response<IApiResponse<unknown>>
): Promise<void> => {
  try {
    const { title, slug, summary, content, thumbnail, author, tags } = req.body;

    if (!title?.trim() || !slug?.trim() || !summary?.trim() || !content?.trim()) {
      res.status(400).json({
        success: false,
        message: 'Please provide title, slug, summary, and content.',
      });
      return;
    }

    const cleanHtml = sanitizeTiptapContent(content);
    const readingTime = calculateReadingTime(cleanHtml);

    const newPost = await PostModel.create({
      title: title.trim(),
      slug: slug.trim().toLowerCase(),
      summary: summary.trim(),
      content: cleanHtml,
      thumbnail: normalizeImageUrl(thumbnail || '', ''),
      author: author?.trim() || 'Kai Dev',
      tags: tags ?? [],
      readingTime,
    });

    res.status(201).json({
      success: true,
      message: 'Post created successfully',
      data: newPost,
    });
  } catch (error) {
    console.error('Create Post Error:', error);
    res.status(400).json({
      success: false,
      message: 'Unable to create post (duplicate slug or invalid data)',
    });
  }
};

export const getPostBySlug = async (req: Request, res: Response): Promise<void> => {
  try {
    const post = await PostModel.findOneAndUpdate(
      { slug: req.params.slug, $or: [{ status: 'published' }, { status: { $exists: false } }] },
      { $inc: { views: 1 } },
      { new: true }
    ).lean();

    if (!post) {
      res.status(404).json({ success: false, message: 'Post not found' });
      return;
    }

    const rawComments = await CommentModel.find({ postId: post._id })
      .sort({ createdAt: 1 })
      .lean();

    res.json({
      success: true,
      data: {
        post,
        comments: rawComments.map(serializeComment),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
};

const normalizeTitleTokens = (value: string): Set<string> => {
  const stopWords = new Set(['the', 'and', 'for', 'with', 'from', 'cua', 'cac', 'nhung', 'mot', 'la', 'va', 'cho', 'trong', 'de', 'khi']);
  return new Set(
    value
      .toLowerCase()
      .replace(/đ/g, 'd')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .split(/[^a-z0-9]+/)
      .filter((token) => token.length > 2 && !stopWords.has(token)),
  );
};

const getRelatedScore = (source: IBlogRecommendationPost, candidate: IBlogRecommendationPost): number => {
  const sourceTags = new Set((source.tags ?? []).map((tag) => tag.trim().toLowerCase()).filter(Boolean));
  const candidateTags = new Set((candidate.tags ?? []).map((tag) => tag.trim().toLowerCase()).filter(Boolean));
  const sharedTags = [...sourceTags].filter((tag) => candidateTags.has(tag)).length;

  const sourceTokens = normalizeTitleTokens(source.title);
  const candidateTokens = normalizeTitleTokens(candidate.title);
  const sharedTokens = [...sourceTokens].filter((token) => candidateTokens.has(token)).length;
  const tokenSimilarity = sourceTokens.size && candidateTokens.size
    ? sharedTokens / (sourceTokens.size + candidateTokens.size - sharedTokens)
    : 0;

  return sharedTags * 5 + tokenSimilarity * 4;
};

const getPopularityScore = (post: IBlogRecommendationPost): number =>
  Math.max(0, post.views ?? 0) + Math.max(0, post.upvotes ?? 0) * 10;

export const getPostRecommendations = async (req: Request, res: Response): Promise<void> => {
  try {
    const source = await PostModel.findOne({ slug: req.params.slug, $or: [{ status: 'published' }, { status: { $exists: false } }] }).select('-content').lean();
    if (!source) {
      res.status(404).json({ success: false, message: 'Post not found' });
      return;
    }

    const candidates = await PostModel.find({ _id: { $ne: source._id }, $or: [{ status: 'published' }, { status: { $exists: false } }] }).select('-content').lean() as unknown as IBlogRecommendationPost[];
    const sourcePost = source as unknown as IBlogRecommendationPost;
    const related = candidates
      .map((post) => ({ post, score: getRelatedScore(sourcePost, post) }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score || getPopularityScore(b.post) - getPopularityScore(a.post))
      .slice(0, 4)
      .map(({ post }) => post);
    const popular = [...candidates]
      .sort((a, b) => getPopularityScore(b) - getPopularityScore(a) || (b.views ?? 0) - (a.views ?? 0))
      .slice(0, 5);

    const data: IBlogRecommendations = { related, popular };
    res.json({ success: true, message: 'Fetched post recommendations successfully', data });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
};

export const addComment = async (req: Request, res: Response): Promise<void> => {
  try {
    const parsed = createCommentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: parsed.error.issues[0].message });
      return;
    }

    let cookieData: { authorName?: string; authorPhone?: string } = {};
    if (req.cookies?.[COOKIE_NAME]) {
      try {
        cookieData = JSON.parse(req.cookies[COOKIE_NAME]);
      } catch {
        cookieData = {};
      }
    }

    const finalName = parsed.data.authorName?.trim() || cookieData.authorName;
    const finalPhone = parsed.data.authorPhone?.trim() || cookieData.authorPhone;

    if (!finalName || !finalPhone) {
      res.status(400).json({
        success: false,
        message: 'Please provide your display name and phone number.',
      });
      return;
    }

    const post = await PostModel.findById(req.params.postId);
    if (!post) {
      res.status(404).json({ success: false, message: 'Post not found' });
      return;
    }

    const comment = await CommentModel.create({
      postId: post._id,
      parentId: parsed.data.parentId || null,
      authorName: finalName,
      authorPhone: finalPhone,
      content: parsed.data.content.trim(),
    });

    res.cookie(
      COOKIE_NAME,
      JSON.stringify({ authorName: finalName, authorPhone: finalPhone }),
      {
        maxAge: ONE_DAY_MS,
        httpOnly: false,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
      }
    );

    res.status(201).json({ success: true, data: serializeComment(comment) });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
};

export const votePost = async (req: Request, res: Response): Promise<void> => {
  try {
    const parsed = voteSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: 'Invalid vote delta' });
      return;
    }

    const post = await PostModel.findByIdAndUpdate(
      req.params.postId,
      { $inc: { upvotes: parsed.data.upDelta, downvotes: parsed.data.downDelta } },
      { new: true }
    ).lean();

    if (!post) {
      res.status(404).json({ success: false, message: 'Post not found' });
      return;
    }

    res.json({
      success: true,
      data: {
        _id: String(post._id),
        upvotes: Math.max(0, post.upvotes ?? 0),
        downvotes: Math.max(0, post.downvotes ?? 0),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
};

export const voteComment = async (req: Request, res: Response): Promise<void> => {
  try {
    const parsed = voteSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, message: 'Invalid vote delta' });
      return;
    }

    const comment = await CommentModel.findByIdAndUpdate(
      req.params.commentId,
      { $inc: { upvotes: parsed.data.upDelta, downvotes: parsed.data.downDelta } },
      { new: true }
    ).lean();

    if (!comment) {
      res.status(404).json({ success: false, message: 'Comment not found' });
      return;
    }

    res.json({
      success: true,
      data: {
        _id: String(comment._id),
        upvotes: Math.max(0, comment.upvotes ?? 0),
        downvotes: Math.max(0, comment.downvotes ?? 0),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
};

export const deletePostBySlug = async (req: Request, res: Response): Promise<void> => {
  try {
    const { slug } = req.params;

    const deletedPost = await PostModel.findOneAndDelete({ slug });

    if (!deletedPost) {
      res.status(404).json({
        success: false,
        message: `Post with slug "${slug}" not found`,
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Post deleted successfully',
      data: deletedPost,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete post',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

export const adminListPosts = async (_req: Request, res: Response): Promise<void> => {
  await PostModel.updateMany({ status: { $exists: false } }, { $set: { status: 'published' } });
  const posts = await PostModel.find().sort({ updatedAt: -1 }).lean();
  res.json({ success: true, data: posts });
};

export const adminListCommenters = async (_req: Request, res: Response): Promise<void> => {
  const commenters = await CommentModel.aggregate([
    { $sort: { createdAt: 1 } },
    {
      $group: {
        _id: '$authorPhone',
        authorName: { $last: '$authorName' },
        authorPhone: { $last: '$authorPhone' },
        commentCount: { $sum: 1 },
        firstCommentAt: { $first: '$createdAt' },
        lastCommentAt: { $last: '$createdAt' },
      },
    },
    { $sort: { lastCommentAt: -1 } },
  ]);
  res.json({ success: true, data: commenters });
};

export const adminGetPost = async (req: Request, res: Response): Promise<void> => {
  const post = await PostModel.findById(req.params.id).lean();
  if (!post) { res.status(404).json({ success: false, message: 'Post not found' }); return; }
  res.json({ success: true, data: post });
};

export const adminUpdatePost = async (req: Request, res: Response): Promise<void> => {
  const { title, slug, summary, content, thumbnail, author, tags } = req.body;
  if (!title?.trim() || !slug?.trim() || !summary?.trim() || !content?.trim()) {
    res.status(400).json({ success: false, message: 'Please provide title, slug, summary, and content.' }); return;
  }
  try {
    const post = await PostModel.findByIdAndUpdate(req.params.id, {
      title: title.trim(), slug: slug.trim().toLowerCase(), summary: summary.trim(),
      content: sanitizeTiptapContent(content), thumbnail: normalizeImageUrl(thumbnail || '', ''), author: author?.trim() || 'Kai Dev', tags: tags ?? [],
      readingTime: calculateReadingTime(sanitizeTiptapContent(content)),
    }, { new: true, runValidators: true });
    if (!post) { res.status(404).json({ success: false, message: 'Post not found' }); return; }
    res.json({ success: true, data: post });
  } catch { res.status(400).json({ success: false, message: 'Unable to update post (duplicate slug or invalid data)' }); }
};

export const adminSetPostStatus = async (req: Request, res: Response): Promise<void> => {
  const { status } = req.body;
  if (!['published', 'hidden', 'deleted'].includes(status)) { res.status(400).json({ success: false, message: 'Invalid status' }); return; }
  const post = await PostModel.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!post) { res.status(404).json({ success: false, message: 'Post not found' }); return; }
  res.json({ success: true, data: post });
};

// apps/backend/src/controllers/post.controller.ts
export const getPostOgMeta = async (req: Request, res: Response): Promise<void> => {
  const slugParam = req.params.slug;
  const slug = Array.isArray(slugParam) ? slugParam[0] : slugParam;
  const baseUrl = (process.env.CLIENT_URL || 'https://kaidev99.netlify.app').replace(/\/$/, '');
  const fallbackImage = `${baseUrl}/images/og-default.png`;

  try {
    const post = await PostModel.findOne({ slug, $or: [{ status: 'published' }, { status: { $exists: false } }] });

    if (!post) {
      res.redirect(302, `${baseUrl}/blog/${slug}`);
      return;
    }

    const escapeHtml = (value: string): string =>
      value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const title = escapeHtml(post.title);
    const description = escapeHtml(post.summary || '');
    const canonicalUrl = `${baseUrl}/blog/${encodeURIComponent(post.slug)}`;

    const imgMatch = post.content?.match(/<img[^>]+src=["']([^"']+)["']/i);
    const contentImg = imgMatch?.[1]?.replace(/&amp;/g, '&');
    let image = normalizeImageUrl(post.thumbnail?.trim() || contentImg || fallbackImage, baseUrl);

    image = escapeHtml(image);

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.status(200).send(`<!doctype html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <title>${title} | Kai Dev</title>
    <meta name="description" content="${description}" />
    <meta property="og:locale" content="vi_VN" />
    <meta property="og:site_name" content="Kai Dev" />
    <meta property="og:type" content="article" />
    <meta property="og:url" content="${canonicalUrl}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:alt" content="${title}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <meta name="twitter:image" content="${image}" />
    <meta name="twitter:image:alt" content="${title}" />
  </head>
  <body></body>
</html>`);
  } catch {
    res.redirect(302, `${baseUrl}/blog/${encodeURIComponent(slug)}`);
  }
};
