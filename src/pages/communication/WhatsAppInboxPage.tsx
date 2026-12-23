import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bot,
  Check,
  CheckCheck,
  FileText,
  GitCompare,
  Image as ImageIcon,
  Info,
  MessageSquarePlus,
  PanelRightClose,
  PanelRightOpen,
  Paperclip,
  Send,
  Smartphone,
  Sparkles,
  UserCheck,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { ConversationFilter, LeadStage, MessageAttachment } from '../../types';
import { Badge, Modal, SideDrawer } from '../../components/common/UIPrimitives';
import { formatComparisonText, generateAIReply } from '../../utils/aiEngine';
import { formatINR, formatShortTime, makeDeviceSvg } from '../../utils/formatters';
import { filterByBranch, getEffectiveBranchId } from '../../utils/branchScope';

const FILTERS: ConversationFilter[] = [
  'All',
  'Unread',
  'AI Handling',
  'Human Handling',
  'Sales Enquiries',
  'Service Enquiries',
  'Pending Reply',
  'Follow-up Required',
  'Resolved',
];

const LEAD_STAGES: LeadStage[] = [
  'New Enquiry',
  'Contacted',
  'Interested',
  'Product Suggested',
  'Awaiting Confirmation',
  'Follow-up Required',
  'Converted',
  'Closed',
];

