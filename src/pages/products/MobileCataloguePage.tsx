import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowUpDown,
  Copy,
  Download,
  Edit2,
  Eye,
  GitCompare,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { AvailabilityStatus, MobileProduct } from '../../types';
import {
  AvailabilityBadge,
  Badge,
  ConfirmDialog,
  Modal,
  PageToolbar,
  PaginationBar,
  SideDrawer,
} from '../../components/common/UIPrimitives';
import { exportToCSV, formatINR, makeDeviceSvg, parseCSVText } from '../../utils/formatters';

const PAGE_SIZE = 12;

export const MobileCataloguePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    mobiles,
    brands,
    addMobile,
    updateMobile,
    duplicateMobile,
    deleteMobile,
    bulkUpdatePrices,
    importMobiles,
  } = useAppStore();

  const [search, setSearch] = useState('');
  const [brandFilter, setBrandFilter] = useState(searchParams.get('brand') ?? 'All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [availFilter, setAvailFilter] = useState('All');
  const [only5G, setOnly5G] = useState(false);
  const [sortField, setSortField] = useState<'model' | 'offerPrice' | 'enquiryCount'>('enquiryCount');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [detailMobile, setDetailMobile] = useState<MobileProduct | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<MobileProduct | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [bulkPercent, setBulkPercent] = useState('-5');
  const csvInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const b = searchParams.get('brand');
    if (b) setBrandFilter(b);
  }, [searchParams]);

  // Form states
  const [fBrand, setFBrand] = useState('Samsung');
  const [fModel, setFModel] = useState('');
  const [fCat, setFCat] = useState<MobileProduct['category']>('Mid-Range 5G');
  const [fImage, setFImage] = useState('');
  const [fDesc, setFDesc] = useState('');
  const [fColors, setFColors] = useState('Black, Blue');
  const [fRam, setFRam] = useState('8GB, 12GB');
  const [fStorage, setFStorage] = useState('128GB, 256GB');
  const [fProcessor, setFProcessor] = useState('');
  const [fDisplaySize, setFDisplaySize] = useState('6.67"');
  const [fDisplayTech, setFDisplayTech] = useState('AMOLED');
  const [fRefreshRate, setFRefreshRate] = useState('120Hz');
  const [fRearCam, setFRearCam] = useState('50MP OIS + 8MP');
  const [fFrontCam, setFFrontCam] = useState('16MP');
  const [fBattery, setFBattery] = useState('5000 mAh');
  const [fCharging, setFCharging] = useState('67W Fast Charge');
  const [fOs, setFOs] = useState('Android 15');
  const [f5G, setF5G] = useState(true);
  const [fSelling, setFSelling] = useState('29999');
  const [fOffer, setFOffer] = useState('26999');
  const [fAvail, setFAvail] = useState<AvailabilityStatus>('In Stock');
  const [fHighlights, setFHighlights] = useState('5G Ready, Fast Charging, OIS Camera');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mobiles
      .filter((m) => {
        if (brandFilter !== 'All' && m.brand !== brandFilter) return false;
        if (categoryFilter !== 'All' && m.category !== categoryFilter) return false;
        if (availFilter !== 'All' && m.availability !== availFilter) return false;
        if (only5G && !m.supports5G) return false;
        if (q && !`${m.id} ${m.brand} ${m.model} ${m.processor} ${m.rearCamera}`.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const dir = sortAsc ? 1 : -1;
        if (sortField === 'model') return a.model.localeCompare(b.model) * dir;
        if (sortField === 'offerPrice') return (a.offerPrice - b.offerPrice) * dir;
        return (a.enquiryCount - b.enquiryCount) * dir;
      });
  }, [mobiles, search, brandFilter, categoryFilter, availFilter, only5G, sortField, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const toggleSort = (field: typeof sortField) => {
    if (sortField === field) setSortAsc((v) => !v);
    else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  const openCreate = () => {
    setEditing(null);
    setFBrand(brands[0]?.name ?? 'Samsung');
    setFModel('');
    setFCat('Mid-Range 5G');
    setFImage('');
    setFDesc('');
    setFColors('Midnight Black, Ocean Blue');
    setFRam('8GB, 12GB');
    setFStorage('128GB, 256GB');
    setFProcessor('Snapdragon 7 Gen 3');
    setFDisplaySize('6.67"');
    setFDisplayTech('AMOLED');
    setFRefreshRate('120Hz');
    setFRearCam('50MP OIS + 8MP');
    setFFrontCam('16MP');
    setFBattery('5000 mAh');
    setFCharging('80W Fast Charge');
    setFOs('Android 15');
    setF5G(true);
    setFSelling('29999');
    setFOffer('26999');
    setFAvail('In Stock');
    setFHighlights('5G Ready, OIS Camera');
    setFormOpen(true);
  };

  const openEdit = (m: MobileProduct) => {
    setEditing(m);
    setFBrand(m.brand);
    setFModel(m.model);
    setFCat(m.category);
    setFImage(m.image);
    setFDesc(m.description);
    setFColors(m.colors.join(', '));
    setFRam(m.ramVariants.join(', '));
    setFStorage(m.storageVariants.join(', '));
    setFProcessor(m.processor);
    setFDisplaySize(m.displaySize);
    setFDisplayTech(m.displayTech);
    setFRefreshRate(m.refreshRate);
    setFRearCam(m.rearCamera);
    setFFrontCam(m.frontCamera);
    setFBattery(m.battery);
    setFCharging(m.chargingSpeed);
    setFOs(m.os);
    setF5G(m.supports5G);
    setFSelling(String(m.sellingPrice));
    setFOffer(String(m.offerPrice));
    setFAvail(m.availability);
    setFHighlights(m.highlights.join(', '));
    setFormOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setFImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const ramArr = fRam.split(',').map((s) => s.trim()).filter(Boolean);
    const storArr = fStorage.split(',').map((s) => s.trim()).filter(Boolean);
    const colArr = fColors.split(',').map((s) => s.trim()).filter(Boolean);
    const sell = Number(fSelling) || 0;
    const offer = Number(fOffer) || sell;

    const payload: Omit<MobileProduct, 'id' | 'updatedAt' | 'enquiryCount'> = {
      brand: fBrand,
      model: fModel.trim(),
      category: fCat,
      image: fImage || makeDeviceSvg(fModel.trim(), fBrand),
      description: fDesc.trim() || `${fBrand} ${fModel.trim()} with ${fProcessor}`,
      colors: colArr.length ? colArr : ['Black'],
      ramVariants: ramArr.length ? ramArr : ['8GB'],
      storageVariants: storArr.length ? storArr : ['128GB'],
      variants: (ramArr.length ? ramArr : ['8GB']).flatMap((r, ri) =>
        (storArr.length ? storArr : ['128GB']).map((st, si) => ({
          id: `v-${ri}-${si}`,
          ram: r,
          storage: st,
          color: colArr[0] ?? 'Black',
          sellingPrice: sell + ri * 2000 + si * 3000,
          offerPrice: offer + ri * 2000 + si * 3000,
          stockQty: fAvail === 'Out of Stock' ? 0 : 6,
        }))
      ),
      processor: fProcessor.trim(),
      displaySize: fDisplaySize.trim(),
      displayTech: fDisplayTech.trim(),
      refreshRate: fRefreshRate.trim(),
      rearCamera: fRearCam.trim(),
      frontCamera: fFrontCam.trim(),
      battery: fBattery.trim(),
      chargingSpeed: fCharging.trim(),
      os: fOs.trim(),
      connectivity: f5G ? '5G Dual SIM, Wi-Fi 6, BT 5.3' : '4G LTE Dual SIM, Wi-Fi 5',
      supports4G: true,
      supports5G: f5G,
      simConfig: 'Dual Nano SIM',
      warranty: '1 Year Brand Warranty (Demo)',
      sellingPrice: sell,
      offerPrice: offer,
      availability: fAvail,
      highlights: fHighlights.split(',').map((h) => h.trim()).filter(Boolean),
    };

    if (editing) {
      updateMobile(editing.id, payload);
      toast.success('Mobile updated & synced with AI Assistant');
    } else {
      addMobile(payload);
      toast.success('New mobile model added to AI database');
    }
    setFormOpen(false);
  };

  const handleCSVExport = () => {
    exportToCSV(
      'leo-mobile-catalogue-demo.csv',
      filtered.map((m) => ({
        ID: m.id,
        Brand: m.brand,
        Model: m.model,
        Category: m.category,
        Processor: m.processor,
        RAM: m.ramVariants.join('/'),
        Storage: m.storageVariants.join('/'),
        SellingPrice: m.sellingPrice,
        OfferPrice: m.offerPrice,
        Availability: m.availability,
        FiveG: m.supports5G ? 'Yes' : 'No',
      }))
    );
    toast.success(`Exported ${filtered.length} mobile models as CSV`);
  };

  const handleCSVImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      const rows = parseCSVText(text);
      if (!rows.length) {
        toast.error('CSV file is empty or invalid');
        return;
      }
      const imported: MobileProduct[] = rows
        .filter((r) => r.Model || r.model)
        .map((r, i) => {
          const brand = r.Brand || r.brand || 'Samsung';
          const model = r.Model || r.model || `Imported Model ${i + 1}`;
          const sell = Number(r.SellingPrice || r.sellingPrice) || 19999;
          const offer = Number(r.OfferPrice || r.offerPrice) || sell;
          return {
            id: `MOB-IMP-${Date.now()}-${i}`,
            brand,
            model,
            category: 'Mid-Range 5G',
            image: makeDeviceSvg(model, brand),
            description: `${brand} ${model} imported via CSV (Demo)`,
            colors: ['Black'],
            ramVariants: [(r.RAM || '8GB').split('/')[0]],
            storageVariants: [(r.Storage || '128GB').split('/')[0]],
            variants: [{ id: 'v1', ram: '8GB', storage: '128GB', color: 'Black', sellingPrice: sell, offerPrice: offer, stockQty: 5 }],
            processor: r.Processor || 'Octa-Core 5G',
            displaySize: '6.6"',
            displayTech: 'AMOLED',
            refreshRate: '120Hz',
            rearCamera: '50MP OIS',
            frontCamera: '16MP',
            battery: '5000 mAh',
            chargingSpeed: '45W',
            os: 'Android 15',
            connectivity: '5G Dual SIM',
            supports4G: true,
            supports5G: true,
            simConfig: 'Dual SIM',
            warranty: '1 Year Warranty (Demo)',
            sellingPrice: sell,
            offerPrice: offer,
            availability: 'In Stock',
            highlights: ['CSV Imported'],
            enquiryCount: 0,
            updatedAt: new Date().toISOString(),
          };
        });
      importMobiles(imported);
      toast.success(`Imported ${imported.length} models into catalogue`);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-3">
      <PageToolbar
        title="Mobile Product Catalogue"
        subtitle={`Internal AI knowledge database (${mobiles.length} models) — any price or stock change immediately reflects in WhatsApp AI replies`}
        actions={
          <>
            <button
              onClick={() => navigate('/compare')}
              className="px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium flex items-center gap-1 hover:bg-slate-50"
            >
              <GitCompare className="h-3.5 w-3.5 text-blue-600" /> Compare Engine
            </button>
            <input
              ref={csvInputRef}
              type="file"
              accept=".csv"
              onChange={handleCSVImport}
              className="hidden"
            />
            <button
              onClick={() => csvInputRef.current?.click()}
              className="px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium flex items-center gap-1 hover:bg-slate-50"
            >
              <Upload className="h-3.5 w-3.5" /> Import CSV
            </button>
            <button
              onClick={handleCSVExport}
              className="px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium flex items-center gap-1 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
            <button
              onClick={openCreate}
              className="px-3 py-1.5 rounded bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium flex items-center gap-1"
            >
              <Plus className="h-3.5 w-3.5" /> Add Mobile
            </button>
          </>
        }
      />

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-2 p-2.5 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search model, processor, camera, ID..."
          className="w-full sm:w-64 px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none"
        />
        <select
          value={brandFilter}
          onChange={(e) => {
            setBrandFilter(e.target.value);
            setPage(1);
          }}
          className="px-2 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
        >
          <option value="All">All Brands</option>
          {brands.map((b) => (
            <option key={b.id} value={b.name}>
              {b.name}
            </option>
          ))}
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          className="px-2 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
        >
          <option value="All">All Categories</option>
          <option>Flagship 5G</option>
          <option>Mid-Range 5G</option>
          <option>Camera Phone</option>
          <option>Gaming 5G</option>
          <option>Budget 5G</option>
          <option>Value 4G</option>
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
          <option>Pre-Order</option>
        </select>
        <label className="flex items-center gap-1.5 text-xs px-2 cursor-pointer">
          <input
            type="checkbox"
            checked={only5G}
            onChange={(e) => {
              setOnly5G(e.target.checked);
              setPage(1);
            }}
          />
          <span>5G Only</span>
        </label>

        {selectedIds.length > 0 && (
          <button
            onClick={() => setBulkModalOpen(true)}
            className="ml-auto px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium"
          >
            Bulk Update Prices ({selectedIds.length})
          </button>
        )}
      </div>

      {/* Mobile Card List (Android App View) */}
      <div className="md:hidden space-y-2.5">
        {paged.map((m) => (
          <div
            key={m.id}
            className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5 shadow-2xs"
          >
            <div className="flex items-start gap-3">
              <img
                src={m.image}
                alt={m.model}
                className="h-14 w-14 rounded-lg border border-slate-200 dark:border-slate-700 object-contain bg-slate-50 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[13px] font-bold text-slate-900 dark:text-white leading-tight">
                    {m.brand} {m.model}
                  </p>
                  <span className="text-[13px] font-bold tabular-nums text-blue-700 dark:text-blue-300 shrink-0">
                    {formatINR(m.offerPrice)}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 truncate mt-0.5">{m.processor}</p>
                <div className="flex flex-wrap items-center gap-1.5 mt-1">
                  <Badge tone="blue">{m.category}</Badge>
                  <span className="text-[11px] text-slate-400 line-through tabular-nums">
                    {formatINR(m.sellingPrice)}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <select
                value={m.availability}
                onChange={(e) => {
                  updateMobile(m.id, { availability: e.target.value as AvailabilityStatus });
                  toast.success(`${m.model} updated`);
                }}
                className="px-2 py-1 rounded-md text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              >
                <option>In Stock</option>
                <option>Limited Stock</option>
                <option>Out of Stock</option>
                <option>Pre-Order</option>
              </select>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setDetailMobile(m)}
                  className="p-2 rounded-md border border-slate-200 dark:border-slate-700"
                  title="Details"
                >
                  <Eye className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => openEdit(m)}
                  className="p-2 rounded-md border border-slate-200 dark:border-slate-700"
                  title="Edit"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setDeleteId(m.id)}
                  className="p-2 rounded-md border border-rose-200 dark:border-rose-800 text-rose-600"
                  title="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <PaginationBar
            page={page}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </div>
      </div>

      {/* Desktop Data Table */}
      <div className="hidden md:block rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500">
              <tr>
                <th className="px-3 py-2 w-8">
                  <input
                    type="checkbox"
                    checked={paged.length > 0 && paged.every((m) => selectedIds.includes(m.id))}
                    onChange={(e) => {
                      if (e.target.checked) setSelectedIds(paged.map((m) => m.id));
                      else setSelectedIds([]);
                    }}
                  />
                </th>
                <th className="px-3 py-2 cursor-pointer" onClick={() => toggleSort('model')}>
                  <span className="inline-flex items-center gap-1">
                    Model <ArrowUpDown className="h-3 w-3" />
                  </span>
                </th>
                <th className="px-3 py-2">Category</th>
                <th className="px-3 py-2">Key Specs</th>
                <th className="px-3 py-2">Variants</th>
                <th className="px-3 py-2 cursor-pointer" onClick={() => toggleSort('offerPrice')}>
                  <span className="inline-flex items-center gap-1">
                    MRP / Offer (Demo) <ArrowUpDown className="h-3 w-3" />
                  </span>
                </th>
                <th className="px-3 py-2">Availability</th>
                <th className="px-3 py-2 cursor-pointer" onClick={() => toggleSort('enquiryCount')}>
                  <span className="inline-flex items-center gap-1">
                    Enquiries <ArrowUpDown className="h-3 w-3" />
                  </span>
                </th>
                <th className="px-3 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {paged.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-3 py-2">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(m.id)}
                      onChange={(e) => {
                        if (e.target.checked) setSelectedIds((p) => [...p, m.id]);
                        else setSelectedIds((p) => p.filter((id) => id !== m.id));
                      }}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <img
                        src={m.image}
                        alt={m.model}
                        className="h-9 w-9 rounded border border-slate-200 dark:border-slate-700 object-contain bg-slate-50 shrink-0"
                      />
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                          {m.brand} {m.model}
                        </p>
                        <p className="text-[10px] font-mono text-slate-400">{m.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <Badge tone="blue">{m.category}</Badge>
                  </td>
                  <td className="px-3 py-2 max-w-56">
                    <p className="truncate font-medium">{m.processor}</p>
                    <p className="text-[10px] text-slate-500 truncate">
                      {m.displaySize} {m.refreshRate} • {m.battery}
                    </p>
                  </td>
                  <td className="px-3 py-2 text-[11px]">
                    <span>{m.ramVariants.join('/')}</span>
                    <span className="text-slate-400 block text-[10px]">{m.storageVariants.join('/')}</span>
                  </td>
                  <td className="px-3 py-2 tabular-nums">
                    <span className="font-bold text-blue-700 dark:text-blue-300">{formatINR(m.offerPrice)}</span>
                    <span className="text-[10px] text-slate-400 line-through block">
                      {formatINR(m.sellingPrice)}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <select
                      value={m.availability}
                      onChange={(e) => {
                        updateMobile(m.id, { availability: e.target.value as AvailabilityStatus });
                        toast.success(`${m.model} availability updated`);
                      }}
                      className="px-1.5 py-1 rounded text-[11px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                    >
                      <option>In Stock</option>
                      <option>Limited Stock</option>
                      <option>Out of Stock</option>
                      <option>Pre-Order</option>
                    </select>
                  </td>
                  <td className="px-3 py-2 tabular-nums font-semibold">{m.enquiryCount}</td>
                  <td className="px-3 py-2 text-right whitespace-nowrap">
                    <button
                      onClick={() => setDetailMobile(m)}
                      className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                      title="View Details"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => openEdit(m)}
                      className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                      title="Edit"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        duplicateMobile(m.id);
                        toast.success('Product duplicated');
                      }}
                      className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                      title="Duplicate"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteId(m.id)}
                      className="p-1 rounded text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                      title="Delete"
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
          totalPages={totalPages}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
        />
      </div>

      {/* Product Detail Drawer */}
      <SideDrawer
        open={Boolean(detailMobile)}
        onClose={() => setDetailMobile(null)}
        title={detailMobile ? `${detailMobile.brand} ${detailMobile.model}` : ''}
        subtitle={detailMobile?.id}
      >
        {detailMobile && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center gap-3 p-3 rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
              <img
                src={detailMobile.image}
                alt={detailMobile.model}
                className="h-20 w-20 rounded border border-slate-200 bg-white object-contain"
              />
              <div>
                <AvailabilityBadge status={detailMobile.availability} />
                <div className="mt-1.5 flex items-baseline gap-2">
                  <span className="text-base font-bold text-blue-700 dark:text-blue-300 tabular-nums">
                    {formatINR(detailMobile.offerPrice)}
                  </span>
                  <span className="text-xs text-slate-400 line-through tabular-nums">
                    {formatINR(detailMobile.sellingPrice)}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1">{detailMobile.warranty}</p>
              </div>
            </div>

            <p className="text-slate-600 dark:text-slate-300">{detailMobile.description}</p>

            <div className="grid grid-cols-2 gap-2">
              {[
                ['Processor', detailMobile.processor],
                ['Display', `${detailMobile.displaySize} ${detailMobile.displayTech}`],
                ['Refresh Rate', detailMobile.refreshRate],
                ['Rear Camera', detailMobile.rearCamera],
                ['Front Camera', detailMobile.frontCamera],
                ['Battery', `${detailMobile.battery} (${detailMobile.chargingSpeed})`],
                ['OS', detailMobile.os],
                ['Network', detailMobile.supports5G ? '5G + 4G LTE' : '4G LTE'],
                ['SIM', detailMobile.simConfig],
                ['Colors', detailMobile.colors.join(', ')],
              ].map(([k, v]) => (
                <div key={k} className="p-2 rounded border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 block">{k}</span>
                  <span className="font-medium">{v}</span>
                </div>
              ))}
            </div>

            <div>
              <p className="font-semibold mb-1">Variants</p>
              <div className="space-y-1">
                {detailMobile.variants.map((v) => (
                  <div
                    key={v.id}
                    className="flex items-center justify-between px-2.5 py-1.5 rounded bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800"
                  >
                    <span>
                      {v.ram} / {v.storage} ({v.color})
                    </span>
                    <span className="font-bold tabular-nums">{formatINR(v.offerPrice)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </SideDrawer>

      {/* Add / Edit Mobile Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `Edit ${editing.brand} ${editing.model}` : 'Add New Mobile Model'}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSave} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block font-semibold mb-1">Brand</label>
              <select
                value={fBrand}
                onChange={(e) => setFBrand(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Model Name</label>
              <input
                required
                value={fModel}
                onChange={(e) => setFModel(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Category</label>
              <select
                value={fCat}
                onChange={(e) => setFCat(e.target.value as MobileProduct['category'])}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                <option>Flagship 5G</option>
                <option>Mid-Range 5G</option>
                <option>Camera Phone</option>
                <option>Gaming 5G</option>
                <option>Budget 5G</option>
                <option>Value 4G</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block font-semibold mb-1">Selling Price / MRP (₹)</label>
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
                <option>Pre-Order</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div>
              <label className="block font-semibold mb-1">RAM Variants</label>
              <input
                value={fRam}
                onChange={(e) => setFRam(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Storage Variants</label>
              <input
                value={fStorage}
                onChange={(e) => setFStorage(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Colors</label>
              <input
                value={fColors}
                onChange={(e) => setFColors(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">OS</label>
              <input
                value={fOs}
                onChange={(e) => setFOs(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block font-semibold mb-1">Processor</label>
              <input
                required
                value={fProcessor}
                onChange={(e) => setFProcessor(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Display Size & Tech</label>
              <input
                value={`${fDisplaySize} ${fDisplayTech}`}
                onChange={(e) => {
                  const parts = e.target.value.split(' ');
                  setFDisplaySize(parts[0] ?? '6.7"');
                  setFDisplayTech(parts.slice(1).join(' ') || 'AMOLED');
                }}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Refresh Rate</label>
              <input
                value={fRefreshRate}
                onChange={(e) => setFRefreshRate(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block font-semibold mb-1">Rear Camera</label>
              <input
                value={fRearCam}
                onChange={(e) => setFRearCam(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Front Camera</label>
              <input
                value={fFrontCam}
                onChange={(e) => setFFrontCam(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Battery & Charging</label>
              <input
                value={`${fBattery} | ${fCharging}`}
                onChange={(e) => {
                  const [bat, chg] = e.target.value.split('|');
                  setFBattery((bat ?? '').trim());
                  setFCharging((chg ?? '45W').trim());
                }}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-center">
            <div>
              <label className="block font-semibold mb-1">Upload Product Image (Preview)</label>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="text-[11px]" />
            </div>
            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input type="checkbox" checked={f5G} onChange={(e) => setF5G(e.target.checked)} />
              <span>Supports 5G Connectivity</span>
            </label>
          </div>

          <div>
            <label className="block font-semibold mb-1">Highlights (comma separated)</label>
            <input
              value={fHighlights}
              onChange={(e) => setFHighlights(e.target.value)}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700"
            >
              Cancel
            </button>
            <button type="submit" className="px-3 py-1.5 rounded bg-blue-700 text-white font-medium">
              {editing ? 'Update & Sync AI' : 'Add Product'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Bulk Price Update Modal */}
      <Modal
        open={bulkModalOpen}
        onClose={() => setBulkModalOpen(false)}
        title="Bulk Price Update"
        maxWidth="max-w-sm"
        footer={
          <>
            <button
              onClick={() => setBulkModalOpen(false)}
              className="px-3 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                bulkUpdatePrices(selectedIds, Number(bulkPercent) || 0);
                toast.success(`Updated prices for ${selectedIds.length} models`);
                setSelectedIds([]);
                setBulkModalOpen(false);
              }}
              className="px-3 py-1.5 text-xs rounded bg-blue-700 text-white font-medium"
            >
              Apply Bulk Update
            </button>
          </>
        }
      >
        <div className="space-y-2 text-xs">
          <p>
            Adjust Selling & Offer prices for <strong>{selectedIds.length}</strong> selected models:
          </p>
          <label className="block font-semibold">Percentage Change (e.g. -5 for 5% discount, 3 for +3%)</label>
          <input
            type="number"
            value={bulkPercent}
            onChange={(e) => setBulkPercent(e.target.value)}
            className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
          />
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            deleteMobile(deleteId);
            toast.success('Product deleted');
          }
        }}
        title="Delete Mobile Product"
        message="Remove this mobile model from the internal catalogue and AI database?"
        confirmLabel="Delete"
        danger
      />
    </div>
  );
};
