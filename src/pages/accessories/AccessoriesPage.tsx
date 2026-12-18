import React, { useMemo, useState } from 'react';
import { Edit2, Headphones, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { AccessoryCategory, AccessoryProduct, AvailabilityStatus } from '../../types';
import {
  AvailabilityBadge,
  Badge,
  ConfirmDialog,
  Modal,
  PageToolbar,
  PaginationBar,
} from '../../components/common/UIPrimitives';
import { formatINR, makeAccessorySvg } from '../../utils/formatters';

const ACC_CATEGORIES: AccessoryCategory[] = [
  'Chargers',
  'Charging Cables',
  'Earphones',
  'Headphones',
  'Bluetooth Accessories',
  'Power Banks',
  'Mobile Cases',
  'Tempered Glass',
  'Smartwatches',
  'Other Mobile Accessories',
];

export const AccessoriesPage: React.FC<{ viewMode?: 'categories' | 'products' | 'pricing' }> = ({
  viewMode = 'products',
}) => {
  const { accessories, addAccessory, updateAccessory, deleteAccessory } = useAppStore();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [availFilter, setAvailFilter] = useState('All');
  const [page, setPage] = useState(1);
  const pageSize = 12;

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AccessoryProduct | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [fName, setFName] = useState('');
  const [fCategory, setFCategory] = useState<AccessoryCategory>('Chargers');
  const [fBrand, setFBrand] = useState('');
  const [fCompat, setFCompat] = useState('All Smartphones');
  const [fDesc, setFDesc] = useState('');
  const [fSelling, setFSelling] = useState('1499');
  const [fOffer, setFOffer] = useState('1199');
  const [fAvail, setFAvail] = useState<AvailabilityStatus>('In Stock');
  const [fWarranty, setFWarranty] = useState('6 Months Warranty');

  const filtered = useMemo(
    () =>
      accessories.filter((a) => {
        if (catFilter !== 'All' && a.category !== catFilter) return false;
        if (availFilter !== 'All' && a.availability !== availFilter) return false;
        if (
          search.trim() &&
          !`${a.name} ${a.brand} ${a.category} ${a.compatibleModels.join(' ')}`
            .toLowerCase()
            .includes(search.toLowerCase())
        ) {
          return false;
        }
        return true;
      }),
    [accessories, catFilter, availFilter, search]
  );

  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const openCreate = () => {
    setEditing(null);
    setFName('');
    setFCategory('Chargers');
    setFBrand('Samsung');
    setFCompat('Galaxy S24, Galaxy A55');
    setFDesc('');
    setFSelling('1499');
    setFOffer('1199');
    setFAvail('In Stock');
    setFWarranty('6 Months Warranty');
    setModalOpen(true);
  };

  const openEdit = (a: AccessoryProduct) => {
    setEditing(a);
    setFName(a.name);
    setFCategory(a.category);
    setFBrand(a.brand);
    setFCompat(a.compatibleModels.join(', '));
    setFDesc(a.description);
    setFSelling(String(a.sellingPrice));
    setFOffer(String(a.offerPrice));
    setFAvail(a.availability);
    setFWarranty(a.warranty);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Omit<AccessoryProduct, 'id'> = {
      name: fName.trim(),
      category: fCategory,
      brand: fBrand.trim(),
      image: editing?.image ?? makeAccessorySvg(fName.trim(), fCategory),
      compatibleModels: fCompat.split(',').map((s) => s.trim()).filter(Boolean),
      description: fDesc.trim() || `${fBrand} ${fName} (Demo Accessory)`,
      sellingPrice: Number(fSelling) || 0,
      offerPrice: Number(fOffer) || 0,
      availability: fAvail,
      warranty: fWarranty.trim(),
    };
    if (editing) {
      updateAccessory(editing.id, payload);
      toast.success('Accessory updated');
    } else {
      addAccessory(payload);
      toast.success('Accessory added');
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-3">
      <PageToolbar
        title={
          viewMode === 'categories'
            ? 'Accessory Categories'
            : viewMode === 'pricing'
              ? 'Accessories Pricing & Availability'
              : 'Mobile Accessories Database'
        }
        subtitle={`${accessories.length} accessories available for AI cross-sell recommendations in WhatsApp conversations`}
        actions={
          <button
            onClick={openCreate}
            className="px-3 py-1.5 rounded bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium flex items-center gap-1"
          >
            <Plus className="h-3.5 w-3.5" /> Add Accessory
          </button>
        }
      />

      {viewMode === 'categories' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
          {ACC_CATEGORIES.map((cat) => {
            const items = accessories.filter((a) => a.category === cat);
            const inStock = items.filter((a) => a.availability === 'In Stock').length;
            return (
              <div
                key={cat}
                onClick={() => setCatFilter(cat)}
                className="p-3 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold flex items-center gap-1.5">
                    <Headphones className="h-3.5 w-3.5 text-blue-600" /> {cat}
                  </span>
                  <Badge tone="blue">{items.length} items</Badge>
                </div>
                <p className="text-[11px] text-slate-500">{inStock} In Stock • AI Cross-Sell Ready</p>
                <div className="text-[11px] text-slate-600 dark:text-slate-300 space-y-0.5">
                  {items.slice(0, 2).map((i) => (
                    <p key={i.id} className="truncate">
                      • {i.name} ({formatINR(i.offerPrice)})
                    </p>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2 p-2.5 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search accessory, brand, compatible mobile..."
              className="w-full sm:w-64 px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none"
            />
            <select
              value={catFilter}
              onChange={(e) => {
                setCatFilter(e.target.value);
                setPage(1);
              }}
              className="px-2 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              <option value="All">All Categories</option>
              {ACC_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={availFilter}
              onChange={(e) => {
                setAvailFilter(e.target.value);
                setPage(1);
              }}
              className="px-2 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              <option value="All">All Availability</option>
              <option>In Stock</option>
              <option>Limited Stock</option>
              <option>Out of Stock</option>
            </select>
          </div>

          <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
                  <tr>
                    <th className="px-3 py-2">Accessory</th>
                    <th className="px-3 py-2">Category</th>
                    <th className="px-3 py-2">Compatible Mobiles</th>
                    <th className="px-3 py-2">MRP / Offer</th>
                    <th className="px-3 py-2">Availability</th>
                    <th className="px-3 py-2">Warranty</th>
                    <th className="px-3 py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {paged.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <img
                            src={a.image}
                            alt={a.name}
                            className="h-8 w-8 rounded border border-slate-200 bg-slate-50 shrink-0"
                          />
                          <div>
                            <p className="font-semibold">{a.name}</p>
                            <p className="text-[10px] text-slate-400">
                              {a.brand} • {a.id}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2">
                        <Badge tone="blue">{a.category}</Badge>
                      </td>
                      <td className="px-3 py-2 max-w-52 truncate text-[11px] text-slate-600 dark:text-slate-300">
                        {a.compatibleModels.join(', ')}
                      </td>
                      <td className="px-3 py-2 tabular-nums">
                        <span className="font-bold text-blue-700 dark:text-blue-300">
                          {formatINR(a.offerPrice)}
                        </span>
                        <span className="text-[10px] text-slate-400 line-through block">
                          {formatINR(a.sellingPrice)}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        {viewMode === 'pricing' ? (
                          <select
                            value={a.availability}
                            onChange={(e) => {
                              updateAccessory(a.id, { availability: e.target.value as AvailabilityStatus });
                              toast.success('Availability updated');
                            }}
                            className="px-1.5 py-1 rounded text-[11px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                          >
                            <option>In Stock</option>
                            <option>Limited Stock</option>
                            <option>Out of Stock</option>
                          </select>
                        ) : (
                          <AvailabilityBadge status={a.availability} />
                        )}
                      </td>
                      <td className="px-3 py-2 text-[11px]">{a.warranty}</td>
                      <td className="px-3 py-2 text-right whitespace-nowrap">
                        <button
                          onClick={() => openEdit(a)}
                          className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteId(a.id)}
                          className="p-1 rounded text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <PaginationBar
              page={page}
              totalPages={Math.max(1, Math.ceil(filtered.length / pageSize))}
              totalItems={filtered.length}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          </div>
        </>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Accessory' : 'Add Accessory'}>
        <form onSubmit={handleSave} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold mb-1">Accessory Name</label>
              <input
                required
                value={fName}
                onChange={(e) => setFName(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Category</label>
              <select
                value={fCategory}
                onChange={(e) => setFCategory(e.target.value as AccessoryCategory)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                {ACC_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block font-semibold mb-1">Brand</label>
              <input
                required
                value={fBrand}
                onChange={(e) => setFBrand(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">MRP (₹)</label>
              <input
                type="number"
                required
                value={fSelling}
                onChange={(e) => setFSelling(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Offer Price (₹)</label>
              <input
                type="number"
                required
                value={fOffer}
                onChange={(e) => setFOffer(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold mb-1">Availability</label>
              <select
                value={fAvail}
                onChange={(e) => setFAvail(e.target.value as AvailabilityStatus)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                <option>In Stock</option>
                <option>Limited Stock</option>
                <option>Out of Stock</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Warranty</label>
              <input
                value={fWarranty}
                onChange={(e) => setFWarranty(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold mb-1">Compatible Models (comma separated)</label>
            <input
              value={fCompat}
              onChange={(e) => setFCompat(e.target.value)}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Description</label>
            <textarea
              rows={2}
              value={fDesc}
              onChange={(e) => setFDesc(e.target.value)}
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
              Save Accessory
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            deleteAccessory(deleteId);
            toast.success('Accessory removed');
          }
        }}
        title="Delete Accessory"
        message="Remove this accessory from the catalogue?"
        confirmLabel="Delete"
        danger
      />
    </div>
  );
};
