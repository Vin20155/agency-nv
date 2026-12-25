import { X } from 'lucide-react';

export function AdminModal({ open, title, onClose, children, maxWidth = 'max-w-2xl' }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-[#101828]/45 backdrop-blur-xs" onClick={onClose} />
      <div className={`relative z-10 flex max-h-[90vh] w-full ${maxWidth} flex-col overflow-hidden rounded-3xl border border-[#E5EAF0] bg-white shadow-2xl`}>
        <div className="flex items-center justify-between border-b border-[#E5EAF0] px-6 py-4">
          <h2 className="font-display text-[18px] font-semibold text-[#101828]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-[#737B87] transition hover:bg-[#F1F5F9] hover:text-[#101828]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}
