import React, { useLayoutEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

export const MainLayout: React.FC = () => {
  const location = useLocation();
  const isBlogDetail =
    location.pathname.startsWith('/blog/') && location.pathname !== '/blog/new';
  const isServicesPage = location.pathname === '/services';

  const containerWidth = isBlogDetail || isServicesPage ? 'max-w-6xl' : 'max-w-5xl';

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#26231F]">
      <Navbar containerWidth={containerWidth} />

      <main className={`flex-1 min-w-0 ${isBlogDetail ? 'max-w-[1680px]' : containerWidth} w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 md:py-16`}>
        <Outlet />
      </main>

      <Footer containerWidth={containerWidth} />
    </div>
  );
};
