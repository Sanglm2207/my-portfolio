import { Request, Response } from 'express';
import { IApiResponse, ICommentPayload, ICreatePostRequest } from '@portfolio/shared';
import { PostModel } from '../models/Post.model';
import { CommentModel } from '../models/Comment.model';
import { calculateReadingTime, sanitizeTiptapContent } from '../utils/html.util';

interface CommenterCookie {
  authorName: string;
  authorPhone: string;
}

const COOKIE_NAME = 'portfolio_commenter';
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export const getAllPosts = async (_req: Request, res: Response<IApiResponse<unknown>>): Promise<void> => {
  try {
    const posts = await PostModel.find().select('-content').sort({ createdAt: -1 }).lean();
    res.status(200).json({
      success: true,
      message: 'Lấy danh sách bài viết thành công',
      data: posts,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Lỗi server khi lấy danh sách bài viết' });
  }
};

export const getPostBySlug = async (
  req: Request<{ slug: string }>,
  res: Response<IApiResponse<unknown>>
): Promise<void> => {
  try {
    const post = await PostModel.findOne({ slug: req.params.slug }).lean();
    if (!post) {
      res.status(404).json({ success: false, message: 'Không tìm thấy bài viết' });
      return;
    }

    const comments = await CommentModel.find({ postId: post._id }).sort({ createdAt: -1 }).lean();

    res.status(200).json({
      success: true,
      message: 'Lấy chi tiết bài viết thành công',
      data: { post, comments },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Lỗi server khi lấy bài viết' });
  }
};

export const createPost = async (
  req: Request<unknown, unknown, ICreatePostRequest>,
  res: Response<IApiResponse<unknown>>
): Promise<void> => {
  try {
    const { title, slug, summary, content, tags } = req.body;

    if (!title?.trim() || !slug?.trim() || !summary?.trim() || !content?.trim()) {
      res.status(400).json({
        success: false,
        message: 'Vui lòng nhập đầy đủ tiêu đề, slug, tóm tắt và nội dung bài viết.',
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
      tags: tags ?? [],
      readingTime,
    });

    res.status(201).json({
      success: true,
      message: 'Tạo bài viết thành công',
      data: newPost,
    });
  } catch (error) {
    console.error('Create Post Error:', error);
    res.status(400).json({
      success: false,
      message: 'Không thể tạo bài viết (trùng slug hoặc dữ liệu không hợp lệ)',
    });
  }
};

export const addCommentToPost = async (
  req: Request<{ postId: string }, unknown, ICommentPayload>,
  res: Response<IApiResponse<unknown>>
): Promise<void> => {
  try {
    const { postId } = req.params;
    const { content, authorName, authorPhone } = req.body;

    if (!content || content.trim().length === 0) {
      res.status(400).json({ success: false, message: 'Nội dung bình luận không được để trống' });
      return;
    }

    // Đọc thông tin từ cookie nếu có
    let cookieData: CommenterCookie | null = null;
    if (req.cookies?.[COOKIE_NAME]) {
      try {
        cookieData = JSON.parse(req.cookies[COOKIE_NAME]) as CommenterCookie;
      } catch {
        cookieData = null;
      }
    }

    // Ưu tiên thông tin mới gửi lên, nếu không có thì fallback về cookie
    const finalName = authorName?.trim() || cookieData?.authorName;
    const finalPhone = authorPhone?.trim() || cookieData?.authorPhone;

    if (!finalName || !finalPhone) {
      res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp Tên và Số điện thoại để bình luận.',
      });
      return;
    }

    // Validate số điện thoại cơ bản (VN)
    const phoneRegex = /^(0|\+84)[0-9]{9,10}$/;
    if (!phoneRegex.test(finalPhone)) {
      res.status(400).json({
        success: false,
        message: 'Số điện thoại không hợp lệ.',
      });
      return;
    }

    const postExists = await PostModel.exists({ _id: postId });
    if (!postExists) {
      res.status(404).json({ success: false, message: 'Bài viết không tồn tại' });
      return;
    }

    const newComment = await CommentModel.create({
      postId,
      authorName: finalName,
      authorPhone: finalPhone,
      content: content.trim(),
    });

    // Lưu hoặc làm mới cookie trong đúng 1 ngày (24h)
    const updatedCookie: CommenterCookie = {
      authorName: finalName,
      authorPhone: finalPhone,
    };

    res.cookie(COOKIE_NAME, JSON.stringify(updatedCookie), {
      maxAge: ONE_DAY_MS,
      httpOnly: false, // Cho phép FE đọc để tự động điền/ẩn form nhập tên & sđt
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    });

    res.status(201).json({
      success: true,
      message: 'Bình luận thành công',
      data: newComment,
    });
  } catch (error) {
    console.error('Add Comment Error:', error);
    res.status(500).json({ success: false, message: 'Lỗi server khi gửi bình luận' });
  }
};