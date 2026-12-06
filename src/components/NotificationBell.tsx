import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUnreadNotificationCount, listNotifications, markNotificationRead, markAllNotificationsRead, type UserNotification } from '../services/platform-service';

export function NotificationBell() {
  const [count, setCount] = useState(0);
  const [items, setItems] = useState<UserNotification[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const refreshCount = () => { getUnreadNotificationCount().then((result) => setCount(result.count)).catch(() => {}); };
  useEffect(() => { refreshCount(); }, []);
  useEffect(() => {
    if (!open) return;
    setLoading(true);
    listNotifications().then(setItems).catch(() => setItems([])).finally(() => setLoading(false));
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => { if (!rootRef.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  async function openNotification(item: UserNotification) {
    if (!item.readAt) {
      await markNotificationRead(item.id).catch(() => {});
      setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, readAt: new Date().toISOString() } : entry));
      refreshCount();
    }
    setOpen(false);
    if (item.href) navigate(item.href);
  }
  async function markAllRead() {
    await markAllNotificationsRead().catch(() => {});
    setItems((current) => current.map((item) => ({ ...item, readAt: new Date().toISOString() })));
    setCount(0);
  }

  return (
    <div className="relative" ref={rootRef}>
      <button type="button" aria-label={`Notifications${count ? `, ${count} unread` : ''}`} aria-expanded={open} onClick={() => setOpen((value) => !value)} className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 transition hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></svg>
        {count > 0 && <span className="absolute -end-1 -top-1 min-w-5 rounded-full bg-red-600 px-1 text-[10px] font-bold leading-5 text-white">{count > 99 ? '99+' : count}</span>}
      </button>
      {open && <div className="absolute end-0 top-12 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3"><h2 className="text-sm font-semibold text-gray-900">Notifications</h2><button type="button" onClick={() => void markAllRead()} disabled={!count} className="text-xs font-medium text-brand-600 hover:text-brand-700 disabled:text-gray-400">Mark all read</button></div>
        <div className="max-h-96 overflow-y-auto">
          {loading ? <p className="px-4 py-8 text-center text-sm text-gray-500">Loading notifications…</p> : items.length === 0 ? <p className="px-4 py-8 text-center text-sm text-gray-500">You’re all caught up.</p> : items.map((item) => <button key={item.id} type="button" onClick={() => void openNotification(item)} className={`block w-full border-b border-gray-100 px-4 py-3 text-start transition hover:bg-gray-50 ${item.readAt ? 'bg-white' : 'bg-brand-50/40'}`}><span className="flex items-start gap-2">{!item.readAt && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-600" />}<span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-gray-900">{item.title}</span><span className="mt-0.5 block text-xs leading-5 text-gray-600">{item.message}</span><span className="mt-1 block text-[11px] text-gray-400">{new Date(item.createdAt).toLocaleString()}</span></span></span></button>)}
        </div>
      </div>}
    </div>
  );
}
