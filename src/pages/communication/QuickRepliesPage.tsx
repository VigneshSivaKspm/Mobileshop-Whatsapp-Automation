import React, { useState } from 'react';
import { Copy, Plus, Trash2, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { LanguageOption } from '../../types';
import { Badge, Modal, PageToolbar } from '../../components/common/UIPrimitives';

export const QuickRepliesPage: React.FC = () => {
  const { quickReplies, addQuickReply, deleteQuickReply } = useAppStore();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [shortcut, setShortcut] = useState('/');
  const [category, setCategory] = useState('Sales');
  const [language, setLanguage] = useState<LanguageOption>('English');
  const [content, setContent] = useState('');

  const filtered = quickReplies.filter((q) =>
    `${q.title} ${q.shortcut} ${q.category} ${q.content}`.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    addQuickReply({
      title: title.trim(),
      shortcut: shortcut.startsWith('/') ? shortcut.trim() : `/${shortcut.trim()}`,
      category,
      language,
      content: content.trim(),
    });
    toast.success('Quick reply added');
    setModalOpen(false);
    setTitle('');
    setShortcut('/');
    setContent('');
  };

  return (
    <div className="space-y-3">
      <PageToolbar
        title="Quick Replies Library"
        subtitle="Instant /shortcut snippets for staff inside WhatsApp Business Inbox"
        actions={
          <button
            onClick={() => setModalOpen(true)}
            className="px-3 py-1.5 rounded bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium flex items-center gap-1"
          >
            <Plus className="h-3.5 w-3.5" /> Add Quick Reply
          </button>
        }
      />

      <div className="flex items-center gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search quick replies or /shortcuts..."
          className="w-full max-w-sm px-3 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 outline-none"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {filtered.map((qr) => (
          <div
            key={qr.id}
            className="p-3 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between gap-2"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold flex items-center gap-1.5">
                  <Zap className="h-3.5 w-3.5 text-amber-500" />
                  {qr.title}
                </span>
                <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-blue-700 dark:text-blue-300">
                  {qr.shortcut}
                </span>
              </div>
              <div className="flex items-center gap-1.5 mt-1.5">
                <Badge tone="neutral">{qr.category}</Badge>
                <Badge tone="cyan">{qr.language}</Badge>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{qr.content}</p>
            </div>
            <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(qr.content);
                  toast.success('Copied to clipboard');
                }}
                className="px-2 py-1 rounded text-[11px] border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1"
              >
                <Copy className="h-3 w-3" /> Copy
              </button>
              <button
                onClick={() => {
                  deleteQuickReply(qr.id);
                  toast.success('Quick reply deleted');
                }}
                className="p-1 rounded text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Quick Reply" maxWidth="max-w-md">
        <form onSubmit={handleSave} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold mb-1">Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              placeholder="e.g. Weekend Offer Note"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block font-semibold mb-1">Shortcut</label>
              <input
                required
                value={shortcut}
                onChange={(e) => setShortcut(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                <option>Greeting</option>
                <option>Sales</option>
                <option>Service</option>
                <option>Store Info</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageOption)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                <option value="English">English</option>
                <option value="Tanglish">Tanglish</option>
                <option value="Tamil">Tamil</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block font-semibold mb-1">Message Content</label>
            <textarea
              required
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700"
            >
              Cancel
            </button>
            <button type="submit" className="px-3 py-1.5 rounded bg-blue-700 text-white font-medium">
              Save Quick Reply
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
