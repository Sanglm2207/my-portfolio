import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import DOMPurify from 'dompurify';
import { ArrowLeft, Clock, MessageSquare, UserCheck } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchPostDetail, submitComment } from '../store/slices/blogSlice';
import { CommenterCookieData, getCommenterFromCookie } from '../utils/cookie.util';

export const BlogDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const dispatch = useAppDispatch();
  const { currentPost, comments, loading, submitting, error } = useAppSelector((state) => state.blog);

  const [savedCommenter, setSavedCommenter] = useState<CommenterCookieData | null>(null);
  const [authorName, setAuthorName] = useState('');
  const [authorPhone, setAuthorPhone] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    if (slug) {
      dispatch(fetchPostDetail(slug));
    }
    const existing = getCommenterFromCookie();
    if (existing) {
      setSavedCommenter(existing);
    }
  }, [dispatch, slug]);

  const handleCommentSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    if (!currentPost) return;

    const result = await dispatch(
      submitComment({
        postId: currentPost._id,
        payload: {
          content,
          ...(savedCommenter ? {} : { authorName, authorPhone }),
        },
      })
    );

    if (submitComment.fulfilled.match(result)) {
      setContent('');
      // Cập nhật lại trạng thái cookie sau khi backend set-cookie thành công
      const updatedCookie = getCommenterFromCookie();
      if (updatedCookie) {
        setSavedCommenter(updatedCookie);
      }
    }
  };

  if (loading) return <p className="text-sm text-zinc-500">Đang tải nội dung bài viết...</p>;
  if (!currentPost) return <p className="text-sm text-red-600">{error || 'Không tìm thấy bài viết.'}</p>;

  const safeHtml = DOMPurify.sanitize(currentPost.content);

  return (
    <div className="max-w-3xl mx-auto space-y-12">
      <Link to="/blog" className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900">
        <ArrowLeft className="w-4 h-4" /> Quay lại danh sách
      </Link>

      {/* Post Header & Content */}
      <article className="space-y-6">
        <header className="space-y-3 border-b border-zinc-200 pb-6">
          <div className="flex items-center gap-3 text-xs text-zinc-500">
            <span>{new Date(currentPost.createdAt).toLocaleDateString('vi-VN')}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {currentPost.readingTime || 1} phút đọc
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900">{currentPost.title}</h1>
          <p className="text-zinc-600 text-base">{currentPost.summary}</p>
        </header>

        {/* Nội dung render từ Tiptap HTML */}
        <div
          className="prose prose-zinc max-w-none prose-pre:bg-zinc-900 prose-pre:text-zinc-100"
          dangerouslySetInnerHTML={{ __html: safeHtml }}
        />
      </article>

      {/* Comment Section */}
      <section className="pt-8 border-t border-zinc-200 space-y-6">
        <h2 className="text-xl font-semibold text-zinc-900 flex items-center gap-2">
          <MessageSquare className="w-5 h-5" /> Bình luận ({comments.length})
        </h2>

        {error && <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>}

        <form onSubmit={handleCommentSubmit} className="p-5 rounded-xl border border-zinc-200 bg-white space-y-4">
          {savedCommenter ? (
            <div className="flex items-center justify-between text-xs bg-zinc-100 px-3 py-2 rounded-lg text-zinc-700">
              <span className="inline-flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-emerald-600" />
                Đang bình luận với tên <strong>{savedCommenter.authorName}</strong> ({savedCommenter.authorPhone}) — lưu trong 24h
              </span>
              <button
                type="button"
                onClick={() => setSavedCommenter(null)}
                className="underline text-zinc-500 hover:text-zinc-900"
              >
                Đổi thông tin
              </button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Tên hiển thị *</label>
                <input
                  type="text"
                  required
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Nhập tên của bạn"
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:border-zinc-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Số điện thoại *</label>
                <input
                  type="tel"
                  required
                  value={authorPhone}
                  onChange={(e) => setAuthorPhone(e.target.value)}
                  placeholder="0912345678"
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:border-zinc-900"
                />
              </div>
            </div>
          )}

          <div>
            <textarea
              rows={3}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Viết bình luận của bạn..."
              className="w-full px-3 py-2 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:border-zinc-900"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 rounded-lg bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 disabled:opacity-50"
          >
            {submitting ? 'Đang gửi...' : 'Gửi bình luận'}
          </button>
        </form>

        {/* Danh sách bình luận */}
        <div className="space-y-3">
          {comments.map((cmt) => (
            <div key={cmt._id} className="p-4 rounded-xl border border-zinc-200 bg-white space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm text-zinc-900">{cmt.authorName}</span>
                <span className="text-xs text-zinc-400">{new Date(cmt.createdAt).toLocaleString('vi-VN')}</span>
              </div>
              <p className="text-sm text-zinc-700 whitespace-pre-line">{cmt.content}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};