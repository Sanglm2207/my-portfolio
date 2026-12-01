// apps/web/src/pages/ProjectsPage.tsx
import React from 'react';
import { Code2, ExternalLink } from 'lucide-react';
import portfolioData from '../data/portfolio.json';

export const ProjectsPage: React.FC = () => {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Dự án cá nhân</h1>
        <p className="text-zinc-600">Danh sách các sản phẩm và hệ thống mình đã xây dựng.</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-6">
        {portfolioData.projects.map((project) => (
          <div key={project.id} className="p-6 rounded-xl border border-zinc-200 bg-white flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <h2 className="text-lg font-semibold text-zinc-900">{project.title}</h2>
              <p className="text-sm text-zinc-600 leading-relaxed">{project.description}</p>
              <div className="flex flex-wrap gap-1.5">
                {project.techStack.map((tech) => (
                  <span key={tech} className="text-xs px-2.5 py-0.5 rounded bg-zinc-100 text-zinc-700 font-medium">
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-4 pt-2 border-t border-zinc-100 text-sm">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-zinc-600 hover:text-zinc-900"
                >
                  <Code2 className="w-4 h-4" /> Source Code
                </a>
              )}
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-zinc-600 hover:text-zinc-900"
                >
                  <ExternalLink className="w-4 h-4" /> Live Demo
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
