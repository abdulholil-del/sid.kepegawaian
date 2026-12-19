import React from 'react';
import { X } from 'lucide-react';

export type BadgeTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

const TONE_MAP: Record<BadgeTone, string> = {
  success: 'bg-[#E8F8F0] text-[#167A45] border-[#BBEBD0]',
  warning: 'bg-[#FEF8E7] text-[#9A6700] border-[#F8DF9C]',
  danger: 'bg-[#FDECEC] text-[#C53030] border-[#F8C2C2]',
  info: 'bg-[#EEF5FC] text-[#0B4F9E] border-[#C7DDF6]',
  neutral: 'bg-slate-100 text-slate-600 border-slate-200',
};

export const StatusBadge: React.FC<{
  tone?: BadgeTone;
  children: React.ReactNode;
  className?: string;
}> = ({ tone = 'neutral', children, className = '' }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold leading-4 ${TONE_MAP[tone]} ${className}`}
  >
    {children}
  </span>
);

export const MetricCard: React.FC<{
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  iconBg?: string;
  trend?: { text: string; tone: BadgeTone };
}> = ({ title, value, subtitle, icon, iconBg = 'bg-[#EEF5FC] text-[#0B4F9E]', trend }) => (
  <div className="card-elevated p-5 flex flex-col justify-between gap-3">
    <div className="flex items-start justify-between gap-2">
      <span className="text-[13px] font-medium text-[#5B6B7C]">{title}</span>
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${iconBg}`}>
        {icon}
      </div>
    </div>
    <div>
      <div className="font-display text-[28px] font-bold text-[#1F2A37] leading-tight tabular-nums">
        {value}
      </div>
      <div className="mt-1.5 flex items-center gap-2 flex-wrap">
        {trend && <StatusBadge tone={trend.tone}>{trend.text}</StatusBadge>}
        {subtitle && <span className="text-xs text-[#5B6B7C]">{subtitle}</span>}
      </div>
    </div>
  </div>
);

export const ModalDialog: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidth?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}> = ({ open, onClose, title, subtitle, maxWidth = 'max-w-2xl', children, footer }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1528]/55 backdrop-blur-[2px] no-print">
      <div
        className={`w-full ${maxWidth} bg-white rounded-2xl shadow-2xl border border-[#E2E8F0] flex flex-col max-h-[90vh] overflow-hidden`}
      >
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#1F2A37]">{title}</h3>
            {subtitle && <p className="text-xs text-[#5B6B7C] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#5B6B7C] hover:bg-slate-100 hover:text-[#1F2A37]"
            aria-label="Tutup dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1">{children}</div>
        {footer && (
          <div className="px-6 py-4 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-end gap-2.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

/** Deterministic visual QR matrix SVG for HMAC document verification */
export const QrCodeSvg: React.FC<{ value: string; size?: number }> = ({ value, size = 72 }) => {
  const cells = 11;
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const rects: React.ReactNode[] = [];
  const isFinder = (r: number, c: number) =>
    (r < 3 && c < 3) || (r < 3 && c >= cells - 3) || (r >= cells - 3 && c < 3);

  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      let on = false;
      if (isFinder(r, c)) {
        const lr = r >= cells - 3 ? r - (cells - 3) : r;
        const lc = c >= cells - 3 ? c - (cells - 3) : c;
        on = lr === 0 || lr === 2 || lc === 0 || lc === 2 || (lr === 1 && lc === 1);
      } else {
        const bit = ((hash >>> ((r * cells + c) % 24)) ^ (r * 7 + c * 13)) & 1;
        on = bit === 1;
      }
      if (on) {
        rects.push(<rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#0B1528" />);
      }
    }
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${cells} ${cells}`}
      className="bg-white p-1 rounded border border-[#E2E8F0] shrink-0"
      aria-label={`QR Verifikasi ${value}`}
    >
      {rects}
    </svg>
  );
};
