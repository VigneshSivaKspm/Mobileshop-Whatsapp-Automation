import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Edit2, Plus, ShieldCheck, Smartphone, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { Brand } from '../../types';
import { Badge, ConfirmDialog, Modal, PageToolbar } from '../../components/common/UIPrimitives';

export const BrandsPage: React.FC = () => {
  const navigate = useNavigate();
  const { brands, mobiles, addBrand, updateBrand, deleteBrand } = useAppStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Brand | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [country, setCountry] = useState('India / Global');
  const [segment, setSegment] = useState<Brand['segment']>('Mid-Range & Flagship');
  const [warrantyCenter, setWarrantyCenter] = useState('');
  const [accentColor, setAccentColor] = useState('#1d4ed8');

  const openCreate = () => {
    setEditing(null);
    setName('');
    setCountry('Global');
    setSegment('Mid-Range & Flagship');
    setWarrantyCenter('Authorised Service Hub, Coimbatore');
    setAccentColor('#1d4ed8');
    setModalOpen(true);
  };

  const openEdit = (b: Brand) => {
    setEditing(b);
    setName(b.name);
    setCountry(b.country);
    setSegment(b.segment);
    setWarrantyCenter(b.warrantyCenter);
    setAccentColor(b.accentColor);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: name.trim(),
      country: country.trim(),
      segment,
      warrantyCenter: warrantyCenter.trim(),
      active: editing ? editing.active : true,
      accentColor,
    };
    if (editing) {
      updateBrand(editing.id, payload);
      toast.success('Brand updated');
    } else {
      addBrand(payload);
      toast.success('Brand added');
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-3">
      <PageToolbar
        title="Mobile Brands Registry"
        subtitle={`${brands.length} supported smartphone brands synced with AI product knowledge database`}
        actions={
          <button
            onClick={openCreate}
            className="px-3 py-1.5 rounded bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium flex items-center gap-1"
          >
            <Plus className="h-3.5 w-3.5" /> Add Brand
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
        {brands.map((b) => {
          const modelCount = mobiles.filter((m) => m.brand === b.name).length;
          const inStockCount = mobiles.filter((m) => m.brand === b.name && m.availability === 'In Stock').length;
          return (
            <div
              key={b.id}
              className="p-3 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between gap-2.5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div
                      className="h-7 w-7 rounded text-white text-xs font-bold flex items-center justify-center"
                      style={{ backgroundColor: b.accentColor }}
                    >
                      {b.name[0]}
                    </div>
                    <div>
                      <h3 className="text-xs font-bold">{b.name}</h3>
                      <p className="text-[10px] text-slate-500">{b.country}</p>
                    </div>
                  </div>
                  <Badge tone={b.active ? 'green' : 'neutral'}>{b.active ? 'Active' : 'Hidden'}</Badge>
                </div>

                <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
                  <Badge tone="blue">{b.segment}</Badge>
                  <Badge tone="cyan">
                    <Smartphone className="h-3 w-3" /> {modelCount} Models ({inStockCount} Stock)
                  </Badge>
                </div>

                <p className="text-[11px] text-slate-500 mt-2 flex items-start gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{b.warrantyCenter}</span>
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => navigate(`/products/catalogue?brand=${encodeURIComponent(b.name)}`)}
                  className="text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline"
                >
                  View Models
                </button>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEdit(b)}
                    className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setDeleteId(b.id)}
                    className="p-1 rounded text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Brand' : 'Add Brand'}>
        <form onSubmit={handleSave} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold mb-1">Brand Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Origin Country</label>
              <input
                required
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold mb-1">Market Segment</label>
              <select
                value={segment}
                onChange={(e) => setSegment(e.target.value as Brand['segment'])}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                <option>Flagship</option>
                <option>Mid-Range & Flagship</option>
                <option>Value & Mid-Range</option>
                <option>Budget & Mid-Range</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Accent Color</label>
              <input
                type="color"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="w-full h-9 p-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold mb-1">Authorized Warranty Center</label>
            <input
              required
              value={warrantyCenter}
              onChange={(e) => setWarrantyCenter(e.target.value)}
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
              Save Brand
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            deleteBrand(deleteId);
            toast.success('Brand removed');
          }
        }}
        title="Delete Brand"
        message="Remove this brand from the brand registry?"
        confirmLabel="Delete"
        danger
      />
    </div>
  );
};
