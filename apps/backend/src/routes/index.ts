import { Router } from 'express';
import {
  getAllPosts,
  getPostBySlug,
  getPostRecommendations,
  createPost,
  addComment,
  votePost,
  voteComment,
  getPostOgMeta,
} from '../controllers/blog.controller';
import { handleContactSubmit } from '../controllers/contact.controller';
import { adminGetPost, adminListCommenters, adminListPosts, adminSetPostStatus, adminUpdatePost } from '../controllers/blog.controller';
import { currentAdmin, login, logout, refreshSession } from '../controllers/auth.controller';
import { requireAdmin } from '../middleware/adminAuth';
import { getBlogOgMeta, getHomeOgMeta } from '../controllers/seo.controller';
import { uploadThumbnail } from '../controllers/upload.controller';

const router = Router();

// Blog Routes
router.get('/posts', getAllPosts);
router.get('/posts/:slug/recommendations', getPostRecommendations);
router.get('/posts/:slug', getPostBySlug);
router.post('/posts/:postId/comments', addComment);
router.post('/posts', createPost);
router.post('/posts/:postId/vote', votePost);
router.post('/posts/comments/:commentId/vote', voteComment);

router.post('/auth/login', login);
router.post('/auth/refresh', refreshSession);
router.post('/auth/logout', logout);
router.get('/auth/me', requireAdmin, currentAdmin);
router.post('/admin/uploads/thumbnail', requireAdmin, uploadThumbnail);
router.get('/admin/posts', requireAdmin, adminListPosts);
router.get('/admin/commenters', requireAdmin, adminListCommenters);
router.get('/admin/posts/:id', requireAdmin, adminGetPost);
router.post('/admin/posts', createPost);
router.put('/admin/posts/:id', requireAdmin, adminUpdatePost);
router.patch('/admin/posts/:id/status', requireAdmin, adminSetPostStatus);

router.get('/posts/og/:slug', getPostOgMeta);
router.get('/seo/home', getHomeOgMeta);
router.get('/seo/blog', getBlogOgMeta);

router.post('/contact', handleContactSubmit);

export default router;
