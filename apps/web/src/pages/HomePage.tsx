import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Code2, MapPin, Sparkles } from "lucide-react";
import portfolioData from "../data/portfolio.json";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { fetchPosts } from "../store/slices/blogSlice";
import { SEOHead } from "../components/common/SEOHead";
import { ResumePreviewButton } from "../components/common/ResumePreviewButton";

export const HomePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { posts, loading } = useAppSelector((state) => state.blog);
  const [imgError, setImgError] = useState(false);

  const { profile, stats, skills } = portfolioData;
  const projects = Array.isArray(portfolioData.projects) ? portfolioData.projects : [];
  const featuredProjects = projects.filter((p) => p.featured).slice(0, 4);
  const recentPosts = posts.slice(0, 3);

  useEffect(() => {
    if (posts.length === 0) {
      dispatch(fetchPosts());
    }
  }, [dispatch, posts.length]);

  return (
    <div className="space-y-24">
      <SEOHead title="Home" description={profile.subHeadline} path="" />

      {/* ================= 1. HERO BANNER ================= */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12 items-center pt-2">
        {/* Left column: Greeting, Highlighted Headline & CTA */}
        <div className="md:col-span-7 space-y-6">
          <p className="font-handwriting text-2xl sm:text-[28px] text-[#5C554B]">
            {profile.greeting}
          </p>

          <h1 className="text-3xl sm:text-[38px] font-extrabold tracking-[-0.025em] text-[#26231F] leading-[1.25]">
            <span className="inline-block bg-[#EFE2B8]/90 px-4 py-2 -ml-4 rounded-2xl">
              {profile.headlineHighlighted.map((line, idx) => (
                <span key={idx} className="block">
                  {line}
                </span>
              ))}
            </span>

            <span className="block mt-2">
              {profile.headlineNormal.map((line, idx) => (
                <span key={idx} className="block">
                  {line}
                </span>
              ))}
            </span>
          </h1>

          <div className="space-y-3 text-[15px] text-[#5C564E] leading-[1.7] max-w-lg">
            <p>{profile.subHeadline}</p>
            <p>
              {profile.ctaDescriptionNormal}{" "}
              <strong className="font-semibold text-[#26231F]">
                {profile.ctaDescriptionBold}
              </strong>
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#2B2824] text-[#FAF8F5] text-sm font-semibold shadow-[0_3px_0_#141210] hover:translate-y-0.5 hover:shadow-[0_1px_0_#141210] transition-all"
            >
              Get in touch <ArrowRight className="w-4 h-4" />
            </Link>

            <ResumePreviewButton cvUrl={profile.cvUrl} />
          </div>
        </div>

        {/* Right column: Portrait Card */}
        <div className="md:col-span-5 flex justify-center md:justify-end">
          <div className="w-full max-w-[320px] p-3 pb-4 rounded-[28px] bg-white border border-[#E6DFD3] shadow-[0_12px_32px_-12px_rgba(43,40,36,0.12)] rotate-1 hover:rotate-0 transition-transform duration-300">
            <div className="aspect-[4/4.3] rounded-[20px] overflow-hidden bg-[#EAE5DC]">
              {!imgError ? (
                <img
                  src={profile.heroImage}
                  alt={profile.name}
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover object-top -scale-x-100"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-xs text-[#7A746B] space-y-1">
                  <span className="font-semibold text-[#26231F]">No image found</span>
                  <span>public{profile.heroImage}</span>
                </div>
              )}
            </div>

            <div className="pt-3 px-1.5 flex items-center justify-between text-xs text-[#6E685F]">
              <span className="inline-flex items-center gap-1 font-medium">
                <MapPin className="w-3.5 h-3.5 text-[#9C9386]" />
                {profile.location}
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Available
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 2. STATS BAR ================= */}
      <section aria-label="Key metrics">
        <div className="rounded-[28px] bg-white border border-[#E6DFD3] shadow-[0_8px_24px_-12px_rgba(43,40,36,0.08)] px-6 py-8 sm:px-12 sm:py-9">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-4 divide-y sm:divide-y-0 sm:divide-x divide-[#EAE5DC]">
            {stats.map((stat, idx) => (
              <div
                key={stat.label}
                className={`flex flex-col items-center justify-center text-center ${
                  idx > 0 ? "pt-6 sm:pt-0" : ""
                }`}
              >
                <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#26231F] tabular-nums">
                  {stat.value}
                </span>
                <span className="mt-2 text-[11px] sm:text-xs font-semibold tracking-[0.16em] text-[#7A746B] uppercase">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 3. SELECTED PROJECTS ================= */}
      {featuredProjects.length > 0 && (
        <section className="space-y-6 pt-6 border-t border-[#EAE5DC]">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xl font-bold tracking-tight text-[#26231F]">
              Selected Projects
            </h2>
            <Link
              to="/projects"
              className="text-sm font-medium text-[#6E6961] hover:text-[#26231F] underline underline-offset-4 decoration-[#C4B9A8] transition-colors"
            >
              View all projects →
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            {featuredProjects.map((project) => (
              <article
                key={project.id}
                className="group p-6 rounded-2xl border border-[#E6E0D6] bg-white flex flex-col justify-between space-y-5 hover:border-[#C2B7A7] hover:shadow-[0_12px_32px_-12px_rgba(43,40,36,0.08)] transition-all"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#F5F1E8] text-[#5C554B]">
                      {project.category || "Engineering"}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6E6350]">
                      <Sparkles className="w-3 h-3" /> Featured
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#26231F] leading-snug">
                    {project.title}
                  </h3>
                  <p className="text-sm text-[#5C574F] leading-relaxed line-clamp-3">
                    {project.description}
                  </p>
                </div>

                <div className="space-y-4 pt-3 border-t border-[#F0ECE3]">
                  <div className="flex flex-wrap gap-1.5">
                    {project.techStack.slice(0, 5).map((tech) => (
                      <span
                        key={tech}
                        className="text-xs px-2.5 py-0.5 rounded-lg bg-[#FAF8F5] text-[#4A453E] font-medium border border-[#EAE3D5]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-4 text-xs font-semibold">
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[#3D3A36] hover:text-[#26231F] underline underline-offset-4 decoration-[#C4B9A8]"
                      >
                        <Code2 className="w-3.5 h-3.5 text-[#7A746B]" />
                        Source
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#8A847A]" />
                      </a>
                    )}
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[#3D3A36] hover:text-[#26231F] underline underline-offset-4 decoration-[#C4B9A8]"
                      >
                        Live Demo
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#8A847A]" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* ================= 4. TECH STACK ================= */}
      <section className="space-y-6 pt-6 border-t border-[#EAE5DC]">
        <div className="flex items-baseline justify-between">
          <h2 className="text-xl font-bold tracking-tight text-[#26231F]">
            Tech Stack & Tools
          </h2>
          <Link
            to="/about"
            className="text-sm font-medium text-[#6E6961] hover:text-[#26231F] underline underline-offset-4 decoration-[#C4B9A8] transition-colors"
          >
            More about me →
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          {skills.map((group) => (
            <div
              key={group.category}
              className="p-6 rounded-2xl border border-[#E6E0D6] bg-white space-y-3.5"
            >
              <h3 className="text-sm font-bold text-[#26231F]">
                {group.category}
              </h3>
              <div className="flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="px-3 py-1 rounded-lg bg-[#F5F1E8] text-[#3D3A36] text-xs font-medium border border-[#EAE3D5]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= 5. RECENT BLOG POSTS ================= */}
      <section className="space-y-5 pt-6 border-t border-[#EAE5DC]">
        <div className="flex items-baseline justify-between">
          <h2 className="text-xl font-bold tracking-tight text-[#26231F]">
            Recent Writings
          </h2>
          <Link
            to="/blog"
            className="text-sm font-medium text-[#6E6961] hover:text-[#26231F] underline underline-offset-4 decoration-[#C4B9A8] transition-colors"
          >
            All posts →
          </Link>
        </div>

        {loading && recentPosts.length === 0 ? (
          <p className="text-sm text-[#8A847A]">Loading articles...</p>
        ) : recentPosts.length === 0 ? (
          <p className="text-sm text-[#8A847A]">No articles published yet.</p>
        ) : (
          <div className="divide-y divide-[#EAE5DC]">
            {recentPosts.map((post) => (
              <Link
                key={post._id}
                to={`/blog/${post.slug}`}
                className="group block py-4 first:pt-0"
              >
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                  <h3 className="font-semibold text-[#26231F] group-hover:underline underline-offset-4 decoration-[#9E9486]">
                    {post.title}
                  </h3>
                  <span className="text-xs text-[#8A847A] shrink-0 tabular-nums">
                    {new Date(post.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}{" "}
                    · {post.readingTime || 1} min read
                  </span>
                </div>
                <p className="text-sm text-[#5C574F] line-clamp-1 mt-1">
                  {post.summary}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* ================= 6. SOCIAL LINKS ================= */}
      <section className="pt-6 border-t border-[#EAE5DC] flex flex-wrap items-center justify-between gap-4">
        <span className="text-sm font-semibold text-[#26231F]">
          Let's connect:
        </span>
        <div className="flex flex-wrap items-center gap-6 text-sm">
          {profile.socials.map((social) => (
            <a
              key={social.name}
              href={social.url}
              target={social.url.startsWith("mailto:") ? undefined : "_blank"}
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#4A453E] hover:text-[#26231F] underline underline-offset-4 decoration-[#C4B9A8]"
            >
              {social.name}
              <ArrowUpRight className="w-3.5 h-3.5 text-[#8A847A]" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
};