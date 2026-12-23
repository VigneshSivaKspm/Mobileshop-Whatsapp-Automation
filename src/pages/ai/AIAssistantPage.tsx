import React, { useState } from 'react';
import { Bot, Play, Plus, Save, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { AIConfig, LanguageOption } from '../../types';
import { Badge, PageToolbar } from '../../components/common/UIPrimitives';
import { AIResponseResult, generateAIReply } from '../../utils/aiEngine';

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

  const [tab, setTab] = useState<'general' | 'rules' | 'test'>('general');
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
    toast.success('AI settings saved');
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
    <div className="space-y-4">
      <PageToolbar
        title="AI Assistant Settings"
        subtitle="Manage automated WhatsApp reply behavior, supported languages, and test responses"
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const next = !draft.enabled;
                setDraft({ ...draft, enabled: next });
                updateAIConfig({ enabled: next });
                toast.success(`AI Automation ${next ? 'Enabled' : 'Paused'}`);
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold border ${
                draft.enabled
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
              }`}
            >
              {draft.enabled ? 'AI: Enabled' : 'AI: Paused'}
            </button>
            <button
              onClick={handleSaveConfig}
              className="px-3 py-1.5 rounded-md bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium flex items-center gap-1.5"
            >
              <Save className="h-3.5 w-3.5" /> Save Changes
            </button>
          </div>
        }
      />

      {/* Clean Tabs */}
      <div className="inline-flex w-full sm:w-auto overflow-x-auto no-scrollbar rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1 text-xs">
        {[
          { id: 'general', label: 'General & Languages' },
          { id: 'rules', label: 'Rules & FAQs' },
          { id: 'test', label: 'Test AI Replies' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-3.5 py-1.5 rounded font-medium whitespace-nowrap ${
              tab === t.id
                ? 'bg-blue-700 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'general' && (
        <div className="max-w-4xl space-y-4">
          <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
            <div>
              <h2 className="text-sm font-semibold mb-2">Reply Mode</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                {[
                  { id: 'auto', label: 'Automatic Reply', desc: 'Replies immediately' },
                  { id: 'suggestion', label: 'Suggestion Only', desc: 'Drafts shown to staff' },
                  { id: 'manual', label: 'Manual Approval', desc: 'Wait for confirmation' },
                  { id: 'human_takeover', label: 'Staff Only', desc: 'Pause AI replies' },
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setDraft({ ...draft, mode: m.id as AIConfig['mode'] })}
                    className={`p-3 rounded-md border text-left transition-colors ${
                      draft.mode === m.id
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200'
                        : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <p className="font-semibold">{m.label}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{m.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-3 border-t border-slate-100 dark:border-slate-800">
              <div>
                <label className="block font-medium mb-1">Response Tone</label>
                <select
                  value={draft.tone}
                  onChange={(e) => setDraft({ ...draft, tone: e.target.value as AIConfig['tone'] })}
                  className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  <option>Friendly</option>
                  <option>Professional</option>
                  <option>Consultative</option>
                  <option>Concise</option>
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Default Language</label>
                <select
                  value={draft.preferredLanguage}
                  onChange={(e) => setDraft({ ...draft, preferredLanguage: e.target.value as LanguageOption })}
                  className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  <option value="Tanglish">Tanglish</option>
                  <option value="English">English</option>
                  <option value="Tamil">Tamil</option>
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Reply Length</label>
                <select
                  value={draft.responseLength}
                  onChange={(e) =>
                    setDraft({ ...draft, responseLength: e.target.value as AIConfig['responseLength'] })
                  }
                  className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                >
                  <option>Short</option>
                  <option>Balanced</option>
                  <option>Detailed</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-5 pt-2 text-xs">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.businessHoursAutomation}
                  onChange={(e) => setDraft({ ...draft, businessHoursAutomation: e.target.checked })}
                />
                <span>Business Hours (9:30 AM – 9:30 PM)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.afterHoursAutomation}
                  onChange={(e) => setDraft({ ...draft, afterHoursAutomation: e.target.checked })}
                />
                <span>After-Hours Auto Reply</span>
              </label>
              {(['tamil', 'english', 'tanglish'] as const).map((langKey) => (
                <label key={langKey} className="flex items-center gap-2 capitalize cursor-pointer">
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

          <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 text-xs">
            <h2 className="text-sm font-semibold">Greeting & Fallback Messages</h2>
            <div>
              <label className="block font-medium mb-1">Welcome Greeting</label>
              <textarea
                rows={2}
                value={draft.greetingMessage}
                onChange={(e) => setDraft({ ...draft, greetingMessage: e.target.value })}
                className="w-full p-2.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Fallback Message (When answer isn't found)</label>
              <input
                value={draft.fallbackMessage}
                onChange={(e) => setDraft({ ...draft, fallbackMessage: e.target.value })}
                className="w-full p-2.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
          </div>
        </div>
      )}

      {tab === 'rules' && (
        <div className="max-w-4xl space-y-4 text-xs">
          <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
            <h2 className="text-sm font-semibold">Recommendation & Service Instructions</h2>
            <div>
              <label className="block font-medium mb-1">Business Introduction</label>
              <input
                value={draft.businessIntro}
                onChange={(e) => setDraft({ ...draft, businessIntro: e.target.value })}
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium mb-1">Product Recommendation Rules</label>
                <textarea
                  rows={3}
                  value={draft.productRecommendationRules}
                  onChange={(e) => setDraft({ ...draft, productRecommendationRules: e.target.value })}
                  className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Service Enquiry Rules</label>
                <textarea
                  rows={3}
                  value={draft.serviceEnquiryRules}
                  onChange={(e) => setDraft({ ...draft, serviceEnquiryRules: e.target.value })}
                  className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
            </div>
          </div>

          <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
            <h2 className="text-sm font-semibold">Quick FAQs ({draft.faqs.length})</h2>
            <div className="space-y-2">
              {draft.faqs.map((faq) => (
                <div
                  key={faq.id}
                  className="p-2.5 rounded-md bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-2"
                >
                  <div>
                    <p className="font-semibold">{faq.question}</p>
                    <p className="text-slate-500 mt-0.5">{faq.answer}</p>
                  </div>
                  <button
                    onClick={() => setDraft({ ...draft, faqs: draft.faqs.filter((f) => f.id !== faq.id) })}
                    className="text-rose-500 p-1 hover:bg-rose-50 rounded"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input
                value={newFaqQ}
                onChange={(e) => setNewFaqQ(e.target.value)}
                placeholder="Question..."
                className="sm:col-span-5 p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
              />
              <input
                value={newFaqA}
                onChange={(e) => setNewFaqA(e.target.value)}
                placeholder="Answer..."
                className="sm:col-span-5 p-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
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
                className="sm:col-span-2 px-3 py-2 rounded-md bg-slate-800 dark:bg-slate-700 text-white font-medium flex items-center justify-center gap-1"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'test' && (
        <div className="max-w-3xl p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4 text-blue-700" />
              <h2 className="text-sm font-semibold">Test AI Response</h2>
            </div>
            <select
              value={testLangOverride}
              onChange={(e) => setTestLangOverride(e.target.value as LanguageOption)}
              className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              <option value="Tanglish">Default: Tanglish</option>
              <option value="English">Default: English</option>
              <option value="Tamil">Default: Tamil</option>
            </select>
          </div>

          <div className="flex gap-2">
            <input
              value={testInput}
              onChange={(e) => setTestInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && runLiveTest()}
              placeholder="Enter a sample customer message..."
              className="flex-1 p-2.5 rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 outline-none focus:border-blue-600"
            />
            <button
              onClick={() => runLiveTest()}
              className="px-4 py-2 rounded-md bg-blue-700 hover:bg-blue-800 text-white font-medium flex items-center gap-1.5"
            >
              <Play className="h-3.5 w-3.5" /> Test
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              '25k budget la best camera 5G phone ethu irukku?',
              'iPhone 15 offer price enna?',
              'Compare Nord CE 4 vs Moto Edge 50 Fusion',
              'My iPhone 14 display cracked, repair cost?',
              'SRV-3001 status?',
              'வணக்கம், Samsung Galaxy A55 விலை என்ன?',
            ].map((sample) => (
              <button
                key={sample}
                onClick={() => runLiveTest(sample)}
                className="px-2.5 py-1 rounded-md text-[11px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-blue-400"
              >
                {sample}
              </button>
            ))}
          </div>

          {testResult && (
            <div className="p-3.5 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 space-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge tone="blue">{testResult.intent}</Badge>
                <Badge tone="cyan">{testResult.detectedLanguage}</Badge>
                <Badge tone="green">Rule: {testResult.triggeredRuleName}</Badge>
              </div>
              <div className="p-3 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[13px] whitespace-pre-line leading-relaxed">
                {testResult.replyText}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
