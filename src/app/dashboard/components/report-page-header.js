'use client';

import { useBranding } from '@/app/providers/branding-provider';

/**
 * Branded letterhead for dashboard reports (screen + print),
 * populated live from the Business Branding database table.
 */
export default function ReportPageHeader({ reportTitle, metaLines = [], className = '' }) {
  const { branding } = useBranding();
  const lines = (metaLines || []).filter(Boolean);
  const contactParts = [branding?.address, branding?.phonesLabel, branding?.email].filter(Boolean);

  return (
    <div className={`text-center border-b-2 border-slate-800 pb-3 mb-4 print:border-black print:mb-3 ${className}`}>
      {branding?.logo_url && (
        <div className="mb-1.5 flex justify-center">
          <img
            src={branding.logo_url}
            alt={branding.title}
            className="max-h-14 max-w-[180px] object-contain"
          />
        </div>
      )}
      <h1 className="text-2xl font-bold tracking-wider text-slate-900 uppercase">
        {branding?.title || 'RAUF HARDWARE STORE'}
      </h1>
      {branding?.subtitle && (
        <p className="text-xs font-semibold text-slate-600">{branding.subtitle}</p>
      )}
      {contactParts.length > 0 && (
        <p className="text-sm text-slate-600">{contactParts.join(' | ')}</p>
      )}
      {branding?.other_info && (
        <p className="text-xs text-slate-500 mt-0.5">{branding.other_info}</p>
      )}
      <div className="mt-2 py-1.5 bg-slate-900 text-white print:bg-black">
        <h2 className="text-sm sm:text-base font-bold tracking-widest uppercase px-1">{reportTitle}</h2>
      </div>
      {lines.length > 0 && (
        <div className="mt-2 text-xs text-slate-500 space-y-0.5">
          {lines.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      )}
    </div>
  );
}
