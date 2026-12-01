import { Router } from 'express';
import {
  getAllPosts,
  getPostBySlug,
  getPostRecommendations,
  createPost,
  addComment,
  votePost,
  voteComment,
  deletePostBySlug,
  getPostOgMeta,
} from '../controllers/blog.controller';
import { handleContactSubmit } from '../controllers/contact.controller';

const router = Router();

// Blog Routes
router.get('/posts', getAllPosts);
router.get('/posts/:slug/recommendations', getPostRecommendations);
router.get('/posts/:slug', getPostBySlug);
router.post('/posts', createPost);
router.post('/posts/:postId/comments', addComment);
router.post('/posts/:postId/vote', votePost);
router.post('/posts/comments/:commentId/vote', voteComment);
router.delete('/posts/slug/:slug', deletePostBySlug);

router.get('/posts/og/:slug', getPostOgMeta);

router.post('/contact', handleContactSubmit);

export default router;
