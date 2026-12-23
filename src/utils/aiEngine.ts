import {
  AccessoryProduct,
  AIConfig,
  KnowledgeEntry,
  LanguageOption,
  MessageAttachment,
  MobileProduct,
  ServiceCategory,
  ServiceRequest,
} from '../types';
import { formatINR } from './formatters';

export interface AIContext {
  mobiles: MobileProduct[];
  accessories: AccessoryProduct[];
  serviceCategories: ServiceCategory[];
  serviceRequests: ServiceRequest[];
  knowledgeBase: KnowledgeEntry[];
  aiConfig: AIConfig;
  customerLanguage?: LanguageOption;
}

export interface AIResponseResult {
  replyText: string;
  detectedLanguage: LanguageOption;
  intent: string;
  triggeredRuleName: string;
  shouldHandover: boolean;
  shouldFlagFollowUp: boolean;
  attachment?: MessageAttachment;
  matchedProductIds?: string[];
}

export function detectMessageLanguage(text: string, fallback: LanguageOption): LanguageOption {
  if (/[\u0B80-\u0BFF]/.test(text)) return 'Tamil';
  const lower = text.toLowerCase();
  const tanglishHints = [
    'anna', 'bro', 'evlo', 'irukka', 'irukku', 'venum', 'sollunga', 'kulla',
    'vanakkam', 'pannunga', 'aagum', 'illa', 'ethu', 'podunga', 'pa', 'la ',
    'enna', 'varum', 'eppo', 'unga', 'namma', 'rendu',
  ];
  if (tanglishHints.some((w) => lower.includes(w))) return 'Tanglish';
  return fallback === 'Tamil' || fallback === 'Tanglish' || fallback === 'English' ? fallback : 'English';
}

function extractBudget(text: string): number | null {
  const lower = text.toLowerCase().replace(/,/g, '');
  const kMatch = lower.match(/(\d+(?:\.\d+)?)\s*k\b/);
  if (kMatch) {
    const val = parseFloat(kMatch[1]) * 1000;
    if (val >= 5000 && val <= 250000) return val;
  }
  const numMatch = lower.match(/\b(\d{4,6})\b/);
  if (numMatch) {
    const val = parseInt(numMatch[1], 10);
    if (val >= 5000 && val <= 250000) return val;
  }
  return null;
}

function findMatchingMobiles(text: string, mobiles: MobileProduct[]): MobileProduct[] {
  const lower = text.toLowerCase().replace(/[^a-z0-9\s+]/g, ' ');
  const tokens = lower.split(/\s+/).filter((t) => t.length >= 2);

  const scored = mobiles
    .map((m) => {
      const modelLower = m.model.toLowerCase();
      const brandLower = m.brand.toLowerCase();
      let score = 0;
      if (lower.includes(modelLower)) score += 100;
      const modelWords = modelLower.split(/\s+/).filter((w) => w.length >= 2);
      for (const mw of modelWords) {
        if (tokens.includes(mw)) score += 18;
      }
      if (tokens.includes(brandLower) || lower.includes(brandLower)) score += 8;
      // Exact numeric model identifier bonus (15, 16, 24, 55, 50, 14, 13, 2a, etc.)
      for (const mw of modelWords) {
        if (/\d/.test(mw) && lower.includes(mw)) score += 22;
      }
      return { mobile: m, score };
    })
    .filter((x) => x.score >= 22)
    .sort((a, b) => b.score - a.score);

  return scored.map((s) => s.mobile);
}

export function formatComparisonText(m1: MobileProduct, m2: MobileProduct, lang: LanguageOption): string {
  const header =
    lang === 'Tamil'
      ? `📊 ${m1.model} vs ${m2.model} ஒப்பீடு:`
      : lang === 'Tanglish'
        ? `📊 ${m1.model} vs ${m2.model} quick comparison sir:`
        : `📊 Side-by-Side Comparison: ${m1.model} vs ${m2.model}`;

  return [
    header,
    `• Offer Price: ${formatINR(m1.offerPrice)} (${m1.availability}) vs ${formatINR(m2.offerPrice)} (${m2.availability})`,
    `• Processor: ${m1.processor} vs ${m2.processor}`,
    `• Display: ${m1.displaySize} ${m1.displayTech} (${m1.refreshRate}) vs ${m2.displaySize} ${m2.displayTech} (${m2.refreshRate})`,
    `• Camera: ${m1.rearCamera} vs ${m2.rearCamera}`,
    `• Battery & Charge: ${m1.battery} (${m1.chargingSpeed}) vs ${m2.battery} (${m2.chargingSpeed})`,
    `• 5G: ${m1.supports5G ? 'Yes' : '4G'} vs ${m2.supports5G ? 'Yes' : '4G'}`,
    `(Demo Specification & Pricing)`,
  ].join('\n');
}

