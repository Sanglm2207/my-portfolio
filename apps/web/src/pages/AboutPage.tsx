// apps/web/src/pages/AboutPage.tsx
import React from 'react';
import portfolioData from '../data/portfolio.json';

export const AboutPage: React.FC = () => {
  const { profile, experiences } = portfolioData;

  return (
    <div className="space-y-12 max-w-2xl">
      <section className="space-y-4">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Về bản thân</h1>
        <p className="text-zinc-600 leading-relaxed">{profile.bio}</p>
        <p className="text-sm text-zinc-500">Địa điểm: {profile.location}</p>
      </section>

      <section className="space-y-6">
        <h2 className="text-xl font-semibold text-zinc-900">Kinh nghiệm làm việc</h2>
        <div className="space-y-6 border-l-2 border-zinc-200 pl-6">
          {experiences.map((exp) => (
            <div key={exp.id} className="space-y-1 relative">
              <span className="w-2.5 h-2.5 rounded-full bg-zinc-900 absolute -left-[29px] top-1.5" />
              <div className="text-xs font-medium text-zinc-400">{exp.period}</div>
              <h3 className="font-semibold text-zinc-900">
                {exp.role} · <span className="text-zinc-600 font-normal">{exp.company}</span>
              </h3>
              <p className="text-sm text-zinc-600 leading-relaxed">{exp.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};