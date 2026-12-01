import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpen,
  Clock,
  Eye,
  LayoutGrid,
  List,
  PenSquare,
  Search,
  User,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchPosts } from '../store/slices/blogSlice';
import { SEOHead } from '../components/common/SEOHead';
import { BackToTopButton } from '../components/common/BackToTopButton';

type ViewMode = 'grid' | 'list';

export const BlogListPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { posts, loading, error } = useAppSelector((state) => state.blog);

  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [selectedTag, setSelectedTag] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    dispatch(fetchPosts());
  }, [dispatch]);

  // Extract unique tags from all posts
  const allTags = useMemo(() => {
    const tagSet = new Set<string>(['All']);
    posts.forEach((post) => {
      post.tags?.forEach((tag) => tagSet.add(tag));
    });
    return Array.from(tagSet);
  }, [posts]);

  // Filter posts by tag and search query
  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesTag = selectedTag === 'All' || post.tags?.includes(selectedTag);
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.summary.toLowerCase().includes(q) ||
        post.tags?.some((t) => t.toLowerCase().includes(q));

      return matchesTag && matchesSearch;
    }).sort((a, b) => (b.views ?? 0) - (a.views ?? 0));
  }, [posts, selectedTag, searchQuery]);

  return (
    <div className="space-y-12">
      <SEOHead
        title="Blog"
        description="Engineering notes on backend architecture, distributed systems, databases, and fullstack development."
        path="/blog"
      />

      {/* ================= 1. HEADER ================= */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pt-2">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EFE2B8]/70 text-[#26231F] text-xs font-semibold">
            <BookOpen className="w-3.5 h-3.5 text-[#6E6350]" />
            Engineering Notes
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#26231F] leading-[1.2]">
            Writings & Technical Deep Dives
          </h1>

          <p className="text-base text-[#5C574F] max-w-2xl leading-relaxed">
            Thoughts, architecture breakdowns, and lessons learned from building scalable production systems.
          </p>
        </div>

        <Link
          to="/blog/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#2B2824] text-[#FAF8F5] text-sm font-semibold shadow-[0_3px_0_#141210] hover:translate-y-0.5 hover:shadow-[0_1px_0_#141210] transition-all shrink-0 self-start sm:self-auto"
        >
          <PenSquare className="w-4 h-4" /> Write a post
        </Link>
      </section>

      {/* ================= 2. SEARCH, TAGS & VIEW SWITCHER ================= */}
      <section className="space-y-4 pb-6 border-b border-[#EAE5DC]">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#8A847A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles by title, topic, or tag..."
              className="w-full pl-10 pr-4 py-2 rounded-full border border-[#E2DDD4] bg-white text-sm text-[#26231F] placeholder:text-[#9C958B] focus:outline-none focus:border-[#2B2824] transition-colors"
            />
          </div>

          {/* View Switcher: Column (Grid) vs List */}
          <div className="inline-flex items-center p-1 rounded-full bg-[#EFECE6] border border-[#E2DDD4] self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Column grid view"
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white text-[#26231F] shadow-xs'
                  : 'text-[#6E685F] hover:text-[#26231F]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Columns
            </button>

            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-white text-[#26231F] shadow-xs'
                  : 'text-[#6E685F] hover:text-[#26231F]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              List
            </button>
          </div>
        </div>

        {/* Tag Filter Pills */}
        {allTags.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {allTags.map((tag) => {
              const isActive = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#2B2824] text-[#FAF8F5]'
                      : 'bg-white text-[#5C574F] border border-[#E6E0D6] hover:border-[#B8AD9E] hover:text-[#26231F]'
                  }`}
                >
                  {tag === 'All' ? 'All topics' : `#${tag}`}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* ================= 3. STATES ================= */}
      {loading && <p className="text-sm text-[#8A847A]">Loading articles...</p>}
      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {!loading && filteredPosts.length === 0 && (
        <div className="p-12 text-center border border-dashed border-[#D5CEC2] rounded-2xl bg-white/60 space-y-2">
          <p className="text-sm font-semibold text-[#26231F]">No articles found.</p>
          <p className="text-xs text-[#7A746B]">
            Try clearing your search filter or click "Write a post" to publish your first article.
          </p>
        </div>
      )}

      {/* ================= 4. POSTS DISPLAY (COLUMN GRID OR LIST) ================= */}
      {filteredPosts.length > 0 && (
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 gap-6'
              : 'flex flex-col space-y-4'
          }
        >
          {filteredPosts.map((post) => (
            <Link
              key={post._id}
              to={`/blog/${post.slug}`}
              className={`group rounded-2xl border border-[#E6E0D6] bg-white hover:border-[#C2B7A7] hover:shadow-[0_12px_32px_-12px_rgba(43,40,36,0.08)] transition-all ${
                viewMode === 'grid'
                  ? 'p-6 sm:p-7 flex flex-col justify-between space-y-6'
                  : 'p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6'
              }`}
            >
              <div className="space-y-3 flex-1">
                {/* Metadata row */}
                <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#8A847A]">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#4A453E]">
                    <User className="w-3.5 h-3.5 text-[#8A7B63]" /> {post.author || 'Kai Dev'}
                  </span>
                  <span>·</span>
                  <span className="tabular-nums">
                    {new Date(post.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Clock className="w-3.5 h-3.5" /> {post.readingTime || 1} min read
                  </span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Eye className="w-3.5 h-3.5" /> {(post.views ?? 0).toLocaleString('en-US')} views
                  </span>
                </div>

                {/* Title & Summary */}
                <div className="space-y-2">
                  <h2 className="text-lg sm:text-xl font-bold text-[#26231F] group-hover:underline underline-offset-4 decoration-[#B8AD9E] leading-snug">
                    {post.title}
                  </h2>
                  <p
                    className={`text-sm text-[#5C574F] leading-relaxed ${
                      viewMode === 'grid' ? 'line-clamp-3' : 'line-clamp-2'
                    }`}
                  >
                    {post.summary}
                  </p>
                </div>
              </div>

              {/* Tags & Read indicator */}
              <div
                className={
                  viewMode === 'grid'
                    ? 'pt-4 border-t border-[#F0ECE3] flex items-center justify-between gap-3'
                    : 'flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0'
                }
              >
                <div className="flex flex-wrap gap-1.5">
                  {post.tags?.slice(0, viewMode === 'grid' ? 3 : 2).map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2.5 py-0.5 rounded-lg bg-[#FAF8F5] text-[#4A453E] font-medium border border-[#EAE3D5]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#26231F] shrink-0">
                  Read
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#8A847A] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      <BackToTopButton />
    </div>
  );
};
