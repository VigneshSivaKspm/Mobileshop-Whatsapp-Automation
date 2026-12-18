import React, { useMemo, useState } from 'react';
import { Copy, Edit2, FileText, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { LanguageOption, MessageTemplate, TemplateCategory } from '../../types';
import { Badge, ConfirmDialog, Modal, PageToolbar } from '../../components/common/UIPrimitives';

const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  'Welcome messages',
  'Product information',
  'Mobile recommendations',
  'Price enquiries',
  'Promotional offers',
  'Follow-up messages',
  'Service booking confirmations',
  'Repair estimates',
  'Repair status notifications',
  'Ready-for-collection messages',
  'Customer feedback requests',
];

export const MessageTemplatesPage: React.FC = () => {
  const { templates, addTemplate, updateTemplate, deleteTemplate } = useAppStore();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [langFilter, setLangFilter] = useState('All');
  const [selectedTpl, setSelectedTpl] = useState<MessageTemplate | null>(templates[0] ?? null);

  // Sample variable values for live preview
  const [sampleName, setSampleName] = useState('Karthik Subramanian');
  const [sampleModel, setSampleModel] = useState('OnePlus Nord CE 4');
  const [samplePrice, setSamplePrice] = useState('₹22,999');
  const [sampleServiceId, setSampleServiceId] = useState('SRV-3001');
  const [sampleStatus, setSampleStatus] = useState('Ready for Collection');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MessageTemplate | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<TemplateCategory>('Welcome messages');
  const [formLang, setFormLang] = useState<LanguageOption>('English');
  const [formContent, setFormContent] = useState('');
  const [formStatus, setFormStatus] = useState<MessageTemplate['demoApprovalStatus']>('Demo Draft');

  const filtered = useMemo(
    () =>
      templates.filter((t) => {
        if (catFilter !== 'All' && t.category !== catFilter) return false;
        if (langFilter !== 'All' && t.language !== langFilter) return false;
        if (search.trim() && !`${t.name} ${t.content} ${t.category}`.toLowerCase().includes(search.toLowerCase())) {
          return false;
        }
        return true;
      }),
    [templates, catFilter, langFilter, search]
  );

  const renderPreview = (content: string) =>
    content
      .replace(/\{\{customer_name\}\}/g, sampleName)
      .replace(/\{\{mobile_model\}\}/g, sampleModel)
      .replace(/\{\{price\}\}/g, samplePrice)
      .replace(/\{\{service_id\}\}/g, sampleServiceId)
      .replace(/\{\{repair_status\}\}/g, sampleStatus);

  const openCreate = () => {
    setEditing(null);
    setFormName('');
    setFormCategory('Welcome messages');
    setFormLang('English');
    setFormContent('Hi {{customer_name}}, {{mobile_model}} is available at {{price}} (Demo Offer).');
    setFormStatus('Demo Draft');
    setModalOpen(true);
  };

  const openEdit = (t: MessageTemplate) => {
    setEditing(t);
    setFormName(t.name);
    setFormCategory(t.category);
    setFormLang(t.language);
    setFormContent(t.content);
    setFormStatus(t.demoApprovalStatus);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const vars = Array.from(formContent.matchAll(/\{\{(\w+)\}\}/g)).map((m) => m[1]);
    const payload = {
      name: formName.trim(),
      category: formCategory,
      language: formLang,
      content: formContent.trim(),
      variables: Array.from(new Set(vars)),
      demoApprovalStatus: formStatus,
    };
    if (editing) {
      updateTemplate(editing.id, payload);
      toast.success('Template updated');
    } else {
      addTemplate(payload);
      toast.success('Template added');
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-3">
      <PageToolbar
        title="WhatsApp Message Templates"
        subtitle="Internal template library with dynamic variables and simulated demo approval statuses (Not real Meta API approvals)"
        actions={
          <button
            onClick={openCreate}
            className="px-3 py-1.5 rounded bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium flex items-center gap-1"
          >
            <Plus className="h-3.5 w-3.5" /> Create Template
          </button>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search templates..."
          className="w-full sm:w-64 px-3 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 outline-none"
        />
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
        >
          <option value="All">All Categories ({templates.length})</option>
          {TEMPLATE_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={langFilter}
          onChange={(e) => setLangFilter(e.target.value)}
          className="px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
        >
          <option value="All">All Languages</option>
          <option value="English">English</option>
          <option value="Tanglish">Tanglish</option>
          <option value="Tamil">Tamil</option>
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-7 space-y-2 max-h-[68vh] overflow-y-auto pr-1">
          {filtered.map((t) => (
            <div
              key={t.id}
              onClick={() => setSelectedTpl(t)}
              className={`p-3 rounded border cursor-pointer bg-white dark:bg-slate-900 transition-colors ${
                selectedTpl?.id === t.id
                  ? 'border-blue-600 ring-1 ring-blue-600/20'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-blue-600" />
                  {t.name}
                </span>
                <div className="flex items-center gap-1">
                  <Badge
                    tone={
                      t.demoApprovalStatus === 'Demo Approved'
                        ? 'green'
                        : t.demoApprovalStatus === 'Demo Pending Review'
                          ? 'amber'
                          : 'neutral'
                    }
                  >
                    {t.demoApprovalStatus}
                  </Badge>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openEdit(t);
                    }}
                    className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Edit2 className="h-3 w-3" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteId(t.id);
                    }}
                    className="p-1 rounded text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-1">
                <Badge tone="blue">{t.category}</Badge>
                <Badge tone="cyan">{t.language}</Badge>
                <span className="text-[10px] text-slate-400 self-center">Used {t.usageCount}×</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-2">{t.content}</p>
            </div>
          ))}
        </div>

        {/* Live Variable Preview Panel */}
        <div className="lg:col-span-5">
          <div className="p-3 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 sticky top-0 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Live Template Variable Preview</h3>
              <Badge tone="amber">Simulated Preview</Badge>
            </div>

            {selectedTpl ? (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-500 block">{'{{customer_name}}'}</label>
                    <input
                      value={sampleName}
                      onChange={(e) => setSampleName(e.target.value)}
                      className="w-full p-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 block">{'{{mobile_model}}'}</label>
                    <input
                      value={sampleModel}
                      onChange={(e) => setSampleModel(e.target.value)}
                      className="w-full p-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 block">{'{{price}}'}</label>
                    <input
                      value={samplePrice}
                      onChange={(e) => setSamplePrice(e.target.value)}
                      className="w-full p-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 block">{'{{service_id}}'}</label>
                    <input
                      value={sampleServiceId}
                      onChange={(e) => setSampleServiceId(e.target.value)}
                      className="w-full p-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] text-slate-500 block">{'{{repair_status}}'}</label>
                    <input
                      value={sampleStatus}
                      onChange={(e) => setSampleStatus(e.target.value)}
                      className="w-full p-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] text-emerald-700 dark:text-emerald-300 font-semibold">
                    <span>WHATSAPP PREVIEW ({selectedTpl.language})</span>
                    <span>{selectedTpl.demoApprovalStatus}</span>
                  </div>
                  <p className="text-xs text-slate-900 dark:text-slate-100 leading-relaxed">
                    {renderPreview(selectedTpl.content)}
                  </p>
                </div>

                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(renderPreview(selectedTpl.content));
                    toast.success('Rendered template copied');
                  }}
                  className="w-full py-1.5 rounded bg-blue-700 hover:bg-blue-800 text-white font-medium flex items-center justify-center gap-1.5"
                >
                  <Copy className="h-3.5 w-3.5" /> Copy Rendered Message
                </button>
              </>
            ) : (
              <p className="text-slate-400">Select a template from the list to preview.</p>
            )}
          </div>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Message Template' : 'Create Message Template'}
      >
        <form onSubmit={handleSave} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold mb-1">Template Name</label>
            <input
              required
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <label className="block font-semibold mb-1">Category</label>
              <select
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value as TemplateCategory)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                {TEMPLATE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Language</label>
              <select
                value={formLang}
                onChange={(e) => setFormLang(e.target.value as LanguageOption)}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                <option value="English">English</option>
                <option value="Tanglish">Tanglish</option>
                <option value="Tamil">Tamil</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block font-semibold mb-1">
              Template Body (supports {'{{customer_name}}'}, {'{{mobile_model}}'}, {'{{price}}'}, {'{{service_id}}'}, {'{{repair_status}}'})
            </label>
            <textarea
              required
              rows={4}
              value={formContent}
              onChange={(e) => setFormContent(e.target.value)}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Simulated Demo Approval Status</label>
            <select
              value={formStatus}
              onChange={(e) => setFormStatus(e.target.value as MessageTemplate['demoApprovalStatus'])}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              <option value="Demo Approved">Demo Approved</option>
              <option value="Demo Pending Review">Demo Pending Review</option>
              <option value="Demo Draft">Demo Draft</option>
            </select>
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
              Save Template
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            deleteTemplate(deleteId);
            toast.success('Template deleted');
          }
        }}
        title="Delete Template"
        message="Delete this message template?"
        confirmLabel="Delete"
        danger
      />
    </div>
  );
};
