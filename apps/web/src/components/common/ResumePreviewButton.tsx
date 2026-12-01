import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, FileText, Loader2 } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface ResumePreviewButtonProps {
  cvUrl: string;
}

type TooltipPlacement = 'right' | 'top';

export const ResumePreviewButton: React.FC<ResumePreviewButtonProps> = ({ cvUrl }) => {
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);
  const [placement, setPlacement] = useState<TooltipPlacement>('right');

  const containerRef = useRef<HTMLDivElement>(null);

  // Render trang 1 của PDF thành ảnh PNG sắc nét
  useEffect(() => {
    let isCancelled = false;

    const renderFirstPageToImage = async (): Promise<void> => {
      try {
        setLoading(true);
        setError(false);

        const loadingTask = pdfjsLib.getDocument({ url: cvUrl || '/cv.pdf' });
        const pdf = await loadingTask.promise;
        const page = await pdf.getPage(1);

        const viewport = page.getViewport({ scale: 2.0 });
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');

        if (!context) {
          throw new Error('Canvas context unavailable');
        }

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        await page.render({
          canvasContext: context,
          viewport,
          canvas,
        }).promise;

        if (!isCancelled) {
          setPreviewDataUrl(canvas.toDataURL('image/png'));
          setLoading(false);
        }
      } catch {
        if (!isCancelled) {
          setError(true);
          setLoading(false);
        }
      }
    };

    renderFirstPageToImage();

    return () => {
      isCancelled = true;
    };
  }, [cvUrl]);

  // Tính toán vị trí hiển thị dựa theo kích thước màn hình thực tế khi hover
  const updatePlacement = (): void => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const tooltipWidth = 285;
    const spaceOnRight = window.innerWidth - rect.right;

    // Nếu bên phải nút còn trống >= 300px -> bung sang bên phải
    // Nếu màn hình hẹp (mobile/tablet nhỏ) -> bung lên phía trên
    if (spaceOnRight >= tooltipWidth + 24) {
      setPlacement('right');
    } else {
      setPlacement('top');
    }
  };

  useEffect(() => {
    updatePlacement();
    window.addEventListener('resize', updatePlacement, { passive: true });
    return () => window.removeEventListener('resize', updatePlacement);
  }, []);

  const isRight = placement === 'right';

  return (
    <div
      ref={containerRef}
      onMouseEnter={updatePlacement}
      className="relative inline-block group"
    >
      {/* Nút chính */}
      <a
        href={cvUrl}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white text-[#26231F] text-sm font-semibold border border-[#2B2824] shadow-[0_3px_0_#2B2824] hover:translate-y-0.5 hover:shadow-[0_1px_0_#2B2824] transition-all"
      >
        <FileText className="w-4 h-4 text-[#5C564E]" />
        Resume / CV
      </a>

      {/* Thẻ Preview CV A4 tự động đổi hướng (Right trên Desktop / Top trên màn hình nhỏ) */}
      <a
        href={cvUrl}
        target="_blank"
        rel="noreferrer"
        aria-label="Open full resume PDF"
        className={`hidden sm:block absolute z-50 w-[275px] p-2 rounded-2xl bg-[#26231F] shadow-[0_24px_48px_-12px_rgba(20,18,16,0.45)] border border-[#3D3832] opacity-0 invisible scale-95 transition-all duration-200 ease-out ${
          isRight
            ? 'left-full top-1/2 -translate-y-1/2 ml-4 -translate-x-2 group-hover:translate-x-0 origin-left'
            : 'bottom-full left-1/2 -translate-x-1/2 mb-4 translate-y-2 group-hover:translate-y-0 origin-bottom'
        } group-hover:opacity-100 group-hover:visible group-hover:scale-100`}
      >
        {/* Vùng đệm tàng hình giúp rê chuột từ nút sang thẻ CV không bị tắt mất hover */}
        {isRight ? (
          <div className="absolute -left-5 top-0 bottom-0 w-5 bg-transparent" />
        ) : (
          <div className="absolute -bottom-5 left-0 right-0 h-5 bg-transparent" />
        )}

        <div className="aspect-[1/1.414] w-full rounded-xl overflow-hidden bg-white relative flex items-center justify-center">
          {loading && (
            <div className="flex flex-col items-center gap-2 text-xs text-[#6E685F]">
              <Loader2 className="w-5 h-5 animate-spin text-[#26231F]" />
              <span>Đang tải preview...</span>
            </div>
          )}

          {!loading && previewDataUrl && (
            <img
              src={previewDataUrl}
              alt="CV Preview"
              className="w-full h-full object-cover object-top"
            />
          )}

          {!loading && error && (
            <div className="p-5 text-center text-xs text-[#6E685F] space-y-1">
              <p className="font-semibold text-[#26231F]">Không đọc được file PDF</p>
              <p>Kiểm tra lại file tại public{cvUrl}</p>
            </div>
          )}
        </div>

        <div className="pt-2 pb-1 px-2 flex items-center justify-center gap-1.5 text-xs font-medium text-[#FAF8F5]">
          <span>Click to view full resume</span>
          <ExternalLink className="w-3.5 h-3.5 text-[#C4B9A8]" />
        </div>

        {/* Mũi tên chỉ hướng tương ứng */}
        {isRight ? (
          <div className="w-3 h-3 bg-[#26231F] border-l border-b border-[#3D3832] rotate-45 absolute top-1/2 -translate-y-1/2 -left-1.5" />
        ) : (
          <div className="w-3 h-3 bg-[#26231F] border-r border-b border-[#3D3832] rotate-45 absolute -bottom-1.5 left-1/2 -translate-x-1/2" />
        )}
      </a>
    </div>
  );
};