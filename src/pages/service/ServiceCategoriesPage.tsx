import React, { useState } from 'react';
import { Clock, Edit2, Plus, ShieldCheck, Wrench } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { ServiceCategory } from '../../types';
import { Badge, Modal, PageToolbar } from '../../components/common/UIPrimitives';
import { formatINR } from '../../utils/formatters';

export const ServiceCategoriesPage: React.FC = () => {
  const { serviceCategories, addServiceCategory, updateServiceCategory } = useAppStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ServiceCategory | null>(null);

  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [minCost, setMinCost] = useState('1000');
  const [maxCost, setMaxCost] = useState('5000');
  const [duration, setDuration] = useState('2 Hours');
  const [warranty, setWarranty] = useState('90');

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDesc('');
    setMinCost('1000');
    setMaxCost('5000');
    setDuration('2–4 Hours');
    setWarranty('90');
    setModalOpen(true);
  };

  const openEdit = (cat: ServiceCategory) => {
    setEditing(cat);
    setName(cat.name);
    setDesc(cat.description);
    setMinCost(String(cat.estimatedMinCost));
    setMaxCost(String(cat.estimatedMaxCost));
    setDuration(cat.estimatedDuration);
    setWarranty(String(cat.warrantyDays));
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: name.trim(),
      description: desc.trim(),
      estimatedMinCost: Number(minCost) || 500,
      estimatedMaxCost: Number(maxCost) || 3000,
      estimatedDuration: duration.trim(),
      warrantyDays: Number(warranty) || 30,
      active: editing ? editing.active : true,
    };
    if (editing) {
      updateServiceCategory(editing.id, payload);
      toast.success('Service category updated');
    } else {
      addServiceCategory(payload);
      toast.success('Service category added');
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-3">
      <PageToolbar
        title="Service & Repair Categories"
        subtitle={`${serviceCategories.length} repair categories used by the AI assistant for instant demo cost estimates`}
        actions={
          <button
            onClick={openCreate}
            className="px-3 py-1.5 rounded bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium flex items-center gap-1"
          >
            <Plus className="h-3.5 w-3.5" /> Add Category
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {serviceCategories.map((c) => (
          <div
            key={c.id}
            className="p-3 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between gap-2 text-xs"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold flex items-center gap-1.5">
                  <Wrench className="h-3.5 w-3.5 text-amber-600" />
                  {c.name}
                </span>
                <button
                  onClick={() => openEdit(c)}
                  className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{c.description}</p>
            </div>
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-1.5">
              <span className="font-bold tabular-nums text-blue-700 dark:text-blue-300">
                {formatINR(c.estimatedMinCost)} – {formatINR(c.estimatedMaxCost)}
              </span>
              <div className="flex items-center gap-1">
                <Badge tone="neutral">
                  <Clock className="h-3 w-3" /> {c.estimatedDuration}
                </Badge>
                <Badge tone="green">
                  <ShieldCheck className="h-3 w-3" /> {c.warrantyDays}d
                </Badge>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Service Category' : 'Add Service Category'}>
        <form onSubmit={handleSave} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold mb-1">Category Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Description</label>
            <textarea
              rows={2}
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div>
              <label className="block font-semibold mb-1">Min Est (₹)</label>
              <input
                type="number"
                value={minCost}
                onChange={(e) => setMinCost(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Max Est (₹)</label>
              <input
                type="number"
                value={maxCost}
                onChange={(e) => setMaxCost(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Duration</label>
              <input
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Warranty (Days)</label>
              <input
                type="number"
                value={warranty}
                onChange={(e) => setWarranty(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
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
              Save Category
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
