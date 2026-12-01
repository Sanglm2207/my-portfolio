import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Code2, Mail } from 'lucide-react';
import portfolioData from '../data/portfolio.json';

export const HomePage: React.FC = () => {
  const { profile, skills, projects } = portfolioData;
  const featuredProjects = projects.filter((p) => p.featured);

  return (
    <div className="space-y-20">
      {/* Hero Section */}
      <section className="space-y-6 pt-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          {profile.availability}
        </div>

        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-zinc-900 leading-tight">
          Xin chào, mình là {profile.name}. <br />
          <span className="text-zinc-500">{profile.role}.</span>
        </h1>

        <p className="text-lg text-zinc-600 max-w-2xl leading-relaxed">{profile.tagline}</p>

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-zinc-900 text-white text-sm font-medium hover:bg-zinc-800 transition-colors"
          >
            Xem Dự Án <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-zinc-300 bg-white text-zinc-700 text-sm font-medium hover:bg-zinc-100 transition-colors"
          >
            <Mail className="w-4 h-4" /> Liên Hệ
          </Link>
        </div>
      </section>

      {/* Tech Stack */}
      <section className="space-y-6">
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900">Công nghệ sử dụng</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {skills.map((group) => (
            <div key={group.category} className="p-5 rounded-xl border border-zinc-200 bg-white space-y-3">
              <h3 className="text-sm font-semibold text-zinc-900">{group.category}</h3>
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <span key={item} className="px-2.5 py-1 rounded-md bg-zinc-100 text-zinc-700 text-xs font-medium">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Projects */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900">Dự án nổi bật</h2>
          <Link to="/projects" className="text-sm text-zinc-500 hover:text-zinc-900 inline-flex items-center gap-1">
            Tất cả dự án <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          {featuredProjects.map((project) => (
            <div
              key={project.id}
              className="p-6 rounded-xl border border-zinc-200 bg-white flex flex-col justify-between space-y-4 hover:border-zinc-300 transition-colors"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-zinc-900 font-semibold">
                  <Code2 className="w-4 h-4 text-zinc-400" />
                  <h3>{project.title}</h3>
                </div>
                <p className="text-sm text-zinc-600 leading-relaxed">{project.description}</p>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-2">
                {project.techStack.map((tech) => (
                  <span key={tech} className="text-xs px-2 py-0.5 rounded bg-zinc-100 text-zinc-600">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};