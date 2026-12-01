import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Code2, FolderGit2, Layers, Sparkles } from 'lucide-react';
import portfolioData from '../data/portfolio.json';
import { SEOHead } from '../components/common/SEOHead';

interface ProjectItem {
  id: string;
  title: string;
  category?: string;
  period?: string;
  description: string;
  highlights?: string[];
  techStack: string[];
  githubUrl?: string;
  liveUrl?: string;
  featured?: boolean;
}

const EMPTY_PROJECTS: ProjectItem[] = [];

export const ProjectsPage: React.FC = () => {
  const projects: ProjectItem[] = Array.isArray(portfolioData.projects) ? portfolioData.projects : EMPTY_PROJECTS;
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // Lấy danh sách các category duy nhất
  const categories = useMemo(() => {
    const unique = new Set<string>(['All']);
    projects.forEach((p) => {
      if (p.category) unique.add(p.category);
    });
    return Array.from(unique);
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  return (
    <div className="space-y-16">
      <SEOHead
        title="Projects"
        description="Selected software engineering projects, distributed backend systems, and open-source work."
        path="/projects"
      />

      {/* ================= 1. HEADER ================= */}
      <section className="space-y-4 pt-2">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EFE2B8]/70 text-[#26231F] text-xs font-semibold">
          <FolderGit2 className="w-3.5 h-3.5 text-[#6E6350]" />
          Engineering Portfolio
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#26231F] leading-[1.2]">
          Things I've built & shipped.
        </h1>

        <p className="text-base text-[#5C574F] max-w-2xl leading-relaxed">
          A collection of production systems, scalable backend architectures, and open-source tools I have designed and delivered over the years.
        </p>
      </section>

      {/* ================= 2. CATEGORY FILTER TABS ================= */}
      {categories.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 border-b border-[#EAE5DC] pb-5">
          {categories.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#2B2824] text-[#FAF8F5] shadow-xs'
                    : 'bg-white text-[#5C574F] border border-[#E6E0D6] hover:border-[#B8AD9E] hover:text-[#26231F]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      )}

      {/* ================= 3. PROJECTS GRID ================= */}
      {filteredProjects.length === 0 ? (
        <div className="p-10 rounded-2xl border border-dashed border-[#D5CEC2] bg-white/60 text-center space-y-2">
          <Layers className="w-6 h-6 text-[#8A847A] mx-auto" />
          <p className="text-sm font-medium text-[#26231F]">No projects found in this category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredProjects.map((project) => (
            <article
              key={project.id}
              className="group p-6 sm:p-7 rounded-2xl border border-[#E6E0D6] bg-white flex flex-col justify-between space-y-6 hover:border-[#C2B7A7] hover:shadow-[0_12px_32px_-12px_rgba(43,40,36,0.08)] transition-all"
            >
              <div className="space-y-4">
                {/* Top meta: Category + Period + Featured Badge */}
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    {project.category && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F5F1E8] text-[#5C554B] font-semibold">
                        {project.category}
                      </span>
                    )}
                    {project.period && <span className="text-[#8A847A] tabular-nums">{project.period}</span>}
                  </div>

                  {project.featured && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EFE2B8]/80 text-[#26231F] font-semibold">
                      <Sparkles className="w-3 h-3" /> Featured
                    </span>
                  )}
                </div>

                {/* Title & Description */}
                <div className="space-y-2">
                  <h2 className="text-lg font-bold text-[#26231F] group-hover:text-black leading-snug">
                    {project.title}
                  </h2>
                  <p className="text-sm text-[#5C574F] leading-relaxed">{project.description}</p>
                </div>

                {/* Key Highlights */}
                {project.highlights && project.highlights.length > 0 && (
                  <ul className="space-y-1.5 text-xs text-[#6E685F] list-disc pl-4 marker:text-[#B5AA99]">
                    {project.highlights.map((item, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Footer: Tech Stack + Links */}
              <div className="space-y-4 pt-4 border-t border-[#F0ECE3]">
                <div className="flex flex-wrap gap-1.5">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="text-xs px-2.5 py-1 rounded-lg bg-[#FAF8F5] text-[#3D3A36] font-medium border border-[#EAE3D5]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-5 text-xs font-semibold">
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-[#3D3A36] hover:text-[#26231F] underline underline-offset-4 decoration-[#C4B9A8] hover:decoration-[#26231F] transition-colors"
                    >
                      <Code2 className="w-3.5 h-3.5 text-[#7A746B]" />
                      Source Code
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#8A847A]" />
                    </a>
                  )}

                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-[#3D3A36] hover:text-[#26231F] underline underline-offset-4 decoration-[#C4B9A8] hover:decoration-[#26231F] transition-colors"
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
      )}

      {/* ================= 4. BOTTOM CTA ================= */}
      <section className="p-8 rounded-3xl bg-[#EFE2B8]/65 border border-[#E2D4A7] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-[#26231F]">Have a system or product in mind?</h2>
          <p className="text-sm text-[#4A453E]">
            Let's talk about architecture, scalability, and how we can bring it to production.
          </p>
        </div>
        <Link
          to="/contact"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#2B2824] text-[#FAF8F5] text-sm font-semibold shrink-0 hover:bg-[#1A1815] transition-colors"
        >
          Start a conversation <ArrowRight className="w-4 h-4" />
        </Link>
      </section>
    </div>
  );
};
