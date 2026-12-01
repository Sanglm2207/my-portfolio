import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Camera,
  Coffee,
  Compass,
  Cpu,
  GraduationCap,
  MapPin,
  Sparkles,
  X,
  Bike,
} from 'lucide-react';
import portfolioData from '../data/portfolio.json';
import { SEOHead } from '../components/common/SEOHead';

interface GalleryItem {
  id: string;
  src: string;
  caption: string;
  location: string;
  span: string;
}

const HobbyIcon: React.FC<{ name: string }> = ({ name }) => {
  switch (name) {
    case 'coffee':
      return <Coffee className="w-5 h-5 text-[#7A6B53]" />;
    case 'bike':
      return <Bike className="w-5 h-5 text-[#7A6B53]" />;
    case 'compass':
      return <Compass className="w-5 h-5 text-[#7A6B53]" />;
    default:
      return <BookOpen className="w-5 h-5 text-[#7A6B53]" />;
  }
};

export const AboutPage: React.FC = () => {
  const { profile, about, education, experiences, skills, hobbies, gallery } = portfolioData;
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const handleImageError = (id: string): void => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <div className="space-y-20">
      <SEOHead title="About" description={profile.bio} path="/about" />

      {/* ================= 1. OVERVIEW ================= */}
      <section className="space-y-6 pt-2">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EFE2B8]/70 text-[#26231F] text-xs font-semibold">
          <MapPin className="w-3.5 h-3.5 text-[#6E6350]" />
          {profile.location} · {profile.role}
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#26231F] leading-[1.25]">
          {about.headline}
        </h1>

        <div className="space-y-4 text-base text-[#4A453E] leading-[1.75] max-w-3xl">
          {about.paragraphs.map((text, index) => (
            <p key={index}>{text}</p>
          ))}
        </div>
      </section>

      {/* ================= 2. CORE STRENGTHS ================= */}
      <section className="space-y-6 pt-6 border-t border-[#EAE5DC]">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-5 h-5 text-[#8A7B63]" />
          <h2 className="text-xl font-bold tracking-tight text-[#26231F]">Core Strengths</h2>
        </div>

        <div className="grid sm:grid-cols-3 gap-5">
          {about.highlights.map((item, idx) => (
            <div
              key={item.title}
              className="p-6 rounded-2xl border border-[#E6E0D6] bg-white space-y-3 hover:border-[#C7BEB0] transition-colors"
            >
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#EFE2B8] text-xs font-bold text-[#26231F]">
                0{idx + 1}
              </span>
              <h3 className="font-bold text-[#26231F] text-base leading-snug">{item.title}</h3>
              <p className="text-sm text-[#5C574F] leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ================= 3. EXPERIENCE & EDUCATION ================= */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-6 border-t border-[#EAE5DC]">
        {/* Left column (7 cols): Work Experience */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center gap-2.5">
            <Briefcase className="w-5 h-5 text-[#8A7B63]" />
            <h2 className="text-xl font-bold tracking-tight text-[#26231F]">Work Experience</h2>
          </div>

          <div className="relative border-l-2 border-[#E2DDD4] ml-2.5 pl-6 space-y-8">
            {experiences.map((exp) => (
              <div key={exp.id} className="relative space-y-2">
                <span className="w-3 h-3 rounded-full bg-[#26231F] ring-4 ring-[#FAF8F5] absolute -left-[31px] top-1.5" />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#F3EFE6] text-[#5C554B]">
                    {exp.period}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-[#26231F]">{exp.role}</h3>
                  <p className="text-sm font-medium text-[#7A746B]">{exp.company}</p>
                </div>

                <p className="text-sm text-[#4A453E] leading-relaxed">{exp.description}</p>

                {exp.achievements && exp.achievements.length > 0 && (
                  <ul className="space-y-1.5 pt-1 text-sm text-[#5C574F] list-disc pl-4 marker:text-[#B5AA99]">
                    {exp.achievements.map((ach, i) => (
                      <li key={i} className="leading-relaxed">
                        {ach}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right column (5 cols): Education & Certifications */}
        <div className="lg:col-span-5 space-y-6">
          <div className="flex items-center gap-2.5">
            <GraduationCap className="w-5 h-5 text-[#8A7B63]" />
            <h2 className="text-xl font-bold tracking-tight text-[#26231F]">
              Education & Certifications
            </h2>
          </div>

          <div className="space-y-4">
            {education.map((edu) => (
              <div
                key={edu.id}
                className="p-5 rounded-2xl border border-[#E6E0D6] bg-white space-y-2"
              >
                <span className="text-xs font-semibold text-[#8A847A]">{edu.period}</span>
                <h3 className="font-bold text-[#26231F] text-base">{edu.degree}</h3>
                <p className="text-sm font-medium text-[#6E685F]">{edu.school}</p>
                <p className="text-sm text-[#5C574F] leading-relaxed pt-1">{edu.details}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 4. TECHNICAL SKILLS ================= */}
      <section className="space-y-6 pt-6 border-t border-[#EAE5DC]">
        <div className="flex items-center gap-2.5">
          <Cpu className="w-5 h-5 text-[#8A7B63]" />
          <h2 className="text-xl font-bold tracking-tight text-[#26231F]">Technical Skills</h2>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          {skills.map((group) => (
            <div
              key={group.category}
              className="p-6 rounded-2xl border border-[#E6E0D6] bg-white space-y-3.5"
            >
              <h3 className="text-sm font-bold text-[#26231F]">{group.category}</h3>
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

      {/* ================= 5. BEYOND THE CODE ================= */}
      <section className="space-y-6 pt-6 border-t border-[#EAE5DC]">
        <h2 className="text-xl font-bold tracking-tight text-[#26231F]">Beyond the Code</h2>

        <div className="grid sm:grid-cols-2 gap-5">
          {hobbies.map((hobby) => (
            <div
              key={hobby.title}
              className="p-5 rounded-2xl border border-[#E6E0D6] bg-white/80 flex items-start gap-4"
            >
              <div className="p-2.5 rounded-xl bg-[#F5F1E8] shrink-0">
                <HobbyIcon name={hobby.icon} />
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-sm text-[#26231F]">{hobby.title}</h3>
                <p className="text-sm text-[#5C574F] leading-relaxed">{hobby.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= 6. PHOTO ALBUM (BENTO GRID + LIGHTBOX) ================= */}
      <section className="space-y-6 pt-6 border-t border-[#EAE5DC]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Camera className="w-5 h-5 text-[#8A7B63]" />
              <h2 className="text-xl font-bold tracking-tight text-[#26231F]">Photo Album</h2>
            </div>
            <p className="text-sm text-[#6E685F]">
              Snapshots from everyday work, weekend strolls, and coastal getaways.
            </p>
          </div>
        </div>

        {/* Bento Gallery */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 auto-rows-[210px] gap-4">
          {gallery.map((photo) => {
            const isFailed = failedImages[photo.id];

            return (
              <div
                key={photo.id}
                onClick={() => !isFailed && setSelectedPhoto(photo)}
                className={`group relative rounded-2xl overflow-hidden border border-[#E6DFD3] bg-[#EFECE6] ${
                  photo.span
                } ${!isFailed ? 'cursor-zoom-in' : ''}`}
              >
                {!isFailed ? (
                  <>
                    <img
                      src={photo.src}
                      alt={photo.caption}
                      onError={() => handleImageError(photo.id)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 text-white">
                      <p className="text-sm font-medium leading-snug">{photo.caption}</p>
                      <span className="text-xs text-white/75 mt-0.5 inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {photo.location}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-xs text-[#7A746B] space-y-1">
                    <Camera className="w-5 h-5 text-[#9C9386]" />
                    <span className="font-semibold text-[#26231F]">{photo.caption}</span>
                    <code className="px-2 py-0.5 rounded bg-[#E4DDD0] text-[11px] text-[#26231F]">
                      public{photo.src}
                    </code>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ================= BOTTOM CTA ================= */}
      <section className="p-8 rounded-3xl bg-[#EFE2B8]/65 border border-[#E2D4A7] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-[#26231F]">
            Interested in working together or discussing a project?
          </h2>
          <p className="text-sm text-[#4A453E]">
            I'm always open to connecting on engineering opportunities, architecture consulting, or tech discussions.
          </p>
        </div>
        <Link
          to="/contact"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#2B2824] text-[#FAF8F5] text-sm font-semibold shrink-0 hover:bg-[#1A1815] transition-colors"
        >
          Get in touch <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

      {/* ================= LIGHTBOX MODAL ================= */}
      {selectedPhoto && (
        <div
          onClick={() => setSelectedPhoto(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full bg-[#26231F] rounded-2xl overflow-hidden shadow-2xl border border-[#3D3832]"
          >
            <button
              type="button"
              onClick={() => setSelectedPhoto(null)}
              aria-label="Close modal"
              className="absolute top-3 right-3 z-10 p-2 rounded-full bg-black/60 text-white hover:bg-black transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <img
              src={selectedPhoto.src}
              alt={selectedPhoto.caption}
              className="w-full max-h-[78vh] object-contain bg-black"
            />

            <div className="p-4 flex items-center justify-between text-sm text-[#FAF8F5]">
              <p className="font-medium">{selectedPhoto.caption}</p>
              <span className="text-xs text-[#C4B9A8] inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {selectedPhoto.location}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};