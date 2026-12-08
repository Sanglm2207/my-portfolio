import React, { useEffect, useMemo, useState } from "react";
import { useFormik } from "formik";
import { useParams, Link } from "react-router-dom";
import DOMPurify from "dompurify";
import {
  ArrowLeft,
  ArrowBigUp,
  ArrowBigDown,
  Check,
  Clock,
  CornerDownRight,
  Eye,
  Flame,
  Link2,
  MessageSquare,
  Phone,
  Reply,
  Sparkles,
  User,
  UserCheck,
  X,
} from "lucide-react";
import { CommentDTO, IBlogRecommendationPost, VoteDirection } from "@portfolio/shared";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  fetchPostDetail,
  fetchPostRecommendations,
  submitComment,
  voteOnComment,
  voteOnPost,
  selectBlogState,
} from "../store/blog";
import {
  CommenterCookieData,
  getCommenterFromCookie,
} from "../utils/cookie.util";
import { extractTocAndInjectIds } from "../utils/toc.util";
import { BackToTopButton } from "../components/common/BackToTopButton";
import { SEOHead } from "../components/common/SEOHead";

const VOTE_STORAGE_KEY = "kai_blog_votes_v1";

type VoteMap = Record<string, VoteDirection>;

const RecommendationLink: React.FC<{ post: IBlogRecommendationPost; rank?: number }> = ({ post, rank }) => (
  <Link
    to={`/blog/${post.slug}`}
    className="group block rounded-xl border border-[#EAE5DC] bg-white/80 p-3 transition-colors hover:border-[#C2B7A7] hover:bg-white"
  >
    <div className="flex items-start gap-2">
      {rank !== undefined && (
        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F5F1E8] text-[10px] font-bold tabular-nums text-[#6E685F]">
          {rank}
        </span>
      )}
      <div className="min-w-0 space-y-1.5">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-[#26231F] group-hover:underline underline-offset-2 decoration-[#B8AD9E]">
          {post.title}
        </h3>
        <p className="line-clamp-2 text-xs leading-relaxed text-[#7A746B]">{post.summary}</p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#8A847A]">
          <span className="inline-flex items-center gap-1"><Eye className="h-3 w-3" />{(post.views ?? 0).toLocaleString("en-US")}</span>
          <span className="inline-flex items-center gap-1"><ArrowBigUp className="h-3 w-3" />{post.upvotes ?? 0}</span>
        </div>
      </div>
    </div>
  </Link>
);

const loadStoredVotes = (): VoteMap => {
  try {
    const raw = localStorage.getItem(VOTE_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as VoteMap) : {};
  } catch {
    return {};
  }
};

const saveStoredVotes = (map: VoteMap): void => {
  try {
    localStorage.setItem(VOTE_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
};

const computeVoteDelta = (
  current: VoteDirection | undefined,
  clicked: VoteDirection,
): { next: VoteDirection | undefined; upDelta: number; downDelta: number } => {
  if (current === clicked) {
    // Undo vote
    return {
      next: undefined,
      upDelta: clicked === "up" ? -1 : 0,
      downDelta: clicked === "down" ? -1 : 0,
    };
  }
  if (!current) {
    // New vote
    return {
      next: clicked,
      upDelta: clicked === "up" ? 1 : 0,
      downDelta: clicked === "down" ? 1 : 0,
    };
  }
  // Switch vote direction
  return {
    next: clicked,
    upDelta: clicked === "up" ? 1 : -1,
    downDelta: clicked === "down" ? 1 : -1,
  };
};

export const BlogDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const dispatch = useAppDispatch();
  const { currentPost, comments, loading, submitting, error, recommendations, recommendationsLoading } = useAppSelector(
    selectBlogState,
  );

  const [savedCommenter, setSavedCommenter] =
    useState<CommenterCookieData | null>(() => getCommenterFromCookie());
  // Reply state
  const [replyingToId, setReplyingToId] = useState<string | null>(null);

  // Vote & Share state
  const [userVotes, setUserVotes] = useState<VoteMap>(() => loadStoredVotes());
  const [copiedLink, setCopiedLink] = useState(false);
  const [activeHeadingId, setActiveHeadingId] = useState<string>("");

  const commentFormik = useFormik({
    initialValues: { authorName: "", authorPhone: "", content: "" },
    onSubmit: async (values, helpers) => {
      if (!currentPost) return;
      const result = await dispatch(submitComment({
        postId: currentPost._id,
        payload: {
          content: values.content,
          parentId: null,
          ...(savedCommenter ? {} : { authorName: values.authorName, authorPhone: values.authorPhone }),
        },
      }));
      if (submitComment.fulfilled.match(result)) {
        helpers.resetForm();
        const updatedCookie = getCommenterFromCookie();
        if (updatedCookie) setSavedCommenter(updatedCookie);
      }
    },
  });

  const replyFormik = useFormik({
    initialValues: { authorName: "", authorPhone: "", content: "" },
    onSubmit: async (values, helpers) => {
      if (!currentPost || !replyingToId || !values.content.trim()) return;
      const result = await dispatch(submitComment({
        postId: currentPost._id,
        payload: {
          content: values.content,
          parentId: replyingToId,
          ...(savedCommenter ? {} : { authorName: values.authorName, authorPhone: values.authorPhone }),
        },
      }));
      if (submitComment.fulfilled.match(result)) {
        helpers.resetForm();
        setReplyingToId(null);
        const updatedCookie = getCommenterFromCookie();
        if (updatedCookie) setSavedCommenter(updatedCookie);
      }
    },
  });

  useEffect(() => {
    if (slug) {
      dispatch(fetchPostDetail(slug));
      dispatch(fetchPostRecommendations(slug));
    }
  }, [dispatch, slug]);

  const postContent = currentPost?.content ?? "";
  const { htmlWithIds, toc } = useMemo(() => {
    if (!postContent) return { htmlWithIds: "", toc: [] };
    const clean = DOMPurify.sanitize(postContent);
    return extractTocAndInjectIds(clean);
  }, [postContent]);

  // Group comments into top-level comments and nested replies
  const { rootComments, repliesByParent } = useMemo(() => {
    const roots: CommentDTO[] = [];
    const repliesMap: Record<string, CommentDTO[]> = {};

    comments.forEach((cmt) => {
      if (cmt.parentId) {
        if (!repliesMap[cmt.parentId]) repliesMap[cmt.parentId] = [];
        repliesMap[cmt.parentId].push(cmt);
      } else {
        roots.push(cmt);
      }
    });

    return { rootComments: roots, repliesByParent: repliesMap };
  }, [comments]);

  useEffect(() => {
    if (toc.length === 0) return;

    const handleScroll = (): void => {
      const scrollPosition = window.scrollY + 130;
      let currentId = toc[0].id;

      for (const item of toc) {
        const element = document.getElementById(item.id);
        if (element && element.offsetTop <= scrollPosition) {
          currentId = item.id;
        }
      }
      setActiveHeadingId(currentId);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [toc]);

  const handleHeadingClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    id: string,
  ): void => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      window.history.replaceState(null, "", `#${id}`);
      setActiveHeadingId(id);
    }
  };

  // Post Upvote / Downvote handler
  const handlePostVote = (direction: VoteDirection): void => {
    if (!currentPost) return;
    const key = `post:${currentPost._id}`;
    const { next, upDelta, downDelta } = computeVoteDelta(
      userVotes[key],
      direction,
    );

    const updatedMap = { ...userVotes };
    if (next) updatedMap[key] = next;
    else delete updatedMap[key];

    setUserVotes(updatedMap);
    saveStoredVotes(updatedMap);
    dispatch(voteOnPost({ postId: currentPost._id, upDelta, downDelta }));
  };

  // Comment Upvote / Downvote handler
  const handleCommentVote = (
    commentId: string,
    direction: VoteDirection,
  ): void => {
    const key = `comment:${commentId}`;
    const { next, upDelta, downDelta } = computeVoteDelta(
      userVotes[key],
      direction,
    );

    const updatedMap = { ...userVotes };
    if (next) updatedMap[key] = next;
    else delete updatedMap[key];

    setUserVotes(updatedMap);
    saveStoredVotes(updatedMap);
    dispatch(voteOnComment({ commentId, upDelta, downDelta }));
  };

  // Copy URL for sharing
  const handleCopyShareLink = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  if (loading)
    return <p className="text-sm text-[#8A847A]">Loading article...</p>;
  if (!currentPost)
    return (
      <p className="text-sm text-red-600">{error || "Article not found."}</p>
    );

  const postUrl = typeof window !== "undefined" ? window.location.href : "";
  const encodedUrl = encodeURIComponent(postUrl);
  const encodedTitle = encodeURIComponent(currentPost.title);
  const postVoteState = userVotes[`post:${currentPost._id}`];

  const renderCommentCard = (cmt: CommentDTO, isReply = false) => {
    const voteState = userVotes[`comment:${cmt._id}`];
    const replies = repliesByParent[cmt._id] || [];

    return (
      <div
        key={cmt._id}
        className={`${
          isReply
            ? "ml-6 sm:ml-10 pl-4 border-l-2 border-[#E2DDD4] space-y-3"
            : "p-5 rounded-2xl border border-[#E6E0D6] bg-white space-y-3"
        }`}
      >
        {/* Comment Header: Author Name + Masked Phone + Timestamp */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-sm text-[#26231F]">
              {cmt.authorName}
            </span>
            {cmt.maskedPhone && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5F1E8] text-[#6E685F] text-xs font-mono">
                <Phone className="w-3 h-3 text-[#8A7B63]" />
                {cmt.maskedPhone}
              </span>
            )}
          </div>

          <span className="text-xs text-[#8A847A] tabular-nums">
            {new Date(cmt.createdAt).toLocaleString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
        </div>

        {/* Comment Body */}
        <p className="text-sm text-[#3D3A36] whitespace-pre-line leading-relaxed">
          {cmt.content}
        </p>

        {/* Comment Actions: Upvote, Downvote, Reply */}
        <div className="flex items-center gap-3 pt-1">
          <div className="inline-flex items-center rounded-full bg-[#FAF8F5] border border-[#E6E0D6] p-0.5">
            <button
              type="button"
              onClick={() => handleCommentVote(cmt._id, "up")}
              aria-label="Upvote comment"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                voteState === "up"
                  ? "bg-[#2B2824] text-[#FAF8F5]"
                  : "text-[#5C574F] hover:text-[#26231F]"
              }`}
            >
              <ArrowBigUp className="w-3.5 h-3.5" />
              <span className="tabular-nums">{cmt.upvotes ?? 0}</span>
            </button>

            <button
              type="button"
              onClick={() => handleCommentVote(cmt._id, "down")}
              aria-label="Downvote comment"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                voteState === "down"
                  ? "bg-red-600 text-white"
                  : "text-[#5C574F] hover:text-[#26231F]"
              }`}
            >
              <ArrowBigDown className="w-3.5 h-3.5" />
              <span className="tabular-nums">{cmt.downvotes ?? 0}</span>
            </button>
          </div>

          {!isReply && (
            <button
              type="button"
              onClick={() => {
                setReplyingToId((prev) => (prev === cmt._id ? null : cmt._id));
                void replyFormik.resetForm();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-[#5C574F] hover:text-[#26231F] hover:bg-[#F5F1E8] transition-colors cursor-pointer"
            >
              <Reply className="w-3.5 h-3.5" />
              Reply {replies.length > 0 && `(${replies.length})`}
            </button>
          )}
        </div>

        {/* Inline Reply Form */}
        {!isReply && replyingToId === cmt._id && (
          <form
            onSubmit={replyFormik.handleSubmit}
            className="mt-3 p-4 rounded-xl bg-[#FAF8F5] border border-[#E2DDD4] space-y-3"
          >
            <div className="flex items-center justify-between text-xs text-[#6E685F]">
              <span className="inline-flex items-center gap-1 font-medium">
                <CornerDownRight className="w-3.5 h-3.5 text-[#8A7B63]" />
                Replying to <strong>{cmt.authorName}</strong>
              </span>
              <button
                type="button"
                onClick={() => setReplyingToId(null)}
                className="text-[#8A847A] hover:text-[#26231F] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!savedCommenter && (
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  onChange={replyFormik.handleChange}
                  name="authorName"
                  value={replyFormik.values.authorName}
                  placeholder="Your Name *"
                  className="w-full px-3 py-2 rounded-lg border border-[#DCD5C9] bg-white text-xs focus:outline-none focus:border-[#2B2824]"
                />
                <input
                  type="tel"
                  required
                  name="authorPhone"
                  value={replyFormik.values.authorPhone}
                  onChange={replyFormik.handleChange}
                  placeholder="Phone Number (e.g. 0912345678) *"
                  className="w-full px-3 py-2 rounded-lg border border-[#DCD5C9] bg-white text-xs focus:outline-none focus:border-[#2B2824]"
                />
              </div>
            )}

            <textarea
              rows={2}
              required
              name="content"
              value={replyFormik.values.content}
              onChange={replyFormik.handleChange}
              placeholder={`Write a reply to ${cmt.authorName}...`}
              className="w-full px-3 py-2 rounded-lg border border-[#DCD5C9] bg-white text-xs focus:outline-none focus:border-[#2B2824]"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => { setReplyingToId(null); void replyFormik.resetForm(); }}
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#5C574F] hover:bg-[#EAE5DC] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-1.5 rounded-full bg-[#2B2824] text-[#FAF8F5] text-xs font-semibold hover:bg-[#1A1815] disabled:opacity-50 cursor-pointer"
              >
                {submitting ? "Sending..." : "Post Reply"}
              </button>
            </div>
          </form>
        )}

        {/* Nested Replies List */}
        {!isReply && replies.length > 0 && (
          <div className="pt-3 space-y-3">
            {replies.map((reply) => renderCommentCard(reply, true))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="grid min-w-0 grid-cols-1 items-start gap-8 xl:grid-cols-[220px_minmax(0,1fr)_280px] 2xl:gap-10">
      <SEOHead
        title={currentPost.title}
        description={currentPost.summary}
        path={`/blog/${currentPost.slug}`}
        type="article"
        publishedTime={currentPost.createdAt}
        authorName={currentPost.author}
        tags={currentPost.tags}
        image={currentPost.thumbnail || currentPost.content.match(/<img[^>]+src=["']([^"']+)["']/i)?.[1]}
      />

      {/* Left Column: Sticky Table of Contents */}
      <aside className="space-y-8 xl:sticky xl:top-24 xl:max-h-[calc(100vh-7rem)] xl:overflow-y-auto">
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#6E685F] hover:text-[#26231F] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> All posts
        </Link>

        {toc.length > 0 && (
          <nav aria-label="On this page" className="space-y-4">
            <h2 className="text-lg font-bold tracking-tight text-[#26231F]">
              On this page
            </h2>
            <ol className="space-y-3 text-sm">
              {toc.map((item, index) => {
                const isH2 = item.level === 2;
                const h2Counter = isH2 ? toc.slice(0, index + 1).filter((entry) => entry.level === 2).length : 0;
                const isActive = activeHeadingId === item.id;
                const displayText = isH2
                  ? item.text.replace(/^\s*\d+[.)]\s*/, "")
                  : item.text;

                return (
                  <li key={item.id} className={isH2 ? "" : "pl-6"}>
                    <a
                      href={`#${item.id}`}
                      onClick={(e) => handleHeadingClick(e, item.id)}
                      className={`flex items-start gap-3 leading-relaxed transition-colors ${
                        isActive
                          ? "text-[#26231F] font-semibold"
                          : "text-[#7A746B] hover:text-[#26231F]"
                      }`}
                    >
                      {isH2 && (
                        <span className="tabular-nums text-[#A39B8E] font-normal shrink-0 w-4">
                          {h2Counter}.
                        </span>
                      )}
                      <span>{displayText}</span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </nav>
        )}
      </aside>

      {/* Right Column: Article Content, Reactions, Share & Comments */}
      <div className="min-w-0 max-w-none space-y-10">
        <article className="space-y-6">
          <header className="space-y-3 border-b border-[#EAE5DC] pb-6">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#7A746B]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#3D3A36]">
                <User className="w-3.5 h-3.5 text-[#8A7B63]" />{" "}
                {currentPost.author || "Kai Dev"}
              </span>
              <span>·</span>
              <span className="tabular-nums">
                {new Date(currentPost.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock className="w-3.5 h-3.5" /> {currentPost.readingTime || 1}{" "}
                min read
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Eye className="w-3.5 h-3.5" />{" "}
                {(currentPost.views ?? 0).toLocaleString("en-US")} views
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#26231F] leading-[1.2]">
              {currentPost.title}
            </h1>
            <p className="text-[#5C574F] text-base leading-relaxed">
              {currentPost.summary}
            </p>
          </header>

          {/* Rendered Tiptap HTML */}
          <div
            className="prose prose-zinc max-w-none prose-headings:text-[#26231F] prose-p:text-[#3D3A36] prose-pre:bg-[#26231F] prose-pre:text-[#FAF8F5]"
            dangerouslySetInnerHTML={{ __html: htmlWithIds }}
          />
        </article>

        {/* ================= ARTICLE UPVOTE/DOWNVOTE & SOCIAL SHARE BAR ================= */}
        <section className="px-5 py-4 rounded-2xl bg-white border border-[#E6E0D6] flex flex-wrap items-center justify-between gap-4">
          {/* Left: Post Upvote / Downvote */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-[#6E685F] whitespace-nowrap">
              Helpful article?
            </span>

            <div className="inline-flex items-center rounded-full bg-[#FAF8F5] border border-[#E2DDD4] p-1">
              <button
                type="button"
                onClick={() => handlePostVote("up")}
                aria-label="Upvote article"
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  postVoteState === "up"
                    ? "bg-[#2B2824] text-[#FAF8F5] shadow-xs"
                    : "text-[#3D3A36] hover:bg-[#EFECE6]"
                }`}
              >
                <ArrowBigUp className="w-4 h-4 shrink-0" />
                <span>Upvote</span>
                <span className="tabular-nums opacity-85">
                  {currentPost.upvotes ?? 0}
                </span>
              </button>

              <div className="w-px h-4 bg-[#E2DDD4] mx-0.5" />

              <button
                type="button"
                onClick={() => handlePostVote("down")}
                aria-label="Downvote article"
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  postVoteState === "down"
                    ? "bg-red-600 text-white shadow-xs"
                    : "text-[#5C574F] hover:bg-[#EFECE6]"
                }`}
              >
                <ArrowBigDown className="w-4 h-4 shrink-0" />
                <span className="tabular-nums">
                  {currentPost.downvotes ?? 0}
                </span>
              </button>
            </div>
          </div>

          {/* Right: Compact Social Icon Buttons + Copy Link */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#6E685F] mr-1 hidden sm:inline">
              Share:
            </span>

            {/* X (Twitter) */}
            <a
              href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
              target="_blank"
              rel="noreferrer"
              title="Share on X (Twitter)"
              aria-label="Share on X (Twitter)"
              className="w-8 h-8 rounded-full bg-[#FAF8F5] border border-[#E2DDD4] flex items-center justify-center text-[#26231F] hover:border-[#2B2824] hover:bg-[#EFECE6] transition-colors"
            >
              <svg
                className="w-3.5 h-3.5 fill-current"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>

            {/* LinkedIn */}
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
              target="_blank"
              rel="noreferrer"
              title="Share on LinkedIn"
              aria-label="Share on LinkedIn"
              className="w-8 h-8 rounded-full bg-[#FAF8F5] border border-[#E2DDD4] flex items-center justify-center text-[#26231F] hover:border-[#2B2824] hover:bg-[#EFECE6] transition-colors"
            >
              <svg
                className="w-3.5 h-3.5 fill-current"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
              </svg>
            </a>

            {/* Facebook */}
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
              target="_blank"
              rel="noreferrer"
              title="Share on Facebook"
              aria-label="Share on Facebook"
              className="w-8 h-8 rounded-full bg-[#FAF8F5] border border-[#E2DDD4] flex items-center justify-center text-[#26231F] hover:border-[#2B2824] hover:bg-[#EFECE6] transition-colors"
            >
              <svg
                className="w-3.5 h-3.5 fill-current"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
              </svg>
            </a>

            {/* Copy Link Pill */}
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EFE2B8]/80 border border-[#E2D4A7] text-xs font-semibold text-[#26231F] whitespace-nowrap hover:bg-[#EFE2B8] transition-colors cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Link2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Copy link</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* ================= COMMENTS SECTION ================= */}
        <section className="pt-6 border-t border-[#EAE5DC] space-y-6">
          <h2 className="text-xl font-bold text-[#26231F] flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-[#8A7B63]" /> Discussion (
            {comments.length})
          </h2>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          {/* New Top-Level Comment Form */}
          <form
            onSubmit={commentFormik.handleSubmit}
            className="p-6 rounded-2xl border border-[#E6E0D6] bg-white space-y-4"
          >
            {savedCommenter ? (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-[#F5F1E8] px-3.5 py-2.5 rounded-xl text-[#3D3A36]">
                <span className="inline-flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-emerald-600" />
                  Commenting as <strong>{savedCommenter.authorName}</strong> (
                  {savedCommenter.authorPhone.replace(
                    /(\d{3})\d+(\d{3})/,
                    "$1****$2",
                  )}
                  ) — saved for 24h
                </span>
                <button
                  type="button"
                  onClick={() => setSavedCommenter(null)}
                  className="underline text-[#6E685F] hover:text-[#26231F] cursor-pointer"
                >
                  Switch user
                </button>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3D3A36] mb-1.5">
                    Display Name *
                  </label>
                  <input
                    type="text"
                    required
                    name="authorName"
                    value={commentFormik.values.authorName}
                    onChange={commentFormik.handleChange}
                    placeholder="Enter your name"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#DCD5C9] bg-[#FAF8F5]/50 text-sm focus:outline-none focus:border-[#2B2824]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3D3A36] mb-1.5">
                    Phone Number *{" "}
                    <span className="font-normal text-[#8A847A]">
                      (partially masked)
                    </span>
                  </label>
                  <input
                    type="tel"
                    required
                    name="authorPhone"
                    value={commentFormik.values.authorPhone}
                    onChange={commentFormik.handleChange}
                    placeholder="0912345678"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#DCD5C9] bg-[#FAF8F5]/50 text-sm focus:outline-none focus:border-[#2B2824]"
                  />
                </div>
              </div>
            )}

            <div>
              <textarea
                rows={3}
                required
                name="content"
                value={commentFormik.values.content}
                onChange={commentFormik.handleChange}
                placeholder="Share your thoughts or ask a question..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCD5C9] bg-[#FAF8F5]/50 text-sm focus:outline-none focus:border-[#2B2824]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-full bg-[#2B2824] text-[#FAF8F5] text-sm font-semibold hover:bg-[#1A1815] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {submitting ? "Posting..." : "Post Comment"}
            </button>
          </form>

          {/* Threaded Comments List */}
          <div className="space-y-4">
            {rootComments.length === 0 ? (
              <p className="text-sm text-[#8A847A] text-center py-6">
                No comments yet. Be the first to start the discussion!
              </p>
            ) : (
              rootComments.map((cmt) => renderCommentCard(cmt, false))
            )}
          </div>
        </section>
      </div>

      <aside className="space-y-8 xl:sticky xl:top-24 xl:max-h-[calc(100vh-7rem)] xl:overflow-y-auto">
        {recommendationsLoading ? (
          <p className="text-sm text-[#8A847A]">Loading recommendations...</p>
        ) : (
          <>
            {recommendations.related.length > 0 && (
              <section className="space-y-3">
                <h2 className="flex items-center gap-2 text-base font-bold tracking-tight text-[#26231F]">
                  <Sparkles className="h-4 w-4 text-[#8A7B63]" /> Related articles
                </h2>
                <div className="space-y-2.5">
                  {recommendations.related.map((post) => <RecommendationLink key={post._id} post={post} />)}
                </div>
              </section>
            )}

            {recommendations.popular.length > 0 && (
              <section className="space-y-3">
                <h2 className="flex items-center gap-2 text-base font-bold tracking-tight text-[#26231F]">
                  <Flame className="h-4 w-4 text-[#8A7B63]" /> Popular articles
                </h2>
                <div className="space-y-2.5">
                  {recommendations.popular.map((post, index) => (
                    <RecommendationLink key={post._id} post={post} rank={index + 1} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </aside>

      <BackToTopButton />
    </div>
  );
};
