import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Bot,
  Check,
  CheckCheck,
  Cpu,
  FileText,
  GitCompare,
  Image as ImageIcon,
  Info,
  MessageSquarePlus,
  Paperclip,
  Phone,
  Send,
  Smartphone,
  Sparkles,
  Tag,
  UserCheck,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { ConversationFilter, LeadStage, MessageAttachment } from '../../types';
import { Badge, Modal } from '../../components/common/UIPrimitives';
import { formatComparisonText, generateAIReply } from '../../utils/aiEngine';
import { formatINR, formatShortTime, makeDeviceSvg } from '../../utils/formatters';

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
  const [isTypingAnim, setIsTypingAnim] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);

  // Attachment Modal States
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

  // Deep link support (?conv=CONV-101)
  useEffect(() => {
    const paramConv = searchParams.get('conv');
    if (paramConv && conversations.some((c) => c.id === paramConv)) {
      setSelectedConvId(paramConv);
    }
  }, [searchParams, conversations]);

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return conversations.filter((c) => {
      if (q && !`${c.customerName} ${c.customerPhone} ${c.lastMessagePreview} ${c.tags.join(' ')}`.toLowerCase().includes(q)) {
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
  }, [conversations, searchQuery, activeFilter]);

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
    }, 380);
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
        toast.success(`Simulated AI replied (${result.intent})`);
      } else {
        toast('Customer message added (Queued for Staff Reply)');
      }
    }, 500);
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
      `📱 ${m.brand} ${m.model} (${m.availability})\nMRP: ${formatINR(m.sellingPrice)} | LEO Offer Price: ${formatINR(m.offerPrice)}\nKey Specs: ${m.processor}, ${m.rearCamera}, ${m.battery} (${m.chargingSpeed}).`,
      'admin',
      attachment
    );
    setAttachProductModal(false);
    toast.success(`Sent ${m.model} product card`);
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
      subtitle: 'Live Side-by-Side Comparison (Demo)',
      comparisonIds: [m1.id, m2.id],
      meta: [
        { label: 'Offer Price', value: `${formatINR(m1.offerPrice)} vs ${formatINR(m2.offerPrice)}` },
        { label: 'Battery', value: `${m1.battery} vs ${m2.battery}` },
      ],
    });
    setAttachCompareModal(false);
    toast.success('Comparison card sent');
  };

  const sendQuotationAttachment = () => {
    if (!activeConv) return;
    const amt = Number(quoteAmount) || 0;
    sendMessage(
      activeConv.id,
      `🔧 Service Quotation — ${quoteDevice} (${quoteService})\nEstimated Cost: ${formatINR(amt)} (Demo Estimate). Reply YES to confirm repair.`,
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
    toast.success('Service quotation sent');
  };

  const sendDemoImageAttachment = () => {
    if (!activeConv) return;
    const sampleModel = mobiles[4];
    sendMessage(activeConv.id, `Here is the product preview for ${sampleModel.brand} ${sampleModel.model} (Demo Image):`, 'admin', {
      type: 'image',
      title: `${sampleModel.brand} ${sampleModel.model}`,
      subtitle: `Offer Price: ${formatINR(sampleModel.offerPrice)}`,
      imageUrl: makeDeviceSvg(sampleModel.model, sampleModel.brand, '#1e40af'),
    });
    setShowAttachMenu(false);
  };

  const rightPanelSummary = useMemo(() => {
    if (!activeConv) return '';
    const msgs = activeConv.messages.slice(-3).map((m) => m.text).join(' ');
    if (msgs.toLowerCase().includes('repair') || msgs.toLowerCase().includes('display') || activeConv.category === 'Service Enquiry') {
      return `Customer enquired about mobile repair / service status. Current handler: ${activeConv.handler.toUpperCase()}.`;
    }
    return `Interested in ${activeCustomer?.interestedModels[0] ?? '5G smartphones'} around ${formatINR(activeCustomer?.estimatedBudget)}. Prefers ${activeCustomer?.preferredLanguage ?? 'English'} replies.`;
  }, [activeConv, activeCustomer]);

  return (
    <div className="h-[calc(100vh-5.75rem)] flex flex-col gap-2">
      {/* Top Compact Inbox Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          <h1 className="text-sm font-semibold">WhatsApp Business Inbox</h1>
          <Badge tone="blue">{conversations.length} Threads</Badge>
          <Badge tone="amber">{conversations.filter((c) => c.unreadCount > 0).length} Unread</Badge>
          <span className="hidden md:inline text-[11px] text-slate-400">
            Simulated WhatsApp Business Workspace • Real-time AI + Manual Control
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setShowSimBar((v) => !v)}
            className={`px-2.5 py-1 rounded text-xs font-medium border flex items-center gap-1 ${
              showSimBar
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            <span>Simulate Customer Chat</span>
          </button>
          <button
            onClick={() => setShowRightPanel((v) => !v)}
            className="px-2.5 py-1 rounded text-xs font-medium border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1"
          >
            <Info className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{showRightPanel ? 'Hide' : 'Show'} Customer Info</span>
          </button>
        </div>
      </div>

      {/* Three-Panel Desktop Workspace */}
      <div className="flex-1 min-h-0 grid grid-cols-12 gap-2 overflow-hidden">
        {/* LEFT PANEL: Conversation List */}
        <div className="col-span-12 md:col-span-4 lg:col-span-3 flex flex-col rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 min-h-0 overflow-hidden">
          <div className="p-2 border-b border-slate-200 dark:border-slate-800 space-y-2 shrink-0">
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search customer, phone, tag..."
              className="w-full px-2.5 py-1.5 rounded text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none focus:border-blue-500"
            />
            <div className="flex items-center gap-1 overflow-x-auto pb-1">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  className={`px-2 py-0.5 rounded text-[10px] font-medium whitespace-nowrap border ${
                    activeFilter === f
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {filteredConversations.map((c) => {
              const isSelected = activeConv?.id === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => setSelectedConvId(c.id)}
                  className={`w-full px-2.5 py-2 text-left transition-colors flex items-start gap-2.5 ${
                    isSelected
                      ? 'bg-blue-50/90 dark:bg-blue-950/50 border-l-2 border-blue-700'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div
                    className="h-8 w-8 rounded-full text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5"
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
                      <span className="text-xs font-semibold truncate text-slate-900 dark:text-slate-100">
                        {c.customerName}
                      </span>
                      <span className="text-[10px] text-slate-400 tabular-nums shrink-0">
                        {formatShortTime(c.lastMessageTime)}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {c.lastMessagePreview}
                    </p>
                    <div className="flex items-center justify-between gap-1 mt-1">
                      <div className="flex items-center gap-1 overflow-hidden">
                        <span
                          className={`inline-flex items-center gap-0.5 px-1 py-0.2 rounded text-[9px] font-semibold ${
                            c.handler === 'ai'
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200'
                              : 'bg-violet-100 text-violet-800 dark:bg-violet-900/60 dark:text-violet-200'
                          }`}
                        >
                          {c.handler === 'ai' ? <Bot className="h-2.5 w-2.5" /> : <UserCheck className="h-2.5 w-2.5" />}
                          {c.handler === 'ai' ? 'AI' : 'Staff'}
                        </span>
                        <span className="text-[9px] px-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 truncate">
                          {c.status}
                        </span>
                      </div>
                      {c.unreadCount > 0 && (
                        <span className="h-4 min-w-[16px] px-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                          {c.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* MIDDLE PANEL: Conversation Workspace */}
        <div
          className={`col-span-12 ${
            showRightPanel ? 'md:col-span-8 lg:col-span-6' : 'md:col-span-8 lg:col-span-9'
          } flex flex-col rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 min-h-0 overflow-hidden`}
        >
          {activeConv ? (
            <>
              {/* Chat Workspace Header */}
              <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-900 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className="h-8 w-8 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0"
                    style={{ backgroundColor: activeConv.avatarColor }}
                  >
                    {activeConv.customerName[0]}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold truncate">{activeConv.customerName}</span>
                      <Badge tone={activeConv.category === 'Service Enquiry' ? 'amber' : 'blue'}>
                        {activeConv.category}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-slate-500 flex items-center gap-2">
                      <span className="flex items-center gap-1">
                        <Phone className="h-3 w-3" /> {activeConv.customerPhone}
                      </span>
                      <span>• {activeCustomer?.preferredLanguage ?? 'English'}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() =>
                      toggleConversationHandler(
                        activeConv.id,
                        activeConv.handler === 'ai' ? 'human' : 'ai',
                        activeConv.handler === 'ai' ? 'Admin manual takeover' : undefined
                      )
                    }
                    className={`px-2 py-1 rounded text-[11px] font-medium border flex items-center gap-1 ${
                      activeConv.handler === 'ai'
                        ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-200 dark:border-blue-800'
                        : 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-200 dark:border-violet-800'
                    }`}
                  >
                    {activeConv.handler === 'ai' ? (
                      <>
                        <Bot className="h-3.5 w-3.5" /> AI Active (Switch to Human)
                      </>
                    ) : (
                      <>
                        <UserCheck className="h-3.5 w-3.5" /> Human Mode (Resume AI)
                      </>
                    )}
                  </button>

                  <select
                    value={activeConv.status}
                    onChange={(e) =>
                      updateConversationStatus(activeConv.id, e.target.value as typeof activeConv.status)
                    }
                    className="px-2 py-1 rounded text-[11px] border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 outline-none"
                  >
                    <option value="Active">Active</option>
                    <option value="Pending Reply">Pending Reply</option>
                    <option value="Follow-up Required">Follow-up Required</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>
              </div>

              {/* Optional Customer Simulator Bar */}
              {showSimBar && (
                <div className="px-3 py-2 bg-emerald-50/90 dark:bg-emerald-950/30 border-b border-emerald-200 dark:border-emerald-800 space-y-1.5 shrink-0">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                    <span>Simulate Incoming WhatsApp Customer Message (Triggers Live AI & Rules)</span>
                    <button onClick={() => setShowSimBar(false)} className="hover:opacity-75">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      value={simCustomerText}
                      onChange={(e) => setSimCustomerText(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSimulateIncoming()}
                      placeholder="Type as customer: e.g. '25k budget la best camera 5G phone ethu irukku?'"
                      className="flex-1 px-2.5 py-1 text-xs rounded border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-900 outline-none"
                    />
                    <button
                      onClick={() => handleSimulateIncoming()}
                      className="px-3 py-1 rounded bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium"
                    >
                      Receive & Run AI
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {[
                      '25k budget la best 5G camera phone sollunga anna',
                      'iPhone 15 offer price enna? Stock irukka?',
                      'Compare OnePlus Nord CE 4 vs Moto Edge 50 Fusion',
                      'SRV-3001 repair status check',
                      'Can I talk to shop staff directly?',
                    ].map((sample) => (
                      <button
                        key={sample}
                        onClick={() => handleSimulateIncoming(sample)}
                        className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 text-[10px] hover:bg-emerald-100 dark:hover:bg-emerald-900/40"
                      >
                        {sample}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Message Thread Area */}
              <div className="flex-1 overflow-y-auto p-3 space-y-2.5 bg-[#f0f2f5] dark:bg-[#0e1624]">
                {activeConv.messages.map((msg) => {
                  if (msg.sender === 'system') {
                    return (
                      <div key={msg.id} className="flex justify-center">
                        <span className="px-2.5 py-0.5 rounded-full bg-slate-200/80 dark:bg-slate-800 text-[10px] text-slate-600 dark:text-slate-300">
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
                        className={`max-w-[82%] rounded-lg px-3 py-2 shadow-xs border text-xs ${
                          isCustomer
                            ? 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'
                            : isAI
                              ? 'bg-blue-50 dark:bg-blue-950/70 border-blue-200 dark:border-blue-800 text-slate-900 dark:text-slate-100'
                              : 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3 mb-1">
                          <span className="text-[10px] font-semibold flex items-center gap-1 opacity-80">
                            {isCustomer ? (
                              activeConv.customerName
                            ) : isAI ? (
                              <>
                                <Bot className="h-3 w-3 text-blue-600 dark:text-blue-400" /> LEO AI Assistant
                              </>
                            ) : (
                              <>
                                <UserCheck className="h-3 w-3 text-emerald-600 dark:text-emerald-400" /> Staff Reply
                              </>
                            )}
                          </span>
                          {msg.language && (
                            <span className="text-[9px] px-1 rounded bg-black/5 dark:bg-white/10">
                              {msg.language}
                            </span>
                          )}
                        </div>

                        <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>

                        {/* Rich Attachment Card inside Message */}
                        {msg.attachment && (
                          <div className="mt-2 p-2 rounded border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 text-[11px]">
                            <div className="flex items-center gap-1.5 font-semibold text-blue-800 dark:text-blue-300">
                              {msg.attachment.type === 'product' && <Smartphone className="h-3.5 w-3.5" />}
                              {msg.attachment.type === 'comparison' && <GitCompare className="h-3.5 w-3.5" />}
                              {(msg.attachment.type === 'repair' || msg.attachment.type === 'quotation') && (
                                <Wrench className="h-3.5 w-3.5" />
                              )}
                              {msg.attachment.type === 'image' && <ImageIcon className="h-3.5 w-3.5" />}
                              <span>{msg.attachment.title}</span>
                            </div>
                            {msg.attachment.subtitle && (
                              <p className="text-[10px] text-slate-500 mt-0.5">{msg.attachment.subtitle}</p>
                            )}
                            {msg.attachment.imageUrl && (
                              <img
                                src={msg.attachment.imageUrl}
                                alt={msg.attachment.title}
                                className="mt-1.5 h-24 w-24 rounded border border-slate-200 dark:border-slate-700 object-contain bg-slate-50"
                              />
                            )}
                            {msg.attachment.meta && (
                              <div className="mt-1.5 grid grid-cols-2 gap-1 pt-1.5 border-t border-slate-100 dark:border-slate-800">
                                {msg.attachment.meta.map((kv) => (
                                  <div key={kv.label}>
                                    <span className="text-[9px] text-slate-400 block">{kv.label}</span>
                                    <span className="font-semibold text-[10px]">{kv.value}</span>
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
                    <div className="px-3 py-2 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-xs flex items-center gap-1.5">
                      <Bot className="h-3.5 w-3.5 text-blue-600 animate-pulse" />
                      <span className="text-[11px] text-blue-700 dark:text-blue-300">
                        LEO AI Assistant is typing...
                      </span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* AI Draft Suggestion Banner */}
              {aiSuggestion && (
                <div className="px-3 py-2 bg-blue-50 dark:bg-blue-950/50 border-t border-blue-200 dark:border-blue-800 space-y-1.5 shrink-0">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-blue-800 dark:text-blue-300 flex items-center gap-1">
                      <Sparkles className="h-3.5 w-3.5" /> AI Suggested Reply (Editable)
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setComposerText(aiSuggestion);
                          setAiSuggestion(null);
                        }}
                        className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-blue-300 text-[10px] font-medium"
                      >
                        Edit in Composer
                      </button>
                      <button
                        onClick={() => {
                          sendMessage(activeConv.id, aiSuggestion, 'ai');
                          setAiSuggestion(null);
                          toast.success('AI suggestion sent');
                        }}
                        className="px-2 py-0.5 rounded bg-blue-700 text-white text-[10px] font-medium"
                      >
                        Send Now
                      </button>
                      <button onClick={() => setAiSuggestion(null)} className="text-slate-400">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-700 dark:text-slate-200 whitespace-pre-line max-h-24 overflow-y-auto">
                    {aiSuggestion}
                  </p>
                </div>
              )}

              {/* Quick Replies & Attachments Popovers */}
              <div className="relative p-2 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
                {showQuickReplies && (
                  <div className="absolute bottom-full left-2 mb-1 w-80 max-h-56 overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md shadow-xl z-20 divide-y divide-slate-100 dark:divide-slate-800">
                    <div className="px-2.5 py-1.5 text-[11px] font-semibold bg-slate-50 dark:bg-slate-800 flex justify-between">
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
                        className="w-full px-2.5 py-1.5 text-left hover:bg-blue-50 dark:hover:bg-blue-950/40"
                      >
                        <div className="flex items-center justify-between text-[11px] font-semibold">
                          <span>{qr.title}</span>
                          <span className="font-mono text-[10px] text-blue-600">{qr.shortcut}</span>
                        </div>
                        <p className="text-[10px] text-slate-500 truncate">{qr.content}</p>
                      </button>
                    ))}
                  </div>
                )}

                {showAttachMenu && (
                  <div className="absolute bottom-full left-12 mb-1 w-60 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md shadow-xl z-20 py-1">
                    <button
                      onClick={() => {
                        setShowAttachMenu(false);
                        setAttachProductModal(true);
                      }}
                      className="w-full px-3 py-1.5 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 text-left"
                    >
                      <Smartphone className="h-3.5 w-3.5 text-blue-600" /> Attach Mobile Product Card
                    </button>
                    <button
                      onClick={() => {
                        setShowAttachMenu(false);
                        setAttachCompareModal(true);
                      }}
                      className="w-full px-3 py-1.5 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 text-left"
                    >
                      <GitCompare className="h-3.5 w-3.5 text-violet-600" /> Attach Product Comparison
                    </button>
                    <button
                      onClick={() => {
                        setShowAttachMenu(false);
                        setAttachQuoteModal(true);
                      }}
                      className="w-full px-3 py-1.5 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 text-left"
                    >
                      <FileText className="h-3.5 w-3.5 text-amber-600" /> Attach Service Quotation
                    </button>
                    <button
                      onClick={sendDemoImageAttachment}
                      className="w-full px-3 py-1.5 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 text-left"
                    >
                      <ImageIcon className="h-3.5 w-3.5 text-emerald-600" /> Send Demo Product Image
                    </button>
                  </div>
                )}

                <div className="flex items-end gap-1.5">
                  <button
                    onClick={() => {
                      setShowQuickReplies((v) => !v);
                      setShowAttachMenu(false);
                    }}
                    className="p-2 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                    title="Quick Replies"
                  >
                    <Zap className="h-4 w-4 text-amber-600" />
                  </button>
                  <button
                    onClick={() => {
                      setShowAttachMenu((v) => !v);
                      setShowQuickReplies(false);
                    }}
                    className="p-2 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                    title="Attach Product / Comparison / Quotation"
                  >
                    <Paperclip className="h-4 w-4" />
                  </button>
                  <button
                    onClick={handleGenerateSuggestion}
                    className="px-2.5 py-2 rounded border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 text-blue-700 dark:text-blue-300 text-xs font-medium flex items-center gap-1 shrink-0"
                    title="Generate AI Reply Suggestion"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">AI Suggest</span>
                  </button>
                  <textarea
                    rows={1}
                    value={composerText}
                    onChange={(e) => setComposerText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendAdminMessage();
                      }
                    }}
                    placeholder="Type manual WhatsApp reply... (Enter to send)"
                    className="flex-1 px-2.5 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none focus:border-blue-500 resize-none"
                  />
                  <button
                    onClick={handleSendAdminMessage}
                    disabled={!composerText.trim()}
                    className="px-3 py-2 rounded bg-blue-700 hover:bg-blue-800 disabled:opacity-40 text-white text-xs font-medium flex items-center gap-1"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Send</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-xs text-slate-500">
              Select a conversation to view messages
            </div>
          )}
        </div>

        {/* RIGHT PANEL: Customer Information & CRM Context */}
        {showRightPanel && activeConv && (
          <div className="hidden lg:flex lg:col-span-3 flex-col rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 min-h-0 overflow-y-auto p-3 space-y-3 text-xs">
            <div className="pb-2.5 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 dark:text-white">{activeConv.customerName}</h3>
                {activeCustomer && <Badge tone="cyan">{activeCustomer.classification}</Badge>}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {activeConv.customerPhone} • {activeCustomer?.location ?? 'Coimbatore'}
              </p>
              <div className="flex flex-wrap gap-1 mt-2">
                {activeConv.tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-600 dark:text-slate-300"
                  >
                    <Tag className="h-2.5 w-2.5" /> {t}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase text-slate-400 mb-1">Conversation Summary</p>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 p-2 rounded bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800">
                {rightPanelSummary}
              </p>
            </div>

            {activeCustomer && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2 rounded border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Est. Budget</span>
                    <span className="font-bold tabular-nums text-blue-700 dark:text-blue-300">
                      {formatINR(activeCustomer.estimatedBudget)}
                    </span>
                  </div>
                  <div className="p-2 rounded border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Preferred Brands</span>
                    <span className="font-semibold truncate block">
                      {activeCustomer.interestedBrands.join(', ')}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-semibold uppercase text-slate-400 block mb-1">
                    Lead Stage
                  </label>
                  <select
                    value={activeCustomer.leadStage}
                    onChange={(e) => {
                      updateLeadStage(activeCustomer.id, e.target.value as LeadStage);
                      toast.success(`Lead stage updated to ${e.target.value}`);
                    }}
                    className="w-full px-2 py-1.5 rounded text-xs border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  >
                    {LEAD_STAGES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-semibold uppercase text-slate-400 block mb-1">
                    Follow-up Schedule
                  </label>
                  <input
                    type="date"
                    value={activeCustomer.followUpDate}
                    onChange={(e) => {
                      updateCustomer(activeCustomer.id, { followUpDate: e.target.value });
                      toast.success('Follow-up date updated');
                    }}
                    className="w-full px-2 py-1.5 rounded text-xs border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>

                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-400 mb-1">Previous Enquiries</p>
                  <ul className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                    {activeCustomer.previousEnquiries.map((eq, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <Cpu className="h-3 w-3 text-blue-500 mt-0.5 shrink-0" />
                        <span>{eq}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-[10px] font-semibold uppercase text-slate-400 mb-1">Service History</p>
                  {customerServices.length === 0 ? (
                    <p className="text-[11px] text-slate-400">No service tickets recorded.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {customerServices.map((srv) => (
                        <div
                          key={srv.id}
                          className="p-2 rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono font-bold text-blue-700 dark:text-blue-300">
                              {srv.id}
                            </span>
                            <Badge tone="amber">{srv.status}</Badge>
                          </div>
                          <p className="text-[11px] mt-0.5">
                            {srv.brand} {srv.model} — {srv.serviceCategory}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-[10px] font-semibold uppercase text-slate-400 block mb-1">
                    Internal Staff Notes
                  </label>
                  <textarea
                    rows={3}
                    value={activeCustomer.notes}
                    onChange={(e) => updateCustomer(activeCustomer.id, { notes: e.target.value })}
                    className="w-full p-2 rounded text-[11px] border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none focus:border-blue-500"
                  />
                </div>

                <div className="p-2 rounded bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800">
                  <p className="text-[10px] font-semibold text-blue-800 dark:text-blue-300 flex items-center gap-1">
                    <Sparkles className="h-3 w-3" /> AI Demo Next-Best-Action
                  </p>
                  <p className="text-[11px] text-slate-700 dark:text-slate-300 mt-1">
                    Offer free 9H tempered glass + {activeCustomer.interestedModels[0]} stock hold for today evening pickup.
                  </p>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Attach Product Modal */}
      <Modal
        open={attachProductModal}
        onClose={() => setAttachProductModal(false)}
        title="Attach Mobile Product Card"
        subtitle="Select a live product from the LEO Mobile Catalogue"
      >
        <div className="space-y-2.5">
          <input
            value={productPickQuery}
            onChange={(e) => setProductPickQuery(e.target.value)}
            placeholder="Filter by brand or model..."
            className="w-full px-2.5 py-1.5 rounded text-xs border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none"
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
                      {m.processor} • {m.availability} • Offer {formatINR(m.offerPrice)}
                    </p>
                  </div>
                  <button
                    onClick={() => sendProductAttachment(m.id)}
                    className="px-2.5 py-1 rounded bg-blue-700 text-white text-[11px] font-medium hover:bg-blue-800"
                  >
                    Attach & Send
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
        title="Attach Product Comparison Summary"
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
        title="Attach Service Quotation"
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
            <label className="block font-semibold mb-1">Estimated / Confirmed Amount (₹)</label>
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
