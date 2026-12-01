import { Router } from 'express';
import { handleContactSubmit } from '../controllers/contact.controller';
import {
  getAllPosts,
  getPostBySlug,
  createPost,
  addCommentToPost,
} from '../controllers/blog.controller';

const router = Router();

// Contact route
router.post('/contact', handleContactSubmit);

// Blog routes
router.get('/posts', getAllPosts);
router.get('/posts/:slug', getPostBySlug);
router.post('/posts', createPost); // API phụ trợ để seed/tạo bài viết nhanh
router.post('/posts/:postId/comments', addCommentToPost);

export default router;