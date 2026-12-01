import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import portfolioData from '../../data/portfolio.json';

export const MainLayout: React.FC = () => {
  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/about', label: 'About' },
    { to: '/projects', label: 'Projects' },
    { to: '/blog', label: 'Blog' },
    { to: '/contact', label: 'Contact' },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 bg-zinc-50/80 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <NavLink to="/" className="font-bold text-lg tracking-tight text-zinc-900">
            {portfolioData.profile.name}
            <span className="text-zinc-400">.</span>
          </NavLink>

          <nav className="flex items-center gap-6">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${
                    isActive ? 'text-zinc-900' : 'text-zinc-500 hover:text-zinc-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-12">
        <Outlet />
      </main>

      <footer className="border-t border-zinc-200 py-8 text-center text-sm text-zinc-500">
        © {new Date().getFullYear()} {portfolioData.profile.name}. Built with React 19 & TypeScript.
      </footer>
    </div>
  );
};