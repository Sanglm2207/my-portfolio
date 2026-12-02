import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  Mail,
  MapPin,
} from 'lucide-react';
import portfolioData from '../../data/portfolio.json';

interface FooterProps {
  containerWidth?: string;
}

export const Footer: React.FC<FooterProps> = ({ containerWidth = 'max-w-5xl' }) => {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const { profile } = portfolioData;

  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/about', label: 'About' },
    { to: '/projects', label: 'Projects' },
    { to: '/services', label: 'Services' },
    { to: '/blog', label: 'Blog' },
    { to: '/contact', label: 'Contact' },
  ];

  const handleCopyEmail = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const scrollToTop = (): void => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="mt-16 border-t border-[#E6E0D6] bg-[#F5F1E8]/60">
      <div className={`${containerWidth} mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10`}>
        {/* Top Grid: 3 Columns */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Column 1 (5 cols): Brand, Bio & Live Status */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <NavLink
                to="/"
                className="text-lg font-extrabold tracking-tight text-[#26231F]"
              >
                {profile.name}
              </NavLink>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Available
              </span>
            </div>

            <p className="text-sm text-[#5C574F] leading-relaxed max-w-sm">
              {profile.subHeadline}
            </p>

            <div className="flex items-center gap-2 text-xs text-[#7A746B] pt-1">
              <MapPin className="w-3.5 h-3.5 text-[#8A7B63]" />
              <span>{profile.location} (GMT+7)</span>
            </div>
          </div>

          {/* Column 2 (3 cols): Quick Navigation */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#8A847A]">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              {navItems.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `transition-colors ${
                        isActive
                          ? 'font-semibold text-[#26231F]'
                          : 'text-[#5C574F] hover:text-[#26231F]'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
              <li>
                <a
                  href={profile.cvUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#5C574F] hover:text-[#26231F] transition-colors"
                >
                  <FileText className="w-3.5 h-3.5 text-[#8A7B63]" />
                  Resume / CV
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3 (4 cols): Connect & Direct Contact */}
          <div className="md:col-span-4 space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#8A847A]">
              Connect
            </h3>

            {/* Quick Copy Email Box */}
            <div className="flex items-center justify-between gap-2 p-2.5 pl-3 rounded-xl bg-white border border-[#E2DDD4]">
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#26231F] hover:underline truncate"
              >
                <Mail className="w-3.5 h-3.5 text-[#8A7B63] shrink-0" />
                <span className="truncate">{profile.email}</span>
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                title="Copy email"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FAF8F5] border border-[#E2DDD4] text-[11px] font-semibold text-[#3D3A36] hover:border-[#2B2824] transition-colors shrink-0 cursor-pointer"
              >
                {copiedEmail ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-600" />
                    <span className="text-emerald-700">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 text-[#7A746B]" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            {/* Social Links */}
            <div className="flex flex-wrap gap-2 pt-1">
              {profile.socials
                .filter((s) => !s.url.startsWith('mailto:'))
                .map((social) => (
                  <a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-[#E2DDD4] text-xs font-semibold text-[#3D3A36] hover:border-[#2B2824] hover:text-[#26231F] transition-colors"
                  >
                    {social.name}
                    <ArrowUpRight className="w-3 h-3 text-[#8A847A]" />
                  </a>
                ))}
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright, Stack & Back to Top */}
        <div className="pt-6 border-t border-[#E6E0D6] flex flex-col sm:flex-row-reverse items-center justify-between gap-4 text-xs text-[#7A746B]">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span>
              © {new Date().getFullYear()}{' '}
              <strong className="font-semibold text-[#26231F]">{profile.name}</strong>. All rights reserved.
            </span>
            <span className="hidden sm:inline">·</span>
            <span>Crafted with React 19, TypeScript & Node.js</span>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E2DDD4] text-xs font-semibold text-[#3D3A36] hover:border-[#2B2824] hover:text-[#26231F] transition-colors cursor-pointer"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
