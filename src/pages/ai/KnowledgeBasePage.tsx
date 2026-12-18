import React, { useMemo, useState } from 'react';
import { BookOpen, Edit2, Plus, Power, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { KnowledgeCategory, KnowledgeEntry } from '../../types';
import { Badge, ConfirmDialog, Modal, PageToolbar } from '../../components/common/UIPrimitives';

const KB_CATEGORIES: KnowledgeCategory[] = [
  'Mobile Specifications',
  'Product Pricing',
  'Product Availability',
  'Accessories Information',
  'Repair & Service Pricing',
  'Shop Address & Hours',
  'Warranty & Returns',
  'FAQs',
  'Custom AI Instructions',
];

export const KnowledgeBasePage: React.FC = () => {
  const { knowledgeBase, addKnowledgeEntry, updateKnowledgeEntry, deleteKnowledgeEntry } = useAppStore();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<string>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<KnowledgeEntry | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<KnowledgeCategory>('FAQs');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');

  const filtered = useMemo(
    () =>
      knowledgeBase.filter((k) => {
        if (catFilter !== 'All' && k.category !== catFilter) return false;
        if (
          search.trim() &&
          !`${k.title} ${k.content} ${k.tags.join(' ')} ${k.category}`.toLowerCase().includes(search.toLowerCase())
        ) {
          return false;
        }
        return true;
      }),
    [knowledgeBase, search, catFilter]
  );

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setCategory('FAQs');
    setContent('');
    setTags('');
    setModalOpen(true);
  };

  const openEdit = (entry: KnowledgeEntry) => {
    setEditing(entry);
    setTitle(entry.title);
    setCategory(entry.category);
    setContent(entry.content);
    setTags(entry.tags.join(', '));
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: title.trim(),
      category,
      content: content.trim(),
      tags: tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      active: editing ? editing.active : true,
    };
    if (editing) {
      updateKnowledgeEntry(editing.id, payload);
      toast.success('Knowledge entry updated');
    } else {
      addKnowledgeEntry(payload);
      toast.success('Knowledge entry added to AI brain');
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-3">
      <PageToolbar
        title="AI Knowledge Base"
        subtitle="Structured store knowledge used by the simulated WhatsApp AI Assistant to answer customer queries accurately"
        actions={
          <button
            onClick={openCreate}
            className="px-3 py-1.5 rounded bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium flex items-center gap-1"
          >
            <Plus className="h-3.5 w-3.5" /> Add Knowledge Entry
          </button>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search knowledge titles, policies, tags..."
          className="w-full sm:w-72 px-3 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 outline-none"
        />
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
        >
          <option value="All">All Categories ({knowledgeBase.length})</option>
          {KB_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <Badge tone="green">{knowledgeBase.filter((k) => k.active).length} Active Entries</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {filtered.map((entry) => (
          <div
            key={entry.id}
            className={`p-3 rounded border bg-white dark:bg-slate-900 flex flex-col justify-between gap-2 ${
              entry.active
                ? 'border-slate-200 dark:border-slate-800'
                : 'border-slate-200/60 dark:border-slate-800/60 opacity-60'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                  <h3 className="text-xs font-bold">{entry.title}</h3>
                </div>
                <Badge tone={entry.active ? 'green' : 'neutral'}>
                  {entry.active ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <div className="mt-1">
                <Badge tone="blue">{entry.category}</Badge>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{entry.content}</p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex flex-wrap gap-1">
                {entry.tags.map((t) => (
                  <span
                    key={t}
                    className="px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-500"
                  >
                    #{t}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    updateKnowledgeEntry(entry.id, { active: !entry.active });
                    toast.success(entry.active ? 'Entry deactivated' : 'Entry activated');
                  }}
                  className="p-1 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                  title="Toggle Active"
                >
                  <Power className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => openEdit(entry)}
                  className="p-1 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                  title="Edit"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setDeleteId(entry.id)}
                  className="p-1 rounded border border-slate-200 dark:border-slate-700 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                  title="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Knowledge Entry' : 'Add Knowledge Entry'}
      >
        <form onSubmit={handleSave} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold mb-1">Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as KnowledgeCategory)}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              {KB_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Knowledge Content</label>
            <textarea
              required
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Keywords / Tags (comma separated)</label>
            <input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="e.g. warranty, emi, repair"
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
              Save Entry
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            deleteKnowledgeEntry(deleteId);
            toast.success('Knowledge entry deleted');
          }
        }}
        title="Delete Knowledge Entry"
        message="Are you sure you want to delete this knowledge base entry?"
        confirmLabel="Delete"
        danger
      />
    </div>
  );
};
