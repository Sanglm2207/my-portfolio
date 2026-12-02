import React, { useLayoutEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import portfolioData from '../../data/portfolio.json';
import { Footer } from './Footer';

export const MainLayout: React.FC = () => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isBlogDetail =
    location.pathname.startsWith('/blog/') && location.pathname !== '/blog/new';
  const isServicesPage = location.pathname === '/services';

  const { profile } = portfolioData;

  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/about', label: 'About' },
    { to: '/projects', label: 'Projects' },
    { to: '/services', label: 'Services' },
    { to: '/blog', label: 'Blog' },
    { to: '/contact', label: 'Contact' },
  ];

  const containerWidth = isBlogDetail || isServicesPage ? 'max-w-6xl' : 'max-w-5xl';

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#26231F]">
      {/* ================= HEADER ================= */}
      <header className="sticky top-0 z-30 bg-[#FAF8F5]/85 backdrop-blur-md border-b border-[#EAE5DC]">
        <div
          className={`${containerWidth} mx-auto px-4 sm:px-6 h-16 flex items-center justify-between transition-all`}
        >
          <NavLink to="/" onClick={() => setMobileMenuOpen(false)} className="font-bold text-lg tracking-tight text-[#26231F] min-w-0 truncate">
            {profile.name}
          </NavLink>

          <nav className="hidden sm:flex items-center gap-4 md:gap-6">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded-sm text-sm transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8A7B63] ${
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

          <button
            type="button"
            className="sm:hidden inline-flex items-center justify-center w-10 h-10 -mr-2 rounded-lg text-[#26231F] hover:bg-[#F0ECE3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A7B63]"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
        {mobileMenuOpen && (
          <nav id="mobile-navigation" className="sm:hidden border-t border-[#EAE5DC] px-4 py-3">
            <div className="max-w-5xl mx-auto grid grid-cols-2 gap-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2.5 text-sm transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A7B63] ${
                      isActive ? 'bg-[#F0ECE3] font-semibold text-[#26231F]' : 'text-[#6E6961] hover:bg-[#F5F1E8] hover:text-[#26231F]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </nav>
        )}
      </header>

      {/* ================= MAIN CONTENT ================= */}
      <main className={`flex-1 min-w-0 ${isBlogDetail ? 'max-w-[1680px]' : containerWidth} w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 md:py-16`}>
        <Outlet />
      </main>

      {/* ================= FOOTER ================= */}
      <Footer containerWidth={containerWidth} />
    </div>
  );
};
