import React, { useState } from 'react';
import { Bot, CheckCircle2, Play, Plus, Save, Sparkles, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { AIConfig, LanguageOption } from '../../types';
import { Badge, PageToolbar } from '../../components/common/UIPrimitives';
import { AIResponseResult, generateAIReply } from '../../utils/aiEngine';

const CAPABILITIES = [
  'Explain mobile specifications',
  'Recommend suitable mobile models',
  'Compare multiple mobiles',
  'Recommend mobiles based on budget',
  'Explain processor performance',
  'Explain camera quality',
  'Explain battery performance',
  'Provide available prices',
  'Explain current offers',
  'Check product availability',
  'Recommend accessories',
  'Handle service enquiries',
  'Collect repair requirements',
  'Provide repair status information',
  'Schedule customer follow-ups',
  'Transfer complicated enquiries to staff',
];

export const AIAssistantPage: React.FC = () => {
  const {
    aiConfig,
    updateAIConfig,
    mobiles,
    accessories,
    serviceCategories,
    serviceRequests,
    knowledgeBase,
  } = useAppStore();

  const [draft, setDraft] = useState<AIConfig>(aiConfig);
  const [testInput, setTestInput] = useState('25k budget la best camera 5G phone ethu irukku anna?');
  const [testLangOverride, setTestLangOverride] = useState<LanguageOption>('Tanglish');
  const [testResult, setTestResult] = useState<AIResponseResult | null>(() =>
    generateAIReply('25k budget la best camera 5G phone ethu irukku anna?', {
      mobiles,
      accessories,
      serviceCategories,
      serviceRequests,
      knowledgeBase,
      aiConfig,
      customerLanguage: 'Tanglish',
    })
  );

  const [newFaqQ, setNewFaqQ] = useState('');
  const [newFaqA, setNewFaqA] = useState('');

  const handleSaveConfig = () => {
    updateAIConfig(draft);
    toast.success('AI Assistant configuration saved to LocalStorage');
  };

  const runLiveTest = (msg?: string) => {
    const prompt = (msg ?? testInput).trim();
    if (!prompt) return;
    if (msg) setTestInput(msg);
    const res = generateAIReply(prompt, {
      mobiles,
      accessories,
      serviceCategories,
      serviceRequests,
      knowledgeBase,
      aiConfig: draft,
      customerLanguage: testLangOverride,
    });
    setTestResult(res);
  };

  return (
    <div className="space-y-3">
      <PageToolbar
        title="AI Automation Control Center"
        subtitle="Configure rule-based WhatsApp AI behavior, Tamil/Tanglish/English support, and test live catalogue responses"
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const next = !draft.enabled;
                setDraft({ ...draft, enabled: next });
                updateAIConfig({ enabled: next });
                toast.success(`AI Automation ${next ? 'Enabled' : 'Disabled'}`);
              }}
              className={`px-3 py-1.5 rounded text-xs font-semibold border ${
                draft.enabled
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
              }`}
            >
              {draft.enabled ? 'AI Automation: ON' : 'AI Automation: OFF'}
            </button>
            <button
              onClick={handleSaveConfig}
              className="px-3 py-1.5 rounded bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium flex items-center gap-1"
            >
              <Save className="h-3.5 w-3.5" /> Save Settings
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3">
        {/* Left: AI Controls & Configuration */}
        <div className="xl:col-span-7 space-y-3">
          {/* Operation Mode & Schedule */}
          <div className="p-3 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
            <h2 className="text-xs font-semibold">Automation Mode & Language Support</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              {[
                { id: 'auto', label: 'Automatic Reply', desc: 'Instant AI WhatsApp reply' },
                { id: 'suggestion', label: 'Suggestion Only', desc: 'Drafts shown to staff' },
                { id: 'manual', label: 'Manual Approval', desc: 'Queue before sending' },
                { id: 'human_takeover', label: 'Human Takeover', desc: 'Staff handles all chats' },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setDraft({ ...draft, mode: m.id as AIConfig['mode'] })}
                  className={`p-2 rounded border text-left transition-colors ${
                    draft.mode === m.id
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/50 text-blue-900 dark:text-blue-200'
                      : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <p className="font-semibold text-[11px]">{m.label}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">{m.desc}</p>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-4 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.businessHoursAutomation}
                  onChange={(e) => setDraft({ ...draft, businessHoursAutomation: e.target.checked })}
                />
                <span>Business Hours Automation (9:30 AM – 9:30 PM)</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.afterHoursAutomation}
                  onChange={(e) => setDraft({ ...draft, afterHoursAutomation: e.target.checked })}
                />
                <span>After-Hours Automation</span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs">
              <span className="text-[11px] font-semibold text-slate-500">Supported Languages:</span>
              {(['tamil', 'english', 'tanglish'] as const).map((langKey) => (
                <label key={langKey} className="flex items-center gap-1.5 capitalize cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.languages[langKey]}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        languages: { ...draft.languages, [langKey]: e.target.checked },
                      })
                    }
                  />
                  <span>{langKey}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Prompt & Behavior Configuration */}
          <div className="p-3 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 text-xs">
            <h2 className="text-xs font-semibold">AI Response Configuration</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold mb-1">Response Tone</label>
                <select
                  value={draft.tone}
                  onChange={(e) => setDraft({ ...draft, tone: e.target.value as AIConfig['tone'] })}
                  className="w-full p-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  <option>Friendly</option>
                  <option>Professional</option>
                  <option>Consultative</option>
                  <option>Concise</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Default Language</label>
                <select
                  value={draft.preferredLanguage}
                  onChange={(e) => setDraft({ ...draft, preferredLanguage: e.target.value as LanguageOption })}
                  className="w-full p-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  <option value="Tanglish">Tanglish</option>
                  <option value="English">English</option>
                  <option value="Tamil">Tamil</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Response Length</label>
                <select
                  value={draft.responseLength}
                  onChange={(e) =>
                    setDraft({ ...draft, responseLength: e.target.value as AIConfig['responseLength'] })
                  }
                  className="w-full p-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  <option>Short</option>
                  <option>Balanced</option>
                  <option>Detailed</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold mb-1">Business Introduction</label>
              <input
                value={draft.businessIntro}
                onChange={(e) => setDraft({ ...draft, businessIntro: e.target.value })}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold mb-1">Default Greeting Message</label>
              <textarea
                rows={2}
                value={draft.greetingMessage}
                onChange={(e) => setDraft({ ...draft, greetingMessage: e.target.value })}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold mb-1">Product Recommendation Rules</label>
                <textarea
                  rows={2}
                  value={draft.productRecommendationRules}
                  onChange={(e) => setDraft({ ...draft, productRecommendationRules: e.target.value })}
                  className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Service Enquiry Rules</label>
                <textarea
                  rows={2}
                  value={draft.serviceEnquiryRules}
                  onChange={(e) => setDraft({ ...draft, serviceEnquiryRules: e.target.value })}
                  className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold mb-1">Fallback Message</label>
              <input
                value={draft.fallbackMessage}
                onChange={(e) => setDraft({ ...draft, fallbackMessage: e.target.value })}
                className="w-full p-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>

            {/* FAQs */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <p className="text-[11px] font-semibold">Configured Quick FAQs ({draft.faqs.length})</p>
              <div className="space-y-1.5">
                {draft.faqs.map((faq) => (
                  <div
                    key={faq.id}
                    className="p-2 rounded bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-2"
                  >
                    <div>
                      <p className="font-semibold text-[11px]">{faq.question}</p>
                      <p className="text-[11px] text-slate-500">{faq.answer}</p>
                    </div>
                    <button
                      onClick={() =>
                        setDraft({ ...draft, faqs: draft.faqs.filter((f) => f.id !== faq.id) })
                      }
                      className="text-rose-500 p-1 hover:bg-rose-50 rounded"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-1.5">
                <input
                  value={newFaqQ}
                  onChange={(e) => setNewFaqQ(e.target.value)}
                  placeholder="New FAQ question..."
                  className="sm:col-span-5 p-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
                <input
                  value={newFaqA}
                  onChange={(e) => setNewFaqA(e.target.value)}
                  placeholder="Answer..."
                  className="sm:col-span-5 p-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newFaqQ.trim() || !newFaqA.trim()) return;
                    setDraft({
                      ...draft,
                      faqs: [
                        ...draft.faqs,
                        { id: `FAQ-${Date.now()}`, question: newFaqQ.trim(), answer: newFaqA.trim() },
                      ],
                    });
                    setNewFaqQ('');
                    setNewFaqA('');
                  }}
                  className="sm:col-span-2 px-2 py-1.5 rounded bg-slate-800 dark:bg-slate-700 text-white font-medium flex items-center justify-center gap-1"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
            </div>
          </div>

          {/* Capabilities Checklist */}
          <div className="p-3 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <h2 className="text-xs font-semibold mb-2">Active AI Capabilities (Rule-Based Engine)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
              {CAPABILITIES.map((cap) => (
                <div key={cap} className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span>{cap}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Live AI Testing Environment */}
        <div className="xl:col-span-5 space-y-3">
          <div className="p-3 rounded border border-blue-200 dark:border-blue-900 bg-white dark:bg-slate-900 space-y-3 sticky top-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bot className="h-4 w-4 text-blue-700 dark:text-blue-400" />
                <div>
                  <h2 className="text-xs font-semibold">Live AI Testing Environment</h2>
                  <p className="text-[11px] text-slate-500">
                    Queries live mobile prices ({mobiles.length} models), accessories ({accessories.length}) & KB ({knowledgeBase.length})
                  </p>
                </div>
              </div>
              <Badge tone="blue">Rule-Based Sim</Badge>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <label className="font-semibold text-[11px]">Fallback / Preferred Test Language:</label>
                <select
                  value={testLangOverride}
                  onChange={(e) => setTestLangOverride(e.target.value as LanguageOption)}
                  className="px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px]"
                >
                  <option value="Tanglish">Tanglish</option>
                  <option value="English">English</option>
                  <option value="Tamil">Tamil</option>
                </select>
              </div>

              <textarea
                rows={3}
                value={testInput}
                onChange={(e) => setTestInput(e.target.value)}
                placeholder="Enter a sample customer WhatsApp message..."
                className="w-full p-2.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none focus:border-blue-600"
              />

              <button
                onClick={() => runLiveTest()}
                className="w-full py-2 rounded bg-blue-700 hover:bg-blue-800 text-white font-semibold flex items-center justify-center gap-1.5"
              >
                <Play className="h-3.5 w-3.5" /> Simulate AI Response
              </button>
            </div>

            <div className="space-y-1.5">
              <p className="text-[10px] font-semibold uppercase text-slate-400">Sample Customer Prompts</p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  '25k budget la best camera 5G phone ethu irukku anna?',
                  'iPhone 15 offer price enna? Stock irukka?',
                  'Compare OnePlus Nord CE 4 vs Moto Edge 50 Fusion',
                  'My iPhone 14 display cracked, repair cost?',
                  'SRV-3001 repair status check',
                  'வணக்கம், Samsung Galaxy A55 விலை என்ன?',
                  'Shop address and working hours?',
                  'Best gaming phone under 35k?',
                  'Talk to shop owner please',
                ].map((sample) => (
                  <button
                    key={sample}
                    onClick={() => runLiveTest(sample)}
                    className="px-2 py-1 rounded text-[10px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-blue-400 text-left"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>

            {testResult && (
              <div className="p-3 rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge tone="blue">
                    <Sparkles className="h-3 w-3" /> {testResult.intent}
                  </Badge>
                  <Badge tone="cyan">Lang: {testResult.detectedLanguage}</Badge>
                  <Badge tone={testResult.shouldHandover ? 'amber' : 'green'}>
                    Rule: {testResult.triggeredRuleName}
                  </Badge>
                </div>

                <div className="p-2.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs whitespace-pre-line leading-relaxed">
                  {testResult.replyText}
                </div>

                {testResult.attachment && (
                  <div className="p-2 rounded bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 text-[11px]">
                    <p className="font-semibold text-blue-800 dark:text-blue-300">
                      Attached Card: {testResult.attachment.title}
                    </p>
                    {testResult.attachment.subtitle && (
                      <p className="text-slate-500 text-[10px]">{testResult.attachment.subtitle}</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
