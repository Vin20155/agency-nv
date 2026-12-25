import { Inbox } from 'lucide-react';

export function AdminEmptyState({ title = 'No Data Found', description = 'There are no records to display yet.' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF4FF] text-[#2786E8]">
        <Inbox className="h-6 w-6" />
      </div>
      <div className="mt-3 font-display text-[15px] font-semibold text-[#101828]">{title}</div>
      {description && (
        <p className="mt-1 max-w-xs text-[13px] text-[#737B87]">{description}</p>
      )}
    </div>
  );
}
