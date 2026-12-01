import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Clock, PenSquare } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchPosts } from '../store/slices/blogSlice';

export const BlogListPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { posts, loading, error } = useAppSelector((state) => state.blog);

  useEffect(() => {
    dispatch(fetchPosts());
  }, [dispatch]);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Blog</h1>
          <p className="text-zinc-600">Chia sẻ kiến thức lập trình, kiến trúc hệ thống và trải nghiệm cá nhân.</p>
        </div>
        <Link
          to="/blog/new"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800"
        >
          <PenSquare className="w-4 h-4" /> Viết bài
        </Link>
      </div>

      {loading && <p className="text-sm text-zinc-500">Đang tải bài viết...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {!loading && posts.length === 0 && (
        <div className="p-8 text-center border border-dashed border-zinc-300 rounded-xl text-zinc-500 text-sm">
          Chưa có bài viết nào. Hãy bấm "Viết bài" để tạo bài đầu tiên!
        </div>
      )}

      <div className="space-y-4">
        {posts.map((post) => (
          <Link
            key={post._id}
            to={`/blog/${post.slug}`}
            className="block p-6 rounded-xl border border-zinc-200 bg-white hover:border-zinc-400 transition-colors space-y-2.5"
          >
            <div className="flex items-center gap-3 text-xs text-zinc-400">
              <span>{new Date(post.createdAt).toLocaleDateString('vi-VN')}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {post.readingTime || 1} phút đọc
              </span>
            </div>
            <h2 className="text-xl font-semibold text-zinc-900">{post.title}</h2>
            <p className="text-sm text-zinc-600 line-clamp-2">{post.summary}</p>
            {post.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {post.tags.map((tag) => (
                  <span key={tag} className="text-xs px-2 py-0.5 rounded bg-zinc-100 text-zinc-600">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
};