export function generateAIReply(userMessage: string, ctx: AIContext): AIResponseResult {
  const text = userMessage.trim();
  const lower = text.toLowerCase();
  const lang = detectMessageLanguage(text, ctx.customerLanguage ?? ctx.aiConfig.preferredLanguage);

  // 1. Human handover check
  const handoverKeywords = ['human', 'agent', 'owner', 'staff', 'manager', 'call me', 'talk to', 'pesanum', 'direct'];
  if (handoverKeywords.some((k) => lower.includes(k))) {
    const reply =
      lang === 'Tamil'
        ? 'நிச்சயமாக! எங்கள் LEO Mobile Shop நிர்வாகிக்கு உங்கள் உரையாடலை மாற்றியுள்ளேன். சிறிது நேரத்தில் நேரடியாக தொடர்பு கொள்வார்கள்.'
        : lang === 'Tanglish'
          ? 'Sure sir! AI automation ah pause panni, namma LEO Mobile Shop staff ku chat ah transfer pannitten. Soon ungaluku call/reply pannuvanga.'
          : 'Certainly! I have paused automated replies and transferred this conversation to our LEO Mobile Shop specialist. Someone from our team will assist you shortly.';
    return {
      replyText: reply,
      detectedLanguage: lang,
      intent: 'Human Handover Request',
      triggeredRuleName: 'Human Agent Handover',
      shouldHandover: true,
      shouldFlagFollowUp: false,
    };
  }

  // 2. Follow-up intent
  const followKeywords = ['saturday', 'sunday', 'next week', 'salary', 'later', 'call back', 'think'];
  const isFollowUp = followKeywords.some((k) => lower.includes(k));

  // 3. Repair Ticket Status lookup (SRV-XXXX)
  const ticketMatch = text.match(/SRV-\d{3,5}/i);
  if (ticketMatch) {
    const ticketId = ticketMatch[0].toUpperCase();
    const ticket = ctx.serviceRequests.find((s) => s.id.toUpperCase() === ticketId);
    if (ticket) {
      const costText = ticket.finalCost
        ? `Final Cost: ${formatINR(ticket.finalCost)}`
        : `Est. Cost: ${formatINR(ticket.estimatedCost)} (pending confirmation)`;
      const reply =
        lang === 'Tamil'
          ? `🔧 சர்வீஸ் நிலை (${ticket.id} — ${ticket.brand} ${ticket.model}):\n• தற்போதைய நிலை: ${ticket.status}\n• டெக்னீஷியன்: ${ticket.assignedTechnician}\n• ${costText}\n• எதிர்பார்க்கப்படும் தேதி: ${ticket.estimatedCompletionDate}`
          : lang === 'Tanglish'
            ? `🔧 Live Status for ${ticket.id} (${ticket.brand} ${ticket.model}):\n• Current Stage: ${ticket.status}\n• Technician: ${ticket.assignedTechnician}\n• ${costText}\n• Expected Ready: ${ticket.estimatedCompletionDate}`
            : `🔧 Live Service Status for ${ticket.id} (${ticket.brand} ${ticket.model}):\n• Stage: ${ticket.status}\n• Technician: ${ticket.assignedTechnician}\n• ${costText}\n• Est. Completion: ${ticket.estimatedCompletionDate}`;

      return {
        replyText: reply,
        detectedLanguage: lang,
        intent: 'Repair Status Lookup',
        triggeredRuleName: 'Live Repair Status Notifier',
        shouldHandover: false,
        shouldFlagFollowUp: false,
        attachment: {
          type: 'repair',
          title: `Service Ticket ${ticket.id}`,
          subtitle: `${ticket.brand} ${ticket.model} • ${ticket.serviceCategory}`,
          serviceId: ticket.id,
          meta: [
            { label: 'Status', value: ticket.status },
            { label: 'Cost', value: formatINR(ticket.finalCost ?? ticket.estimatedCost) },
          ],
        },
      };
    }
  }

  // 4. Product Comparison
  if (lower.includes('compare') || lower.includes(' vs ') || lower.includes('difference') || lower.includes('ethu best')) {
    const matches = findMatchingMobiles(text, ctx.mobiles);
    if (matches.length >= 2) {
      const [m1, m2] = matches;
      return {
        replyText: formatComparisonText(m1, m2, lang),
        detectedLanguage: lang,
        intent: 'Product Comparison',
        triggeredRuleName: 'Side-by-Side Comparison Builder',
        shouldHandover: false,
        shouldFlagFollowUp: false,
        matchedProductIds: [m1.id, m2.id],
        attachment: {
          type: 'comparison',
          title: `${m1.model} vs ${m2.model}`,
          subtitle: 'Live Catalogue Comparison (Demo)',
          comparisonIds: [m1.id, m2.id],
          meta: [
            { label: 'Offer Price', value: `${formatINR(m1.offerPrice)} vs ${formatINR(m2.offerPrice)}` },
            { label: 'Processor', value: `${m1.processor.split(' ')[0]} vs ${m2.processor.split(' ')[0]}` },
          ],
        },
      };
    }
  }

  // 5. Service & Repair enquiry
  const serviceKeywords = [
    'broken', 'crack', 'display', 'screen', 'battery', 'drain', 'swell',
    'charging', 'port', 'speaker', 'mic', 'water', 'wet', 'bootloop', 'repair', 'service', 'glass',
  ];
  // Avoid matching "tempered glass" as repair
  const isTemperedQuery = lower.includes('tempered') || lower.includes('screen guard');
  if (!isTemperedQuery && serviceKeywords.some((k) => lower.includes(k))) {
    const matchedCat =
      ctx.serviceCategories.find((c) => {
        const cn = c.name.toLowerCase();
        if ((lower.includes('display') || lower.includes('screen') || lower.includes('green line')) && cn.includes('display')) return true;
        if (lower.includes('touch') && cn.includes('touch')) return true;
        if (lower.includes('battery') && cn.includes('battery')) return true;
        if ((lower.includes('charging') || lower.includes('port')) && cn.includes('charging')) return true;
        if (lower.includes('water') && cn.includes('water')) return true;
        if (lower.includes('speaker') && cn.includes('speaker')) return true;
        if (lower.includes('mic') && cn.includes('microphone')) return true;
        if (lower.includes('camera') && cn.includes('camera')) return true;
        if ((lower.includes('bootloop') || lower.includes('software')) && cn.includes('software')) return true;
        return false;
      }) ?? ctx.serviceCategories[0];

    const matchedMobile = findMatchingMobiles(text, ctx.mobiles)[0];
    const deviceLabel = matchedMobile ? `${matchedMobile.brand} ${matchedMobile.model}` : 'your smartphone';

    const reply =
      lang === 'Tamil'
        ? `🔧 ${deviceLabel} — ${matchedCat.name} விவரம்:\n• மதிப்பீட்டு கட்டணம்: ${formatINR(matchedCat.estimatedMinCost)} – ${formatINR(matchedCat.estimatedMaxCost)} (Demo Estimate)\n• நேரம்: ${matchedCat.estimatedDuration}\n• சர்வீஸ் வாரண்டி: ${matchedCat.warrantyDays} நாட்கள்\nகுறிப்பு: இறுதி கட்டணம் டெக்னீஷியன் பரிசோதனைக்குப் பிறகு உறுதி செய்யப்படும். சர்வீஸ் புக் செய்யலாமா?`
        : lang === 'Tanglish'
          ? `🔧 ${deviceLabel} — ${matchedCat.name}:\n• Estimated Cost: ${formatINR(matchedCat.estimatedMinCost)} – ${formatINR(matchedCat.estimatedMaxCost)} (Demo Estimate)\n• Turnaround: ${matchedCat.estimatedDuration}\n• Service Warranty: ${matchedCat.warrantyDays} Days\nFinal repair cost technician inspect pannathukku apparam confirm pannuvom sir. Booking podalama?`
          : `🔧 ${matchedCat.name} for ${deviceLabel}:\n• Estimated Range: ${formatINR(matchedCat.estimatedMinCost)} – ${formatINR(matchedCat.estimatedMaxCost)} (Demo Estimate)\n• Est. Turnaround: ${matchedCat.estimatedDuration}\n• Service Warranty: ${matchedCat.warrantyDays} days\nNote: Final cost is confirmed by our technician after bench inspection. Would you like to book a service slot?`;

    return {
      replyText: reply,
      detectedLanguage: lang,
      intent: 'Service & Repair Enquiry',
      triggeredRuleName: 'Repair Intake Collector',
      shouldHandover: false,
      shouldFlagFollowUp: false,
    };
  }

  // 6. Specific Mobile Model lookup
  const matchedMobiles = findMatchingMobiles(text, ctx.mobiles);
  const budget = extractBudget(text);

  if (matchedMobiles.length > 0 && !budget) {
    const m = matchedMobiles[0];
    const compatAcc = ctx.accessories
      .filter((a) => a.availability !== 'Out of Stock' && a.compatibleModels.some((cm) => m.model.includes(cm) || cm.includes(m.brand) || cm.includes('All')))
      .slice(0, 2);

    const accLine =
      compatAcc.length > 0
        ? `\nCompatible Add-ons: ${compatAcc.map((a) => `${a.name} (${formatINR(a.offerPrice)})`).join(' | ')}`
        : '';

    const reply =
      lang === 'Tamil'
        ? `📱 ${m.brand} ${m.model} (${m.availability}):\n• MRP: ${formatINR(m.sellingPrice)} | சலுகை விலை: ${formatINR(m.offerPrice)} (Demo)\n• RAM/Storage: ${m.ramVariants.join('/')} • ${m.storageVariants.join('/')}\n• Processor: ${m.processor}\n• Display: ${m.displaySize} ${m.displayTech} (${m.refreshRate})\n• Camera: ${m.rearCamera} | Battery: ${m.battery} (${m.chargingSpeed})${accLine}`
        : lang === 'Tanglish'
          ? `📱 ${m.brand} ${m.model} — ${m.availability}!\n• MRP: ${formatINR(m.sellingPrice)} | LEO Offer: ${formatINR(m.offerPrice)} (Demo)\n• Variants: ${m.ramVariants.join('/')} RAM • ${m.storageVariants.join('/')}\n• Specs: ${m.processor} | ${m.displaySize} ${m.refreshRate} | ${m.rearCamera}\n• Battery: ${m.battery} with ${m.chargingSpeed}${accLine}\nColor hold pannalama sir?`
          : `📱 ${m.brand} ${m.model} — Status: ${m.availability}\n• MRP: ${formatINR(m.sellingPrice)} | LEO Offer Price: ${formatINR(m.offerPrice)} (Demo)\n• Variants: ${m.ramVariants.join(', ')} RAM | ${m.storageVariants.join(', ')}\n• Processor: ${m.processor}\n• Display: ${m.displaySize} ${m.displayTech} (${m.refreshRate})\n• Camera: ${m.rearCamera} | Front: ${m.frontCamera}\n• Battery: ${m.battery} (${m.chargingSpeed})${accLine}`;

    return {
      replyText: reply,
      detectedLanguage: lang,
      intent: 'Mobile Specification & Price Enquiry',
      triggeredRuleName: 'Live Catalogue Price Lookup',
      shouldHandover: false,
      shouldFlagFollowUp: isFollowUp,
      matchedProductIds: [m.id],
      attachment: {
        type: 'product',
        title: `${m.brand} ${m.model} — ${formatINR(m.offerPrice)}`,
        subtitle: `${m.processor} • ${m.battery} • ${m.availability}`,
        productId: m.id,
      },
    };
  }

  // 7. Budget / Recommendation Query
  if (
    budget ||
    lower.includes('recommend') ||
    lower.includes('suggest') ||
    lower.includes('best phone') ||
    lower.includes('gaming') ||
    lower.includes('camera') ||
    lower.includes('battery') ||
    lower.includes('5g')
  ) {
    const targetBudget = budget ?? 30000;
    const wantGaming = lower.includes('gaming') || lower.includes('bgmi') || lower.includes('fps');
    const wantCamera = lower.includes('camera') || lower.includes('photo') || lower.includes('portrait');
    const wantBattery = lower.includes('battery') || lower.includes('mah');
    const want5G = lower.includes('5g');
    const brandsInCatalog = Array.from(new Set(ctx.mobiles.map((m) => m.brand.toLowerCase())));
    const requestedBrand = brandsInCatalog.find((b) => lower.includes(b));

    let pool = ctx.mobiles.filter(
      (m) =>
        m.availability !== 'Out of Stock' &&
        m.offerPrice <= targetBudget + 2000 &&
        (!want5G || m.supports5G) &&
        (!requestedBrand || m.brand.toLowerCase() === requestedBrand)
    );

    if (pool.length === 0) {
      pool = ctx.mobiles.filter((m) => m.availability !== 'Out of Stock' && m.offerPrice <= targetBudget + 5000);
    }

    pool = [...pool].sort((a, b) => {
      let scoreA = a.enquiryCount;
      let scoreB = b.enquiryCount;
      if (wantGaming) {
        if (a.category === 'Gaming 5G') scoreA += 80;
        if (b.category === 'Gaming 5G') scoreB += 80;
      }
      if (wantCamera) {
        if (a.category === 'Camera Phone') scoreA += 80;
        if (b.category === 'Camera Phone') scoreB += 80;
      }
      if (wantBattery) {
        scoreA += parseInt(a.battery, 10) / 100;
        scoreB += parseInt(b.battery, 10) / 100;
      }
      return scoreB - scoreA;
    });

    const picks = pool.slice(0, 3);
    if (picks.length > 0) {
      const list = picks
        .map(
          (p, i) =>
            `${i + 1}. ${p.brand} ${p.model} — ${formatINR(p.offerPrice)} (${p.availability})\n   ${p.processor} • ${p.rearCamera.split('+')[0].trim()} • ${p.battery}`
        )
        .join('\n');

      const intro =
        lang === 'Tamil'
          ? `✨ ${formatINR(targetBudget)} பட்ஜெட்டில் கையிருப்பில் உள்ள சிறந்த போன்கள் (Demo):`
          : lang === 'Tanglish'
            ? `✨ ${formatINR(targetBudget)} budget ku namma LEO Mobile Shop la ready stock top picks sir:`
            : `✨ Top available smartphones around ${formatINR(targetBudget)} at LEO Mobile Shop (Demo):`;

      return {
        replyText: `${intro}\n\n${list}\n\n${lang === 'Tanglish' ? 'Ethavathu 2 models compare panni kattava?' : 'Would you like a side-by-side comparison of any two models?'}`,
        detectedLanguage: lang,
        intent: 'Budget Mobile Recommendation',
        triggeredRuleName: 'Budget Smart Recommendation',
        shouldHandover: false,
        shouldFlagFollowUp: isFollowUp,
        matchedProductIds: picks.map((p) => p.id),
        attachment: {
          type: 'product',
          title: `Top Pick: ${picks[0].brand} ${picks[0].model}`,
          subtitle: `${formatINR(picks[0].offerPrice)} • ${picks[0].highlights[0] ?? picks[0].processor}`,
          productId: picks[0].id,
        },
      };
    }
  }

  // 8. Accessories query
  const accKeywords = ['charger', 'cable', 'earphone', 'buds', 'airpods', 'headphone', 'power bank', 'powerbank', 'case', 'cover', 'tempered', 'watch', 'smartwatch', 'gimbal'];
  if (accKeywords.some((k) => lower.includes(k))) {
    const matchedAcc = ctx.accessories
      .filter((a) => {
        const hay = `${a.name} ${a.category} ${a.brand}`.toLowerCase();
        return accKeywords.some((k) => lower.includes(k) && hay.includes(k.replace('powerbank', 'power bank').replace('cover', 'case')));
      })
      .slice(0, 3);

    if (matchedAcc.length > 0) {
      const lines = matchedAcc
        .map((a) => `• ${a.name} — ${formatINR(a.offerPrice)} (MRP ${formatINR(a.sellingPrice)}) [${a.availability}]`)
        .join('\n');
      return {
        replyText:
          (lang === 'Tanglish'
            ? '🎧 Matching Accessories ready stock irukku sir:\n'
            : '🎧 Available Accessories at LEO Mobile Shop (Demo):\n') + lines,
        detectedLanguage: lang,
        intent: 'Accessory Enquiry',
        triggeredRuleName: 'Accessory Cross-Sell Prompt',
        shouldHandover: false,
        shouldFlagFollowUp: isFollowUp,
      };
    }
  }

  // 9. Knowledge Base Lookup (word-boundary match to avoid false positives on short words)
  const wordBoundaryMatch = (haystack: string, needle: string) => {
    const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}\\b`, 'i').test(haystack);
  };

  const kbMatches = ctx.knowledgeBase
    .filter((k) => k.active)
    .map((k) => {
      const hay = `${k.title} ${k.content} ${k.tags.join(' ')}`;
      const words = lower.split(/\s+/).filter((w) => w.length >= 3);
      let hits = 0;
      for (const w of words) {
        if (wordBoundaryMatch(hay, w)) hits++;
      }
      if (k.tags.some((t) => wordBoundaryMatch(lower, t))) hits += 3;
      return { entry: k, hits };
    })
    .filter((x) => x.hits >= 2)
    .sort((a, b) => b.hits - a.hits);

  if (kbMatches.length > 0) {
    const best = kbMatches[0].entry;
    return {
      replyText: `${best.title}\n${best.content}`,
      detectedLanguage: lang,
      intent: `KB Match (${best.category})`,
      triggeredRuleName: 'Knowledge Base Auto-Responder',
      shouldHandover: false,
      shouldFlagFollowUp: isFollowUp,
    };
  }

  // 10. Greeting
  const greetings = ['hi', 'hii', 'hai', 'hello', 'helo', 'hey', 'vanakkam', 'வணக்கம்', 'good morning', 'good evening', 'good afternoon', 'namaste'];
  if (greetings.some((g) => wordBoundaryMatch(lower, g) || lower.includes('vanakkam'))) {
    const greet =
      lang === 'Tamil'
        ? 'வணக்கம்! LEO Mobile Shop AI உதவியாளர் பேசுகிறேன் 🙏. புதிய 5G போன்கள், சலுகை விலைகள், அல்லது சர்வீஸ் விவரங்களுக்கு எதைப் பற்றி அறிய விரும்புகிறீர்கள்?'
        : lang === 'Tanglish'
          ? 'Vanakkam sir! 🙏 LEO Mobile Shop AI Assistant inga irukken. New 5G phone models, offer prices, comparison, or mobile repair status — ethu pathi venum?'
          : ctx.aiConfig.greetingMessage;
    return {
      replyText: greet,
      detectedLanguage: lang,
      intent: 'Welcome Greeting',
      triggeredRuleName: 'New Customer Welcome',
      shouldHandover: false,
      shouldFlagFollowUp: false,
    };
  }

  // 11. Follow-up deferral without other matches
  if (isFollowUp) {
    return {
      replyText:
        lang === 'Tanglish'
          ? 'Sure sir! Follow-up reminder note pannitten. Unaku free time la namma team update pannuvanga! 🙏'
          : 'Noted! I have flagged this conversation for a follow-up reminder so our team checks back with you at your preferred time.',
      detectedLanguage: lang,
      intent: 'Follow-up Scheduled',
      triggeredRuleName: 'Auto Follow-up Reminder',
      shouldHandover: false,
      shouldFlagFollowUp: true,
    };
  }

  // 12. Fallback
  return {
    replyText: ctx.aiConfig.fallbackMessage,
    detectedLanguage: lang,
    intent: 'Fallback / Transfer',
    triggeredRuleName: 'Fallback Escalation Guard',
    shouldHandover: false,
    shouldFlagFollowUp: false,
  };
}
