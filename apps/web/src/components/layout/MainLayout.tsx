import React from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import portfolioData from '../../data/portfolio.json';
import { Footer } from './Footer';

export const MainLayout: React.FC = () => {
  const location = useLocation();
  const isBlogDetail =
    location.pathname.startsWith('/blog/') && location.pathname !== '/blog/new';

  const { profile } = portfolioData;

  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/about', label: 'About' },
    { to: '/projects', label: 'Projects' },
    { to: '/blog', label: 'Blog' },
    { to: '/contact', label: 'Contact' },
  ];

  const containerWidth = isBlogDetail ? 'max-w-6xl' : 'max-w-5xl';

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#26231F]">
      {/* ================= HEADER ================= */}
      <header className="sticky top-0 z-30 bg-[#FAF8F5]/85 backdrop-blur-md border-b border-[#EAE5DC]">
        <div
          className={`${containerWidth} mx-auto px-6 h-16 flex items-center justify-between transition-all`}
        >
          <NavLink to="/" className="font-bold text-lg tracking-tight text-[#26231F]">
            {profile.name}
          </NavLink>

          <nav className="flex items-center gap-6">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `text-sm transition-colors ${
                    isActive
                      ? 'text-[#26231F] font-semibold underline underline-offset-4 decoration-[#C4B9A8]'
                      : 'text-[#6E6961] hover:text-[#26231F]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      {/* ================= MAIN CONTENT ================= */}
      <main className={`flex-1 ${containerWidth} w-full mx-auto px-6 py-12 sm:py-16`}>
        <Outlet />
      </main>

      {/* ================= FOOTER ================= */}
      <Footer containerWidth={containerWidth} />
    </div>
  );
};