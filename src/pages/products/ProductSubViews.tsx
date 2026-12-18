import React, { useMemo, useState } from 'react';
import { Check, Percent, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { AvailabilityBadge, Badge, PageToolbar, PaginationBar } from '../../components/common/UIPrimitives';
import { formatINR } from '../../utils/formatters';

export const ModelVariantsPage: React.FC = () => {
  const { mobiles, updateMobile } = useAppStore();
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(mobiles[0]?.id ?? '');
  const [newRam, setNewRam] = useState('12GB');
  const [newStorage, setNewStorage] = useState('256GB');
  const [newColor, setNewColor] = useState('Titanium Gray');
  const [newSelling, setNewSelling] = useState('34999');
  const [newOffer, setNewOffer] = useState('31999');

  const filtered = useMemo(
    () =>
      mobiles.filter((m) =>
        `${m.brand} ${m.model}`.toLowerCase().includes(search.toLowerCase())
      ),
    [mobiles, search]
  );

  const activeMobile = mobiles.find((m) => m.id === selectedId) ?? filtered[0];

  const handleAddVariant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMobile) return;
    const updatedVariants = [
      ...activeMobile.variants,
      {
        id: `var-${Date.now()}`,
        ram: newRam.trim(),
        storage: newStorage.trim(),
        color: newColor.trim(),
        sellingPrice: Number(newSelling) || activeMobile.sellingPrice,
        offerPrice: Number(newOffer) || activeMobile.offerPrice,
        stockQty: 5,
      },
    ];
    updateMobile(activeMobile.id, {
      variants: updatedVariants,
      ramVariants: Array.from(new Set([...activeMobile.ramVariants, newRam.trim()])),
      storageVariants: Array.from(new Set([...activeMobile.storageVariants, newStorage.trim()])),
    });
    toast.success(`Added ${newRam}/${newStorage} variant to ${activeMobile.model}`);
  };

  return (
    <div className="space-y-3">
      <PageToolbar
        title="Model Variants & SKU Matrix"
        subtitle="Manage RAM, storage, color configurations and variant-level demo pricing"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-4 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5 space-y-2 max-h-[70vh] flex flex-col">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter mobile model..."
            className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none"
          />
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((m) => (
              <button
                key={m.id}
                onClick={() => setSelectedId(m.id)}
                className={`w-full px-2.5 py-2 text-left text-xs flex items-center justify-between ${
                  activeMobile?.id === m.id
                    ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200 font-semibold'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <span>
                  {m.brand} {m.model}
                </span>
                <Badge tone="neutral">{m.variants.length}</Badge>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-8 space-y-3">
          {activeMobile && (
            <>
              <div className="p-3 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h2 className="text-sm font-bold">
                      {activeMobile.brand} {activeMobile.model} — Variants ({activeMobile.variants.length})
                    </h2>
                    <p className="text-[11px] text-slate-500">Colors: {activeMobile.colors.join(', ')}</p>
                  </div>
                  <AvailabilityBadge status={activeMobile.availability} />
                </div>

                <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 dark:bg-slate-800/70 text-[11px] text-slate-500 border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="px-3 py-2">RAM</th>
                        <th className="px-3 py-2">Storage</th>
                        <th className="px-3 py-2">Primary Color</th>
                        <th className="px-3 py-2">MRP (Demo)</th>
                        <th className="px-3 py-2">Offer Price (Demo)</th>
                        <th className="px-3 py-2">Demo Units</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {activeMobile.variants.map((v) => (
                        <tr key={v.id}>
                          <td className="px-3 py-2 font-semibold">{v.ram}</td>
                          <td className="px-3 py-2">{v.storage}</td>
                          <td className="px-3 py-2">{v.color}</td>
                          <td className="px-3 py-2 tabular-nums text-slate-500">{formatINR(v.sellingPrice)}</td>
                          <td className="px-3 py-2 tabular-nums font-bold text-blue-700 dark:text-blue-300">
                            {formatINR(v.offerPrice)}
                          </td>
                          <td className="px-3 py-2 tabular-nums">{v.stockQty}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <form
                onSubmit={handleAddVariant}
                className="p-3 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2 text-xs"
              >
                <p className="font-semibold">Add Variant to {activeMobile.model}</p>
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 items-end">
                  <div>
                    <label className="text-[10px] text-slate-500 block">RAM</label>
                    <input
                      value={newRam}
                      onChange={(e) => setNewRam(e.target.value)}
                      className="w-full p-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 block">Storage</label>
                    <input
                      value={newStorage}
                      onChange={(e) => setNewStorage(e.target.value)}
                      className="w-full p-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 block">Color</label>
                    <input
                      value={newColor}
                      onChange={(e) => setNewColor(e.target.value)}
                      className="w-full p-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 block">MRP (₹)</label>
                    <input
                      type="number"
                      value={newSelling}
                      onChange={(e) => setNewSelling(e.target.value)}
                      className="w-full p-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 block">Offer (₹)</label>
                    <input
                      type="number"
                      value={newOffer}
                      onChange={(e) => setNewOffer(e.target.value)}
                      className="w-full p-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                    />
                  </div>
                  <button
                    type="submit"
                    className="py-1.5 px-2.5 rounded bg-blue-700 hover:bg-blue-800 text-white font-medium flex items-center justify-center gap-1"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export const SpecificationsPage: React.FC = () => {
  const { mobiles } = useAppStore();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const filtered = useMemo(
    () =>
      mobiles.filter((m) =>
        `${m.brand} ${m.model} ${m.processor} ${m.rearCamera} ${m.battery}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [mobiles, search]
  );

  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-3">
      <PageToolbar
        title="Technical Specifications Matrix"
        subtitle="Full hardware specs indexed by the AI assistant for specification & performance explanations"
      />

      <input
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        placeholder="Search by chipset, camera MP, display, battery..."
        className="w-full max-w-md px-3 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 outline-none"
      />

      <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
              <tr>
                <th className="px-3 py-2">Brand & Model</th>
                <th className="px-3 py-2">Processor</th>
                <th className="px-3 py-2">Display</th>
                <th className="px-3 py-2">Rear / Front Camera</th>
                <th className="px-3 py-2">Battery & Charging</th>
                <th className="px-3 py-2">OS & Network</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {paged.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-3 py-2 font-semibold whitespace-nowrap">
                    {m.brand} {m.model}
                  </td>
                  <td className="px-3 py-2">{m.processor}</td>
                  <td className="px-3 py-2">
                    {m.displaySize} {m.displayTech} ({m.refreshRate})
                  </td>
                  <td className="px-3 py-2 max-w-xs">
                    <span className="block truncate">{m.rearCamera}</span>
                    <span className="text-[10px] text-slate-400">Selfie: {m.frontCamera}</span>
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    {m.battery} • {m.chargingSpeed}
                  </td>
                  <td className="px-3 py-2">
                    <span className="block">{m.os}</span>
                    <Badge tone={m.supports5G ? 'green' : 'neutral'}>{m.supports5G ? '5G + 4G' : '4G LTE'}</Badge>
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
    </div>
  );
};

export const PricingOffersPage: React.FC = () => {
  const { mobiles, updateMobile, bulkUpdatePrices } = useAppStore();
  const [search, setSearch] = useState('');
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [draftSelling, setDraftSelling] = useState('');
  const [draftOffer, setDraftOffer] = useState('');
  const [brandBulk, setBrandBulk] = useState('All');
  const [percentBulk, setPercentBulk] = useState('-3');

  const filtered = useMemo(
    () =>
      mobiles.filter((m) =>
        `${m.brand} ${m.model}`.toLowerCase().includes(search.toLowerCase())
      ),
    [mobiles, search]
  );

  const brands = useMemo(() => Array.from(new Set(mobiles.map((m) => m.brand))), [mobiles]);

  const applyBrandBulk = () => {
    const ids = mobiles
      .filter((m) => brandBulk === 'All' || m.brand === brandBulk)
      .map((m) => m.id);
    bulkUpdatePrices(ids, Number(percentBulk) || 0);
    toast.success(`Adjusted prices for ${ids.length} models (${percentBulk}%) — AI Assistant synced`);
  };

  return (
    <div className="space-y-3">
      <PageToolbar
        title="Pricing & Promotional Offers"
        subtitle="Manage selling prices, offer discounts, and bulk brand adjustments synced live to WhatsApp AI"
      />

      <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search model..."
          className="w-full sm:w-64 px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none"
        />

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold text-slate-500">Quick Bulk Adjust:</span>
          <select
            value={brandBulk}
            onChange={(e) => setBrandBulk(e.target.value)}
            className="px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
          >
            <option value="All">All Brands</option>
            {brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
          <input
            type="number"
            value={percentBulk}
            onChange={(e) => setPercentBulk(e.target.value)}
            className="w-16 px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 tabular-nums"
          />
          <button
            onClick={applyBrandBulk}
            className="px-2.5 py-1.5 rounded bg-blue-700 hover:bg-blue-800 text-white font-medium flex items-center gap-1"
          >
            <Percent className="h-3 w-3" /> Apply %
          </button>
        </div>
      </div>

      <div className="rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto max-h-[68vh]">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 sticky top-0">
            <tr>
              <th className="px-3 py-2">Brand & Model</th>
              <th className="px-3 py-2">Selling Price (MRP)</th>
              <th className="px-3 py-2">Offer Price (Demo)</th>
              <th className="px-3 py-2">Savings</th>
              <th className="px-3 py-2">Availability</th>
              <th className="px-3 py-2 text-right">Quick Edit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.slice(0, 40).map((m) => {
              const isEditing = editingPriceId === m.id;
              const discountPct =
                m.sellingPrice > 0 ? Math.round(((m.sellingPrice - m.offerPrice) / m.sellingPrice) * 100) : 0;
              return (
                <tr key={m.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-3 py-2 font-semibold">
                    {m.brand} {m.model}
                  </td>
                  <td className="px-3 py-2 tabular-nums">
                    {isEditing ? (
                      <input
                        type="number"
                        value={draftSelling}
                        onChange={(e) => setDraftSelling(e.target.value)}
                        className="w-24 px-2 py-1 rounded border border-blue-500 bg-white dark:bg-slate-800"
                      />
                    ) : (
                      formatINR(m.sellingPrice)
                    )}
                  </td>
                  <td className="px-3 py-2 tabular-nums font-bold text-blue-700 dark:text-blue-300">
                    {isEditing ? (
                      <input
                        type="number"
                        value={draftOffer}
                        onChange={(e) => setDraftOffer(e.target.value)}
                        className="w-24 px-2 py-1 rounded border border-blue-500 bg-white dark:bg-slate-800"
                      />
                    ) : (
                      formatINR(m.offerPrice)
                    )}
                  </td>
                  <td className="px-3 py-2">
                    <Badge tone={discountPct >= 10 ? 'green' : 'blue'}>{discountPct}% OFF</Badge>
                  </td>
                  <td className="px-3 py-2">
                    <AvailabilityBadge status={m.availability} />
                  </td>
                  <td className="px-3 py-2 text-right">
                    {isEditing ? (
                      <button
                        onClick={() => {
                          updateMobile(m.id, {
                            sellingPrice: Number(draftSelling) || m.sellingPrice,
                            offerPrice: Number(draftOffer) || m.offerPrice,
                          });
                          setEditingPriceId(null);
                          toast.success(`Price updated for ${m.model} (AI Assistant synced)`);
                        }}
                        className="px-2 py-1 rounded bg-emerald-600 text-white text-[11px] font-medium inline-flex items-center gap-1"
                      >
                        <Check className="h-3 w-3" /> Save
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setEditingPriceId(m.id);
                          setDraftSelling(String(m.sellingPrice));
                          setDraftOffer(String(m.offerPrice));
                        }}
                        className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px]"
                      >
                        Edit Price
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
