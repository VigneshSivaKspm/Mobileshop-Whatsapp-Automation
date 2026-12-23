import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Edit2, Eye, MessageSquare, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { Customer, LanguageOption, LeadStage } from '../../types';
import {
  Badge,
  ConfirmDialog,
  Modal,
  PageToolbar,
  PaginationBar,
  SideDrawer,
} from '../../components/common/UIPrimitives';
import { exportToCSV, formatINR } from '../../utils/formatters';
import { filterByBranch, getEffectiveBranchId } from '../../utils/branchScope';

const STAGES: LeadStage[] = [
  'New Enquiry',
  'Contacted',
  'Interested',
  'Product Suggested',
  'Awaiting Confirmation',
  'Follow-up Required',
  'Converted',
  'Closed',
];

export const CustomersPage: React.FC = () => {
  const navigate = useNavigate();
  const { session, activeBranchId, customers, conversations, serviceRequests, addCustomer, updateCustomer, deleteCustomer, updateLeadStage } =
    useAppStore();
  const effectiveBranchId = getEffectiveBranchId(session, activeBranchId);

  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('All');
  const [langFilter, setLangFilter] = useState('All');
  const [page, setPage] = useState(1);
  const pageSize = 12;

  const [detailCust, setDetailCust] = useState<Customer | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [fName, setFName] = useState('');
  const [fPhone, setFPhone] = useState('+91 ');
  const [fEmail, setFEmail] = useState('');
  const [fLocation, setFLocation] = useState('Coimbatore');
  const [fLang, setFLang] = useState<LanguageOption>('Tanglish');
  const [fBrands, setFBrands] = useState('Samsung, OnePlus');
  const [fModels, setFModels] = useState('OnePlus Nord CE 4');
  const [fBudget, setFBudget] = useState('25000');
  const [fClass, setFClass] = useState<Customer['classification']>('New');
  const [fStage, setFStage] = useState<LeadStage>('New Enquiry');
  const [fTags, setFTags] = useState('5G Upgrade');
  const [fFollowDate, setFFollowDate] = useState('2026-12-20');
  const [fNotes, setFNotes] = useState('');

  const filtered = useMemo(
    () =>
      filterByBranch(customers, effectiveBranchId).filter((c) => {
        if (stageFilter !== 'All' && c.leadStage !== stageFilter) return false;
        if (langFilter !== 'All' && c.preferredLanguage !== langFilter) return false;
        if (
          search.trim() &&
          !`${c.id} ${c.name} ${c.phone} ${c.location} ${c.interestedModels.join(' ')} ${c.tags.join(' ')}`
            .toLowerCase()
            .includes(search.toLowerCase())
        ) {
          return false;
        }
        return true;
      }),
    [customers, stageFilter, langFilter, search, effectiveBranchId]
  );

  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const openCreate = () => {
    setEditing(null);
    setFName('');
    setFPhone('+91 9840');
    setFEmail('');
    setFLocation('Coimbatore');
    setFLang('Tanglish');
    setFBrands('Samsung, OnePlus');
    setFModels('OnePlus Nord CE 4');
    setFBudget('25000');
    setFClass('New');
    setFStage('New Enquiry');
    setFTags('5G Upgrade');
    setFFollowDate('2026-12-20');
    setFNotes('');
    setModalOpen(true);
  };

  const openEdit = (c: Customer) => {
    setEditing(c);
    setFName(c.name);
    setFPhone(c.phone);
    setFEmail(c.email);
    setFLocation(c.location);
    setFLang(c.preferredLanguage);
    setFBrands(c.interestedBrands.join(', '));
    setFModels(c.interestedModels.join(', '));
    setFBudget(String(c.estimatedBudget));
    setFClass(c.classification);
    setFStage(c.leadStage);
    setFTags(c.tags.join(', '));
    setFFollowDate(c.followUpDate);
    setFNotes(c.notes);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: fName.trim(),
      phone: fPhone.trim(),
      email: fEmail.trim() || 'customer@demo.in',
      location: fLocation.trim(),
      preferredLanguage: fLang,
      interestedBrands: fBrands.split(',').map((s) => s.trim()).filter(Boolean),
      interestedModels: fModels.split(',').map((s) => s.trim()).filter(Boolean),
      estimatedBudget: Number(fBudget) || 20000,
      classification: fClass,
      leadStage: fStage,
      tags: fTags.split(',').map((s) => s.trim()).filter(Boolean),
      previousEnquiries: editing ? editing.previousEnquiries : ['Initial enquiry logged'],
      serviceHistoryIds: editing ? editing.serviceHistoryIds : [],
      notes: fNotes.trim(),
      followUpDate: fFollowDate,
      followUpNote: 'Scheduled follow-up',
    };
    if (editing) {
      updateCustomer(editing.id, payload);
      toast.success('Customer updated');
    } else {
      addCustomer(payload);
      toast.success('Customer added');
    }
    setModalOpen(false);
  };

  const openWhatsAppForCustomer = (custId: string) => {
    const conv = conversations.find((c) => c.customerId === custId);
    navigate(conv ? `/inbox?conv=${conv.id}` : '/inbox');
  };

  return (
    <div className="space-y-3">
      <PageToolbar
        title="Customer & Lead Database"
        subtitle={`${customers.length} centralized customer CRM profiles linked with WhatsApp Inbox & Service Desk`}
        actions={
          <>
            <button
              onClick={() => {
                exportToCSV(
                  'leo-customers-demo.csv',
                  filtered.map((c) => ({
                    ID: c.id,
                    Name: c.name,
                    Phone: c.phone,
                    Location: c.location,
                    Language: c.preferredLanguage,
                    Budget: c.estimatedBudget,
                    LeadStage: c.leadStage,
                    InterestedModels: c.interestedModels.join('; '),
                  }))
                );
                toast.success('Customers exported as CSV');
              }}
              className="px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium flex items-center gap-1"
            >
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
            <button
              onClick={openCreate}
              className="px-3 py-1.5 rounded bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium flex items-center gap-1"
            >
              <Plus className="h-3.5 w-3.5" /> Add Customer
            </button>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-2 p-2.5 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search name, WhatsApp number, city, model..."
          className="w-full sm:w-64 px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none"
        />
        <select
          value={stageFilter}
          onChange={(e) => {
            setStageFilter(e.target.value);
            setPage(1);
          }}
          className="px-2 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
        >
          <option value="All">All Lead Stages</option>
          {STAGES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
        <select
          value={langFilter}
          onChange={(e) => {
            setLangFilter(e.target.value);
            setPage(1);
          }}
          className="px-2 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
        >
          <option value="All">All Languages</option>
          <option value="Tanglish">Tanglish</option>
          <option value="Tamil">Tamil</option>
          <option value="English">English</option>
        </select>
      </div>

      {/* Mobile Card List (Android App View) */}
      <div className="md:hidden space-y-2.5">
        {paged.map((c) => (
          <div
            key={c.id}
            className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5 shadow-2xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[13.5px] font-bold text-slate-900 dark:text-white truncate">{c.name}</p>
                <p className="text-xs text-slate-500">{c.phone} • {c.location}</p>
              </div>
              <span className="text-xs font-bold tabular-nums text-blue-700 dark:text-blue-300 shrink-0">
                {formatINR(c.estimatedBudget)}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <Badge tone="cyan">{c.preferredLanguage}</Badge>
              <span className="text-slate-600 dark:text-slate-300 truncate">
                {c.interestedModels.join(', ')}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <select
                value={c.leadStage}
                onChange={(e) => {
                  updateLeadStage(c.id, e.target.value as LeadStage);
                  toast.success(`Stage updated for ${c.name}`);
                }}
                className="px-2 py-1 rounded-md text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 max-w-[55%]"
              >
                {STAGES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => openWhatsAppForCustomer(c.id)}
                  className="p-2 rounded-md bg-emerald-600 text-white"
                  title="WhatsApp"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setDetailCust(c)}
                  className="p-2 rounded-md border border-slate-200 dark:border-slate-700"
                  title="View"
                >
                  <Eye className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => openEdit(c)}
                  className="p-2 rounded-md border border-slate-200 dark:border-slate-700"
                  title="Edit"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <PaginationBar
            page={page}
            totalPages={Math.max(1, Math.ceil(filtered.length / pageSize))}
            totalItems={filtered.length}
            pageSize={pageSize}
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
                <th className="px-3 py-2">Customer</th>
                <th className="px-3 py-2">Location & Lang</th>
                <th className="px-3 py-2">Interested Models</th>
                <th className="px-3 py-2">Est. Budget</th>
                <th className="px-3 py-2">Lead Stage</th>
                <th className="px-3 py-2">Follow-up</th>
                <th className="px-3 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {paged.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-3 py-2">
                    <p className="font-semibold">{c.name}</p>
                    <p className="text-[11px] text-slate-500">{c.phone}</p>
                  </td>
                  <td className="px-3 py-2">
                    <span>{c.location}</span>
                    <Badge tone="cyan" className="ml-1.5">
                      {c.preferredLanguage}
                    </Badge>
                  </td>
                  <td className="px-3 py-2 max-w-48">
                    <p className="truncate font-medium">{c.interestedModels.join(', ')}</p>
                    <p className="text-[10px] text-slate-400">{c.interestedBrands.join(', ')}</p>
                  </td>
                  <td className="px-3 py-2 tabular-nums font-bold text-blue-700 dark:text-blue-300">
                    {formatINR(c.estimatedBudget)}
                  </td>
                  <td className="px-3 py-2">
                    <select
                      value={c.leadStage}
                      onChange={(e) => {
                        updateLeadStage(c.id, e.target.value as LeadStage);
                        toast.success(`Stage updated for ${c.name}`);
                      }}
                      className="px-1.5 py-1 rounded text-[11px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                    >
                      {STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-2 text-[11px] tabular-nums">{c.followUpDate}</td>
                  <td className="px-3 py-2 text-right whitespace-nowrap">
                    <button
                      onClick={() => openWhatsAppForCustomer(c.id)}
                      className="p-1 rounded text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                      title="Open WhatsApp Chat"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => setDetailCust(c)}
                      className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                      title="View Profile"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => openEdit(c)}
                      className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                      title="Edit"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteId(c.id)}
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
          totalPages={Math.max(1, Math.ceil(filtered.length / pageSize))}
          totalItems={filtered.length}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      </div>

      <SideDrawer
        open={Boolean(detailCust)}
        onClose={() => setDetailCust(null)}
        title={detailCust?.name ?? ''}
        subtitle={detailCust ? `${detailCust.id} • ${detailCust.phone}` : ''}
      >
        {detailCust && (
          <div className="space-y-3 text-xs">
            <div className="flex flex-wrap gap-1.5">
              <Badge tone="blue">{detailCust.leadStage}</Badge>
              <Badge tone="cyan">{detailCust.preferredLanguage}</Badge>
              <Badge tone="purple">{detailCust.classification}</Badge>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2 rounded border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 block">Estimated Budget</span>
                <span className="font-bold tabular-nums">{formatINR(detailCust.estimatedBudget)}</span>
              </div>
              <div className="p-2 rounded border border-slate-200 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 block">Follow-up Date</span>
                <span className="font-bold tabular-nums">{detailCust.followUpDate}</span>
              </div>
            </div>
            <div>
              <p className="font-semibold mb-1">Previous Enquiries</p>
              <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-300">
                {detailCust.previousEnquiries.map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-semibold mb-1">Service History</p>
              {serviceRequests
                .filter((s) => s.customerId === detailCust.id)
                .map((s) => (
                  <div key={s.id} className="p-2 rounded bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 mb-1">
                    <span className="font-mono font-bold">{s.id}</span> — {s.brand} {s.model} ({s.status})
                  </div>
                ))}
            </div>
            <div>
              <p className="font-semibold mb-1">Internal Staff Notes</p>
              <p className="p-2 rounded bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                {detailCust.notes || 'No notes yet.'}
              </p>
            </div>
          </div>
        )}
      </SideDrawer>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Customer' : 'Add Customer'}>
        <form onSubmit={handleSave} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold mb-1">Customer Name</label>
              <input
                required
                value={fName}
                onChange={(e) => setFName(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">WhatsApp Number</label>
              <input
                required
                value={fPhone}
                onChange={(e) => setFPhone(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block font-semibold mb-1">Location</label>
              <input
                value={fLocation}
                onChange={(e) => setFLocation(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Language</label>
              <select
                value={fLang}
                onChange={(e) => setFLang(e.target.value as LanguageOption)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                <option value="Tanglish">Tanglish</option>
                <option value="Tamil">Tamil</option>
                <option value="English">English</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Budget (₹)</label>
              <input
                type="number"
                value={fBudget}
                onChange={(e) => setFBudget(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold mb-1">Lead Stage</label>
              <select
                value={fStage}
                onChange={(e) => setFStage(e.target.value as LeadStage)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                {STAGES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Follow-up Date</label>
              <input
                type="date"
                value={fFollowDate}
                onChange={(e) => setFFollowDate(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold mb-1">Interested Brands</label>
              <input
                value={fBrands}
                onChange={(e) => setFBrands(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Interested Models</label>
              <input
                value={fModels}
                onChange={(e) => setFModels(e.target.value)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold mb-1">Staff Notes</label>
            <textarea
              rows={2}
              value={fNotes}
              onChange={(e) => setFNotes(e.target.value)}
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
              Save Customer
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            deleteCustomer(deleteId);
            toast.success('Customer deleted');
          }
        }}
        title="Delete Customer"
        message="Delete this customer record?"
        confirmLabel="Delete"
        danger
      />
    </div>
  );
};
