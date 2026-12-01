import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export const BackToTopButton: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = (): void => {
      setVisible(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = (): void => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      title="Lên đầu trang"
      className="fixed bottom-4 left-4 sm:bottom-8 sm:left-8 z-40 p-3 rounded-full bg-zinc-900 text-white shadow-lg hover:bg-zinc-700 hover:-translate-y-0.5 transition-all cursor-pointer"
    >
      <ArrowUp className="w-5 h-5" />
    </button>
  );
};