export const WhatsAppInboxPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const {
    session,
    activeBranchId,
    conversations,
    customers,
    mobiles,
    accessories,
    serviceCategories,
    serviceRequests,
    knowledgeBase,
    quickReplies,
    aiConfig,
    markConversationRead,
    toggleConversationHandler,
    updateConversationStatus,
    sendMessage,
    simulateCustomerReply,
    updateCustomer,
    updateLeadStage,
  } = useAppStore();

  const [selectedConvId, setSelectedConvId] = useState<string>(conversations[0]?.id ?? '');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<ConversationFilter>('All');
  const [composerText, setComposerText] = useState('');
  const [simCustomerText, setSimCustomerText] = useState('');
  const [showSimBar, setShowSimBar] = useState(false);
  const [showQuickReplies, setShowQuickReplies] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showRightPanel, setShowRightPanel] = useState(true);
  const [mobileView, setMobileView] = useState<'list' | 'chat'>('list');
  const [mobileInfoDrawer, setMobileInfoDrawer] = useState(false);
  const [isTypingAnim, setIsTypingAnim] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);

  const [attachProductModal, setAttachProductModal] = useState(false);
  const [attachCompareModal, setAttachCompareModal] = useState(false);
  const [attachQuoteModal, setAttachQuoteModal] = useState(false);
  const [productPickQuery, setProductPickQuery] = useState('');
  const [cmpId1, setCmpId1] = useState(mobiles[0]?.id ?? '');
  const [cmpId2, setCmpId2] = useState(mobiles[1]?.id ?? '');
  const [quoteDevice, setQuoteDevice] = useState('iPhone 14');
  const [quoteService, setQuoteService] = useState('Display Replacement');
  const [quoteAmount, setQuoteAmount] = useState('11500');

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const paramConv = searchParams.get('conv');
    if (paramConv && conversations.some((c) => c.id === paramConv)) {
      setSelectedConvId(paramConv);
      setMobileView('chat');
    }
  }, [searchParams, conversations]);

  const effectiveBranchId = getEffectiveBranchId(session, activeBranchId);

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return filterByBranch(conversations, effectiveBranchId).filter((c) => {
      if (q && !`${c.customerName} ${c.customerPhone} ${c.lastMessagePreview}`.toLowerCase().includes(q)) {
        return false;
      }
      switch (activeFilter) {
        case 'Unread':
          return c.unreadCount > 0;
        case 'AI Handling':
          return c.handler === 'ai';
        case 'Human Handling':
          return c.handler === 'human';
        case 'Sales Enquiries':
          return c.category === 'Sales Enquiry';
        case 'Service Enquiries':
          return c.category === 'Service Enquiry';
        case 'Pending Reply':
          return c.status === 'Pending Reply';
        case 'Follow-up Required':
          return c.status === 'Follow-up Required';
        case 'Resolved':
          return c.status === 'Resolved';
        default:
          return true;
      }
    });
  }, [conversations, searchQuery, activeFilter, effectiveBranchId]);

  const activeConv = useMemo(
    () => conversations.find((c) => c.id === selectedConvId) ?? filteredConversations[0] ?? conversations[0],
    [conversations, selectedConvId, filteredConversations]
  );

  const activeCustomer = useMemo(
    () => customers.find((cu) => cu.id === activeConv?.customerId),
    [customers, activeConv]
  );

  const customerServices = useMemo(
    () => serviceRequests.filter((s) => s.customerId === activeCustomer?.id),
    [serviceRequests, activeCustomer]
  );

  useEffect(() => {
    if (activeConv && activeConv.unreadCount > 0) {
      markConversationRead(activeConv.id);
    }
    setAiSuggestion(null);
  }, [activeConv?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages.length, isTypingAnim]);

  const handleSendAdminMessage = () => {
    if (!activeConv || !composerText.trim()) return;
    sendMessage(activeConv.id, composerText.trim(), 'admin');
    setComposerText('');
    setAiSuggestion(null);
  };

  const handleGenerateSuggestion = () => {
    if (!activeConv) return;
    const lastCustMsg = [...activeConv.messages].reverse().find((m) => m.sender === 'customer');
    const prompt = lastCustMsg?.text ?? 'Recommend popular 5G phone';
    setIsTypingAnim(true);
    setTimeout(() => {
      const res = generateAIReply(prompt, {
        mobiles,
        accessories,
        serviceCategories,
        serviceRequests,
        knowledgeBase,
        aiConfig,
        customerLanguage: activeCustomer?.preferredLanguage,
      });
      setAiSuggestion(res.replyText);
      setIsTypingAnim(false);
    }, 320);
  };

  const handleSimulateIncoming = (textToSend?: string) => {
    if (!activeConv) return;
    const msg = (textToSend ?? simCustomerText).trim();
    if (!msg) return;
    setSimCustomerText('');
    setIsTypingAnim(true);
    setTimeout(() => {
      const result = simulateCustomerReply(activeConv.id, msg);
      setIsTypingAnim(false);
      if (result.aiReplied) {
        toast.success(`AI replied (${result.intent})`);
      } else {
        toast('Customer message received');
      }
    }, 400);
  };

  const sendProductAttachment = (mobileId: string) => {
    if (!activeConv) return;
    const m = mobiles.find((x) => x.id === mobileId);
    if (!m) return;
    const attachment: MessageAttachment = {
      type: 'product',
      title: `${m.brand} ${m.model} — ${formatINR(m.offerPrice)}`,
      subtitle: `${m.processor} • ${m.displaySize} ${m.refreshRate} • ${m.battery}`,
      productId: m.id,
    };
    sendMessage(
      activeConv.id,
      `${m.brand} ${m.model} (${m.availability})\nMRP: ${formatINR(m.sellingPrice)} | Offer: ${formatINR(m.offerPrice)}\nSpecs: ${m.processor}, ${m.rearCamera}, ${m.battery} (${m.chargingSpeed}).`,
      'admin',
      attachment
    );
    setAttachProductModal(false);
    toast.success(`Sent ${m.model}`);
  };

  const sendComparisonAttachment = () => {
    if (!activeConv) return;
    const m1 = mobiles.find((x) => x.id === cmpId1);
    const m2 = mobiles.find((x) => x.id === cmpId2);
    if (!m1 || !m2) return;
    const summary = formatComparisonText(m1, m2, activeCustomer?.preferredLanguage ?? 'English');
    sendMessage(activeConv.id, summary, 'admin', {
      type: 'comparison',
      title: `${m1.model} vs ${m2.model}`,
      subtitle: 'Side-by-Side Comparison',
      comparisonIds: [m1.id, m2.id],
      meta: [
        { label: 'Offer Price', value: `${formatINR(m1.offerPrice)} vs ${formatINR(m2.offerPrice)}` },
        { label: 'Battery', value: `${m1.battery} vs ${m2.battery}` },
      ],
    });
    setAttachCompareModal(false);
    toast.success('Comparison sent');
  };

  const sendQuotationAttachment = () => {
    if (!activeConv) return;
    const amt = Number(quoteAmount) || 0;
    sendMessage(
      activeConv.id,
      `Service Quotation — ${quoteDevice} (${quoteService})\nEstimated Cost: ${formatINR(amt)}. Reply YES to confirm.`,
      'admin',
      {
        type: 'quotation',
        title: `Service Quotation • ${quoteDevice}`,
        subtitle: quoteService,
        meta: [
          { label: 'Est. Cost', value: formatINR(amt) },
          { label: 'Warranty', value: '90 Days Service' },
        ],
      }
    );
    setAttachQuoteModal(false);
    toast.success('Quotation sent');
  };

  const sendDemoImageAttachment = () => {
    if (!activeConv) return;
    const sampleModel = mobiles[4];
    sendMessage(activeConv.id, `Product preview: ${sampleModel.brand} ${sampleModel.model}`, 'admin', {
      type: 'image',
      title: `${sampleModel.brand} ${sampleModel.model}`,
      subtitle: `Offer: ${formatINR(sampleModel.offerPrice)}`,
      imageUrl: makeDeviceSvg(sampleModel.model, sampleModel.brand, '#1e40af'),
    });
    setShowAttachMenu(false);
  };

  const rightPanelSummary = useMemo(() => {
    if (!activeConv) return '';
    if (activeConv.category === 'Service Enquiry') {
      return `Service enquiry regarding repair or device check. Handled by ${activeConv.handler === 'ai' ? 'AI Assistant' : 'Staff'}.`;
    }
    return `Interested in ${activeCustomer?.interestedModels[0] ?? 'smartphones'} around ${formatINR(activeCustomer?.estimatedBudget)}. Prefers ${activeCustomer?.preferredLanguage ?? 'English'}.`;
  }, [activeConv, activeCustomer]);

  return (
    <div className="h-[calc(100dvh-9.25rem)] lg:h-[calc(100vh-5.75rem)] grid grid-cols-12 gap-3 overflow-hidden">
      {/* LEFT PANEL: Conversation List (full screen on mobile when mobileView === 'list') */}
      <div
        className={`col-span-12 md:col-span-4 lg:col-span-3 ${
          mobileView === 'chat' ? 'hidden md:flex' : 'flex'
        } flex-col rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 min-h-0 overflow-hidden`}
      >
        <div className="p-2.5 border-b border-slate-200 dark:border-slate-800 space-y-2 shrink-0">
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations..."
            className="w-full px-3 py-1.5 rounded-md text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none focus:border-blue-500"
          />
          <select
            value={activeFilter}
            onChange={(e) => setActiveFilter(e.target.value as ConversationFilter)}
            className="w-full px-2.5 py-1.5 rounded-md text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 outline-none"
          >
            {FILTERS.map((f) => (
              <option key={f} value={f}>
                Filter: {f}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          {filteredConversations.map((c) => {
            const isSelected = activeConv?.id === c.id;
            return (
              <button
                key={c.id}
                onClick={() => {
                  setSelectedConvId(c.id);
                  setMobileView('chat');
                }}
                className={`w-full px-3 py-3 md:py-2.5 text-left transition-colors flex items-start gap-2.5 ${
                  isSelected
                    ? 'bg-blue-50/80 dark:bg-blue-950/40 border-l-2 border-blue-700'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <div
                  className="h-8 w-8 rounded-full text-white text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5"
                  style={{ backgroundColor: c.avatarColor }}
                >
                  {c.customerName
                    .split(' ')
                    .slice(0, 2)
                    .map((p) => p[0])
                    .join('')}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[13px] font-semibold truncate text-slate-900 dark:text-slate-100">
                      {c.customerName}
                    </span>
                    <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                      {formatShortTime(c.lastMessageTime)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-0.5">
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {c.lastMessagePreview}
                    </p>
                    {c.unreadCount > 0 ? (
                      <span className="h-4 min-w-[16px] px-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums shrink-0">
                        {c.unreadCount}
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {c.handler === 'ai' ? 'AI' : 'Staff'}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* MIDDLE PANEL: Conversation Workspace (full screen on mobile when mobileView === 'chat') */}
      <div
        className={`col-span-12 ${
          showRightPanel ? 'md:col-span-8 lg:col-span-6' : 'md:col-span-8 lg:col-span-9'
        } ${
          mobileView === 'list' ? 'hidden md:flex' : 'flex'
        } flex-col rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 min-h-0 overflow-hidden`}
      >
        {activeConv ? (
          <>
            {/* Clean Single-Row Chat Header */}
            <div className="px-2.5 sm:px-3.5 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  onClick={() => setMobileView('list')}
                  className="md:hidden p-1.5 -ml-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0"
                  aria-label="Back to conversations"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <div
                  className="h-8 w-8 rounded-full text-white text-xs font-semibold flex items-center justify-center shrink-0"
                  style={{ backgroundColor: activeConv.avatarColor }}
                >
                  {activeConv.customerName[0]}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-semibold truncate">{activeConv.customerName}</span>
                    <span className="hidden sm:inline text-xs text-slate-400">{activeConv.customerPhone}</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {activeConv.category} • {activeCustomer?.preferredLanguage ?? 'English'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() =>
                    toggleConversationHandler(
                      activeConv.id,
                      activeConv.handler === 'ai' ? 'human' : 'ai',
                      activeConv.handler === 'ai' ? 'Staff takeover' : undefined
                    )
                  }
                  className={`px-2.5 py-1 rounded-md text-xs font-medium border flex items-center gap-1 ${
                    activeConv.handler === 'ai'
                      ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-200 dark:border-blue-800'
                      : 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700'
                  }`}
                  title="Switch between AI and Human Staff handling"
                >
                  {activeConv.handler === 'ai' ? (
                    <>
                      <Bot className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">AI</span>
                    </>
                  ) : (
                    <>
                      <UserCheck className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Staff</span>
                    </>
                  )}
                </button>

                <select
                  value={activeConv.status}
                  onChange={(e) =>
                    updateConversationStatus(activeConv.id, e.target.value as typeof activeConv.status)
                  }
                  className="px-2 py-1 rounded-md text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 outline-none"
                >
                  <option value="Active">Active</option>
                  <option value="Pending Reply">Pending Reply</option>
                  <option value="Follow-up Required">Follow-up</option>
                  <option value="Resolved">Resolved</option>
                </select>

                <button
                  onClick={() => setShowSimBar((v) => !v)}
                  className={`p-1.5 rounded-md border ${
                    showSimBar
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                  title="Simulate Incoming Customer Message"
                >
                  <MessageSquarePlus className="h-4 w-4" />
                </button>

                <button
                  onClick={() => setMobileInfoDrawer(true)}
                  className="lg:hidden p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  title="Customer Details"
                >
                  <Info className="h-4 w-4" />
                </button>

                <button
                  onClick={() => setShowRightPanel((v) => !v)}
                  className="hidden lg:flex p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  title={showRightPanel ? 'Hide Customer Panel' : 'Show Customer Panel'}
                >
                  {showRightPanel ? <PanelRightClose className="h-4 w-4" /> : <PanelRightOpen className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Optional Customer Message Simulator */}
            {showSimBar && (
              <div className="px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 space-y-2 shrink-0">
                <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-200">
                  <span>Test Customer Message (Triggers AI)</span>
                  <button onClick={() => setShowSimBar(false)} className="text-slate-400 hover:text-slate-600">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="flex gap-2">
                  <input
                    value={simCustomerText}
                    onChange={(e) => setSimCustomerText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSimulateIncoming()}
                    placeholder="e.g. '25k budget la best camera 5G phone?'"
                    className="flex-1 px-2.5 py-1.5 text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 outline-none"
                  />
                  <button
                    onClick={() => handleSimulateIncoming()}
                    className="px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium"
                  >
                    Simulate
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    '25k budget la best 5G camera phone?',
                    'iPhone 15 offer price?',
                    'Compare Nord CE 4 vs Moto Edge 50 Fusion',
                    'SRV-3001 status?',
                  ].map((sample) => (
                    <button
                      key={sample}
                      onClick={() => handleSimulateIncoming(sample)}
                      className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] hover:border-blue-400"
                    >
                      {sample}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Message Thread */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#f6f8fb] dark:bg-[#0c1322]">
              {activeConv.messages.map((msg) => {
                if (msg.sender === 'system') {
                  return (
                    <div key={msg.id} className="flex justify-center">
                      <span className="px-3 py-0.5 rounded-full bg-slate-200/70 dark:bg-slate-800 text-[11px] text-slate-600 dark:text-slate-300">
                        {msg.text}
                      </span>
                    </div>
                  );
                }

                const isCustomer = msg.sender === 'customer';
                const isAI = msg.sender === 'ai';

                return (
                  <div key={msg.id} className={`flex ${isCustomer ? 'justify-start' : 'justify-end'}`}>
                    <div
                      className={`max-w-[80%] rounded-lg px-3.5 py-2.5 shadow-2xs text-[13px] ${
                        isCustomer
                          ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-slate-700'
                          : isAI
                            ? 'bg-blue-50 dark:bg-blue-950/60 text-slate-900 dark:text-slate-100 border border-blue-100 dark:border-blue-900'
                            : 'bg-emerald-50 dark:bg-emerald-950/50 text-slate-900 dark:text-slate-100 border border-emerald-100 dark:border-emerald-900'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3 mb-1">
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          {isCustomer ? activeConv.customerName : isAI ? 'AI Assistant' : 'Staff'}
                        </span>
                      </div>

                      <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>

                      {msg.attachment && (
                        <div className="mt-2 p-2.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 text-xs">
                          <div className="flex items-center gap-1.5 font-semibold text-blue-700 dark:text-blue-300">
                            {msg.attachment.type === 'product' && <Smartphone className="h-3.5 w-3.5" />}
                            {msg.attachment.type === 'comparison' && <GitCompare className="h-3.5 w-3.5" />}
                            {(msg.attachment.type === 'repair' || msg.attachment.type === 'quotation') && (
                              <Wrench className="h-3.5 w-3.5" />
                            )}
                            {msg.attachment.type === 'image' && <ImageIcon className="h-3.5 w-3.5" />}
                            <span>{msg.attachment.title}</span>
                          </div>
                          {msg.attachment.subtitle && (
                            <p className="text-[11px] text-slate-500 mt-0.5">{msg.attachment.subtitle}</p>
                          )}
                          {msg.attachment.imageUrl && (
                            <img
                              src={msg.attachment.imageUrl}
                              alt={msg.attachment.title}
                              className="mt-2 h-24 w-24 rounded border border-slate-200 dark:border-slate-700 object-contain bg-slate-50"
                            />
                          )}
                          {msg.attachment.meta && (
                            <div className="mt-2 grid grid-cols-2 gap-2 pt-1.5 border-t border-slate-100 dark:border-slate-800">
                              {msg.attachment.meta.map((kv) => (
                                <div key={kv.label}>
                                  <span className="text-[10px] text-slate-400 block">{kv.label}</span>
                                  <span className="font-semibold text-[11px]">{kv.value}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      <div className="flex items-center justify-end gap-1 mt-1 text-[10px] text-slate-400 tabular-nums">
                        <span>{formatShortTime(msg.timestamp)}</span>
                        {!isCustomer &&
                          (msg.status === 'read' ? (
                            <CheckCheck className="h-3 w-3 text-sky-500" />
                          ) : (
                            <Check className="h-3 w-3" />
                          ))}
                      </div>
                    </div>
                  </div>
                );
              })}

              {isTypingAnim && (
                <div className="flex justify-end">
                  <div className="px-3 py-2 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-xs text-blue-700 dark:text-blue-300">
                    AI Assistant is typing...
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* AI Draft Suggestion Banner */}
            {aiSuggestion && (
              <div className="px-3.5 py-2 bg-blue-50 dark:bg-blue-950/40 border-t border-blue-200 dark:border-blue-800 space-y-1.5 shrink-0">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-blue-800 dark:text-blue-300 flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5" /> Suggested Reply
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setComposerText(aiSuggestion);
                        setAiSuggestion(null);
                      }}
                      className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-blue-300 text-[11px] font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        sendMessage(activeConv.id, aiSuggestion, 'ai');
                        setAiSuggestion(null);
                        toast.success('Sent');
                      }}
                      className="px-2.5 py-0.5 rounded bg-blue-700 text-white text-[11px] font-medium"
                    >
                      Send
                    </button>
                    <button onClick={() => setAiSuggestion(null)} className="text-slate-400">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-200 whitespace-pre-line max-h-24 overflow-y-auto">
                  {aiSuggestion}
                </p>
              </div>
            )}

            {/* Composer */}
            <div className="relative p-2.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
              {showQuickReplies && (
                <div className="absolute bottom-full left-2 mb-1 w-80 max-h-56 overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md shadow-xl z-20 divide-y divide-slate-100 dark:divide-slate-800">
                  <div className="px-3 py-2 text-xs font-semibold bg-slate-50 dark:bg-slate-800 flex justify-between">
                    <span>Quick Replies</span>
                    <button onClick={() => setShowQuickReplies(false)}>
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {quickReplies.map((qr) => (
                    <button
                      key={qr.id}
                      onClick={() => {
                        setComposerText(qr.content);
                        setShowQuickReplies(false);
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-blue-50 dark:hover:bg-blue-950/40"
                    >
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span>{qr.title}</span>
                        <span className="font-mono text-[11px] text-blue-600">{qr.shortcut}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">{qr.content}</p>
                    </button>
                  ))}
                </div>
              )}

              {showAttachMenu && (
                <div className="absolute bottom-full left-12 mb-1 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md shadow-xl z-20 py-1">
                  <button
                    onClick={() => {
                      setShowAttachMenu(false);
                      setAttachProductModal(true);
                    }}
                    className="w-full px-3 py-2 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 text-left"
                  >
                    <Smartphone className="h-3.5 w-3.5 text-blue-600" /> Mobile Product Card
                  </button>
                  <button
                    onClick={() => {
                      setShowAttachMenu(false);
                      setAttachCompareModal(true);
                    }}
                    className="w-full px-3 py-2 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 text-left"
                  >
                    <GitCompare className="h-3.5 w-3.5 text-violet-600" /> Product Comparison
                  </button>
                  <button
                    onClick={() => {
                      setShowAttachMenu(false);
                      setAttachQuoteModal(true);
                    }}
                    className="w-full px-3 py-2 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 text-left"
                  >
                    <FileText className="h-3.5 w-3.5 text-amber-600" /> Service Quotation
                  </button>
                  <button
                    onClick={sendDemoImageAttachment}
                    className="w-full px-3 py-2 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 text-left"
                  >
                    <ImageIcon className="h-3.5 w-3.5 text-emerald-600" /> Product Image
                  </button>
                </div>
              )}

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    setShowQuickReplies((v) => !v);
                    setShowAttachMenu(false);
                  }}
                  className="p-2 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-amber-600"
                  title="Quick Replies"
                >
                  <Zap className="h-4 w-4" />
                </button>
                <button
                  onClick={() => {
                    setShowAttachMenu((v) => !v);
                    setShowQuickReplies(false);
                  }}
                  className="p-2 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                  title="Attach Product / Quotation"
                >
                  <Paperclip className="h-4 w-4" />
                </button>
                <button
                  onClick={handleGenerateSuggestion}
                  className="px-2.5 py-2 rounded-md border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 text-blue-700 dark:text-blue-300 text-xs font-medium flex items-center gap-1 shrink-0"
                  title="Suggest AI Reply"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Suggest</span>
                </button>
                <input
                  value={composerText}
                  onChange={(e) => setComposerText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSendAdminMessage();
                    }
                  }}
                  placeholder="Type a reply..."
                  className="flex-1 px-3 py-2 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none focus:border-blue-500"
                />
                <button
                  onClick={handleSendAdminMessage}
                  disabled={!composerText.trim()}
                  className="px-3.5 py-2 rounded-md bg-blue-700 hover:bg-blue-800 disabled:opacity-40 text-white text-xs font-medium flex items-center gap-1"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Send</span>
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-xs text-slate-500">
            Select a conversation to begin
          </div>
        )}
      </div>

      {/* RIGHT PANEL: Clean Customer Context */}
      {showRightPanel && activeConv && (
        <div className="hidden lg:flex lg:col-span-3 flex-col rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 min-h-0 overflow-y-auto p-3.5 space-y-3.5 text-xs">
          <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                {activeConv.customerName}
              </h3>
              {activeCustomer && <Badge tone="blue">{activeCustomer.classification}</Badge>}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {activeConv.customerPhone} • {activeCustomer?.location ?? 'Coimbatore'}
            </p>
          </div>

          <div>
            <p className="text-[11px] font-medium text-slate-400 mb-1">Summary</p>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{rightPanelSummary}</p>
          </div>

          {activeCustomer && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 rounded-md bg-slate-50 dark:bg-slate-800/60">
                  <span className="text-[11px] text-slate-400 block">Budget</span>
                  <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                    {formatINR(activeCustomer.estimatedBudget)}
                  </span>
                </div>
                <div className="p-2.5 rounded-md bg-slate-50 dark:bg-slate-800/60">
                  <span className="text-[11px] text-slate-400 block">Preferred</span>
                  <span className="font-semibold truncate block">
                    {activeCustomer.interestedBrands.join(', ')}
                  </span>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-medium text-slate-400 block mb-1">Lead Stage</label>
                <select
                  value={activeCustomer.leadStage}
                  onChange={(e) => {
                    updateLeadStage(activeCustomer.id, e.target.value as LeadStage);
                    toast.success(`Stage: ${e.target.value}`);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-md text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  {LEAD_STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-medium text-slate-400 block mb-1">Follow-up Date</label>
                <input
                  type="date"
                  value={activeCustomer.followUpDate}
                  onChange={(e) => {
                    updateCustomer(activeCustomer.id, { followUpDate: e.target.value });
                    toast.success('Follow-up date saved');
                  }}
                  className="w-full px-2.5 py-1.5 rounded-md text-xs border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>

              {customerServices.length > 0 && (
                <div>
                  <p className="text-[11px] font-medium text-slate-400 mb-1.5">Service Tickets</p>
                  <div className="space-y-1.5">
                    {customerServices.map((srv) => (
                      <div
                        key={srv.id}
                        className="p-2 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-semibold text-blue-700 dark:text-blue-300">
                            {srv.id}
                          </span>
                          <Badge tone="amber">{srv.status}</Badge>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                          {srv.brand} {srv.model}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="text-[11px] font-medium text-slate-400 block mb-1">Staff Notes</label>
                <textarea
                  rows={3}
                  value={activeCustomer.notes}
                  onChange={(e) => updateCustomer(activeCustomer.id, { notes: e.target.value })}
                  className="w-full p-2 rounded-md text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none focus:border-blue-500"
                />
              </div>
            </>
          )}
        </div>
      )}

      {/* Mobile / Tablet Customer Info Drawer */}
      <SideDrawer
        open={mobileInfoDrawer}
        onClose={() => setMobileInfoDrawer(false)}
        title={activeConv?.customerName ?? 'Customer Info'}
        subtitle={activeConv?.customerPhone}
      >
        {activeConv && activeCustomer && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center gap-2">
              <Badge tone="blue">{activeCustomer.classification}</Badge>
              <Badge tone="cyan">{activeCustomer.preferredLanguage}</Badge>
            </div>
            <p className="text-slate-600 dark:text-slate-300">{rightPanelSummary}</p>
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-md bg-slate-50 dark:bg-slate-800/60">
                <span className="text-[11px] text-slate-400 block">Budget</span>
                <span className="font-semibold tabular-nums">{formatINR(activeCustomer.estimatedBudget)}</span>
              </div>
              <div className="p-2.5 rounded-md bg-slate-50 dark:bg-slate-800/60">
                <span className="text-[11px] text-slate-400 block">Preferred</span>
                <span className="font-semibold">{activeCustomer.interestedBrands.join(', ')}</span>
              </div>
            </div>
            <div>
              <label className="text-[11px] font-medium text-slate-400 block mb-1">Lead Stage</label>
              <select
                value={activeCustomer.leadStage}
                onChange={(e) => {
                  updateLeadStage(activeCustomer.id, e.target.value as LeadStage);
                  toast.success(`Stage: ${e.target.value}`);
                }}
                className="w-full px-2.5 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                {LEAD_STAGES.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-medium text-slate-400 block mb-1">Follow-up Date</label>
              <input
                type="date"
                value={activeCustomer.followUpDate}
                onChange={(e) => {
                  updateCustomer(activeCustomer.id, { followUpDate: e.target.value });
                  toast.success('Follow-up saved');
                }}
                className="w-full px-2.5 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-slate-400 block mb-1">Staff Notes</label>
              <textarea
                rows={3}
                value={activeCustomer.notes}
                onChange={(e) => updateCustomer(activeCustomer.id, { notes: e.target.value })}
                className="w-full p-2 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
            </div>
          </div>
        )}
      </SideDrawer>

      {/* Attach Product Modal */}
      <Modal
        open={attachProductModal}
        onClose={() => setAttachProductModal(false)}
        title="Attach Mobile Product"
      >
        <div className="space-y-2.5">
          <input
            value={productPickQuery}
            onChange={(e) => setProductPickQuery(e.target.value)}
            placeholder="Search brand or model..."
            className="w-full px-3 py-1.5 rounded-md text-xs border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none"
          />
          <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {mobiles
              .filter((m) =>
                `${m.brand} ${m.model}`.toLowerCase().includes(productPickQuery.toLowerCase())
              )
              .slice(0, 15)
              .map((m) => (
                <div key={m.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-semibold">
                      {m.brand} {m.model}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {m.availability} • {formatINR(m.offerPrice)}
                    </p>
                  </div>
                  <button
                    onClick={() => sendProductAttachment(m.id)}
                    className="px-2.5 py-1 rounded bg-blue-700 text-white text-xs font-medium hover:bg-blue-800"
                  >
                    Send
                  </button>
                </div>
              ))}
          </div>
        </div>
      </Modal>

      {/* Attach Comparison Modal */}
      <Modal
        open={attachCompareModal}
        onClose={() => setAttachCompareModal(false)}
        title="Send Product Comparison"
        footer={
          <>
            <button
              onClick={() => setAttachCompareModal(false)}
              className="px-3 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700"
            >
              Cancel
            </button>
            <button
              onClick={sendComparisonAttachment}
              className="px-3 py-1.5 text-xs rounded bg-blue-700 text-white font-medium"
            >
              Send Comparison
            </button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="block font-semibold mb-1">First Model</label>
            <select
              value={cmpId1}
              onChange={(e) => setCmpId1(e.target.value)}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              {mobiles.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.brand} {m.model} ({formatINR(m.offerPrice)})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Second Model</label>
            <select
              value={cmpId2}
              onChange={(e) => setCmpId2(e.target.value)}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              {mobiles.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.brand} {m.model} ({formatINR(m.offerPrice)})
                </option>
              ))}
            </select>
          </div>
        </div>
      </Modal>

      {/* Attach Service Quotation Modal */}
      <Modal
        open={attachQuoteModal}
        onClose={() => setAttachQuoteModal(false)}
        title="Send Service Quotation"
        footer={
          <>
            <button
              onClick={() => setAttachQuoteModal(false)}
              className="px-3 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700"
            >
              Cancel
            </button>
            <button
              onClick={sendQuotationAttachment}
              className="px-3 py-1.5 text-xs rounded bg-blue-700 text-white font-medium"
            >
              Send Quotation
            </button>
          </>
        }
      >
        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold mb-1">Device Brand & Model</label>
            <input
              value={quoteDevice}
              onChange={(e) => setQuoteDevice(e.target.value)}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Service Category</label>
            <select
              value={quoteService}
              onChange={(e) => setQuoteService(e.target.value)}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              {serviceCategories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">Estimated Cost (₹)</label>
            <input
              type="number"
              value={quoteAmount}
              onChange={(e) => setQuoteAmount(e.target.value)}
              className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};
