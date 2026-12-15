'use client';

import { X } from 'lucide-react';

export default function MunshiPopupFrame({
  title,
  subtitle,
  accent = 'blue',
  onClose,
  style,
  children,
}) {
  const headerBg =
    accent === 'green'
      ? 'bg-[#1B7A43]'
      : accent === 'gold'
        ? 'bg-[#B45309]'
        : accent === 'slate'
          ? 'bg-[#1E293B]'
          : 'bg-[#1565C0]';

  return (
    <div
      className="munshi-popup-root munshi-chat-safe flex flex-col border border-[#CBD5E1] bg-white shadow-[0_12px_32px_rgba(15,23,42,0.18)] overflow-hidden munshi-chat-in"
      style={{ ...style, pointerEvents: 'auto' }}
      onPointerDown={(e) => e.stopPropagation()}
      role="dialog"
      aria-label={title}
    >
      <div className={`relative px-3.5 py-2.5 ${headerBg} text-white shrink-0`}>
        <div className="pr-8">
          <p className="text-sm font-bold tracking-tight">{title}</p>
          {subtitle ? (
            <p className="text-[10px] font-medium text-white/85 mt-0.5 leading-snug">{subtitle}</p>
          ) : null}
        </div>
        <button
          type="button"
          onPointerDown={onClose}
          className="absolute top-2 right-2 p-1.5 bg-black/20 hover:bg-black/30 text-white"
          aria-label="Band"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="flex-1 min-h-0 overflow-hidden flex flex-col">{children}</div>
    </div>
  );
}
