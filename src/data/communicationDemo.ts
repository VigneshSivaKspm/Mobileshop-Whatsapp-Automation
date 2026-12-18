import {
  ActivityLog,
  AIConfig,
  AppNotification,
  AutomationLog,
  AutomationRule,
  BusinessSettings,
  Conversation,
  ConversationMessage,
  IntegrationConfig,
  KnowledgeEntry,
  MessageTemplate,
  QuickReply,
} from '../types';
import { INITIAL_CUSTOMERS, INITIAL_SERVICE_REQUESTS } from './crmServiceDemo';

const AVATAR_COLORS = ['#1e40af', '#0f766e', '#7c3aed', '#b45309', '#be123c', '#0369a1', '#4338ca', '#15803d'];

interface ScriptedThread {
  lang: 'Tanglish' | 'Tamil' | 'English';
  category: Conversation['category'];
  handler: 'ai' | 'human';
  status: Conversation['status'];
  tags: string[];
  msgs: Array<{ sender: 'customer' | 'ai' | 'admin'; text: string; attachment?: ConversationMessage['attachment'] }>;
}

const THREAD_SCRIPTS: ScriptedThread[] = [
  {
    lang: 'Tanglish',
    category: 'Sales Enquiry',
    handler: 'ai',
    status: 'Active',
    tags: ['5G Upgrade', 'Budget 25K'],
    msgs: [
      { sender: 'customer', text: 'Anna vanakkam! 25k budget la best camera + 5G phone ethu irukku?' },
      {
        sender: 'ai',
        text: 'Vanakkam! 🙏 LEO Mobile Shop AI Assistant here. ₹25,000 budget la 5G + Camera ku namma store la top 2 models ready stock irukku:\n\n1. OnePlus Nord CE 4 (₹22,999 Offer) — 50MP Sony LYT-600 OIS, 100W SuperVOOC\n2. Motorola Edge 50 Fusion (₹20,999 Offer) — 50MP Sony LYT-700C, IP68 Waterproof\n\nDetailed specs or comparison venuma sir?',
        attachment: {
          type: 'product',
          title: 'OnePlus Nord CE 4 — ₹22,999',
          subtitle: 'Snapdragon 7 Gen 3 • 8GB/128GB • 5500mAh • 100W',
          productId: 'MOB-1023',
        },
      },
      { sender: 'customer', text: 'OnePlus Nord CE 4 and Moto Edge 50 Fusion rendu compare panni sollunga anna.' },
      {
        sender: 'ai',
        text: 'Sure sir! Here is a quick comparison between OnePlus Nord CE 4 and Motorola Edge 50 Fusion:',
        attachment: {
          type: 'comparison',
          title: 'Comparison: Nord CE 4 vs Edge 50 Fusion',
          subtitle: 'Both In Stock at LEO Mobile Shop (Demo)',
          comparisonIds: ['MOB-1023', 'MOB-1047'],
          meta: [
            { label: 'Offer Price', value: '₹22,999 vs ₹20,999' },
            { label: 'Charging', value: '100W (29m) vs 68W' },
            { label: 'Protection', value: 'IP54 vs IP68 Waterproof' },
          ],
        },
      },
      { sender: 'customer', text: 'Super anna, evening 6 PM shop ku varen, Dark Chrome color hold pannunga.' },
      { sender: 'ai', text: 'Done sir! OnePlus Nord CE 4 (Dark Chrome) demo booking hold list la note pannitten. LEO Tempered Glass combo offer um irukku. See you at 6 PM! 😊' },
    ],
  },
  {
    lang: 'Tamil',
    category: 'Sales Enquiry',
    handler: 'ai',
    status: 'Pending Reply',
    tags: ['Samsung', 'Offer Enquiry'],
    msgs: [
      { sender: 'customer', text: 'வணக்கம், Samsung Galaxy A55 5G 256GB கையிருப்பில் உள்ளதா? சலுகை விலை என்ன?' },
      {
        sender: 'ai',
        text: 'வணக்கம்! LEO Mobile Shop-க்கு நல்வரவு 🙏\nSamsung Galaxy A55 5G கையிருப்பில் (In Stock) உள்ளது.\n• MRP: ₹39,999\n• LEO சிறப்பு விலை (8GB/128GB): ₹35,999\n• 8GB/256GB விலை: ₹39,999\nIP67 வாட்டர் ப்ரூஃப் மற்றும் 50MP OIS கேமராவுடன் வருகிறது.',
        attachment: {
          type: 'product',
          title: 'Samsung Galaxy A55 5G — ₹35,999',
          subtitle: 'Exynos 1480 • Super AMOLED 120Hz • IP67',
          productId: 'MOB-1013',
        },
      },
      { sender: 'customer', text: 'சரி, பழைய Samsung M31 எக்ஸ்சேஞ்ச் செய்யலாமா? எவ்வளவு மதிப்பு வரும்?' },
      { sender: 'ai', text: 'நிச்சயமாக பழைய போன் எக்ஸ்சேஞ்ச் வசதி உள்ளது. போன் நிலைமையை பொறுத்து மதிப்பு கணக்கிடப்படும். உங்கள் பழைய போன் நிலைமை நன்றாக உள்ளதா?' },
      { sender: 'customer', text: 'ஆம், பாக்ஸ் மற்றும் பில் உள்ளது. டிஸ்பிளே நன்றாக உள்ளது.' },
      { sender: 'ai', text: 'மிக நன்று! எங்கள் விற்பனை குழு உங்கள் எக்ஸ்சேஞ்ச் மதிப்பை சரிபார்த்து விரைவில் தெரிவிக்கும். 📲' },
    ],
  },
  {
    lang: 'English',
    category: 'Service Enquiry',
    handler: 'human',
    status: 'Active',
    tags: ['Repair', 'Display', 'Approved'],
    msgs: [
      { sender: 'customer', text: 'Hi, my iPhone 14 display has a green line and crack. What is the replacement cost?' },
      {
        sender: 'ai',
        text: 'Hello! Sorry to hear about your iPhone 14 screen. Display replacement at LEO Mobile Shop typically ranges from ₹9,500 to ₹14,500 depending on OEM/Original OLED grade, with 90 days warranty. Would you like to book a bench inspection?',
      },
      { sender: 'customer', text: 'Yes, I already dropped it off today morning. Can I check status for SRV-3001?' },
      {
        sender: 'ai',
        text: 'Checking live status for SRV-3001... Device is currently Under Inspection with Arun Kumar (Senior Tech). Estimated cost: ₹11,500.',
        attachment: {
          type: 'repair',
          title: 'Service Ticket SRV-3001',
          subtitle: 'iPhone 14 • Display Replacement',
          serviceId: 'SRV-3001',
          meta: [
            { label: 'Status', value: 'Under Inspection' },
            { label: 'Est. Cost', value: '₹11,500' },
          ],
        },
      },
      { sender: 'customer', text: 'Can I talk to the technician directly regarding TrueTone retention?' },
      { sender: 'admin', text: 'Hi! Karthik from LEO Service Desk here. Yes, we transfer TrueTone & FaceID data cleanly onto the replacement OLED assembly. Shall we proceed at ₹11,500?' },
    ],
  },
  {
    lang: 'Tanglish',
    category: 'Sales Enquiry',
    handler: 'ai',
    status: 'Follow-up Required',
    tags: ['iPhone 15', 'Accessories'],
    msgs: [
      { sender: 'customer', text: 'Bro iPhone 15 128GB Blue color stock irukka? Final price sollunga.' },
      {
        sender: 'ai',
        text: 'Hi! iPhone 15 (128GB, Blue) In Stock irukku! 🎉\n• MRP: ₹69,900\n• LEO Offer Price: ₹61,900 (Demo Offer)\nAdapter & MagSafe case bundle venuma?',
        attachment: {
          type: 'product',
          title: 'Apple iPhone 15 — ₹61,900',
          subtitle: 'A16 Bionic • 48MP • Dynamic Island • USB-C',
          productId: 'MOB-1005',
        },
      },
      { sender: 'customer', text: 'Original 20W charger + Spigen clear case evlo aagum?' },
      { sender: 'ai', text: 'Compatible Accessories ready stock:\n• Apple 20W USB-C Adapter: ₹1,690 (MRP ₹1,900)\n• Spigen Ultra Hybrid MagFit Case: ₹1,499 (MRP ₹1,999)\nTotal bundle save ₹1,000+! Weekend ku book pannalama?' },
      { sender: 'customer', text: 'Salary Saturday varuthu bro, Saturday morning call pannunga.' },
      { sender: 'ai', text: 'Noted sir! Saturday morning ku follow-up reminder set pannitten. Thank you for choosing LEO Mobile Shop! 🙏' },
    ],
  },
  {
    lang: 'English',
    category: 'Service Enquiry',
    handler: 'ai',
    status: 'Resolved',
    tags: ['Battery', 'Completed'],
    msgs: [
      { sender: 'customer', text: 'My Samsung Galaxy S23 battery drains very fast. How long does replacement take?' },
      { sender: 'ai', text: 'Battery replacement for Samsung Galaxy S23 takes 1–2 hours at our store. Estimated cost is ₹3,200–₹3,800 with 180 days warranty (Demo Estimate).' },
      { sender: 'customer', text: 'Please confirm booking for tomorrow 11 AM.' },
      { sender: 'ai', text: 'Your service booking request is logged! Please bring your device at 11:00 AM to LEO Mobile Shop Service Desk.' },
      {
        sender: 'admin',
        text: 'Update: Your Galaxy S23 battery replacement (SRV-3002) is Quality Tested and Ready for Collection! Final confirmed bill: ₹3,400.',
        attachment: {
          type: 'quotation',
          title: 'Service Quotation & Ready Notice',
          subtitle: 'Ticket SRV-3002 • Galaxy S23 5G',
          serviceId: 'SRV-3002',
          meta: [
            { label: 'Final Cost', value: '₹3,400' },
            { label: 'Warranty', value: '180 Days' },
          ],
        },
      },
      { sender: 'customer', text: 'Picked up! Working great now. Thanks LEO team.' },
    ],
  },
  {
    lang: 'Tanglish',
    category: 'Sales Enquiry',
    handler: 'ai',
    status: 'Active',
    tags: ['Gaming 5G', 'Under 35K'],
    msgs: [
      { sender: 'customer', text: 'BGMI 90fps/120fps gaming ku under 35k best phone sollunga bro.' },
      {
        sender: 'ai',
        text: 'Gaming under ₹35,000 ku top 2 beasts ready stock irukku 🔥:\n1. iQOO Neo 9 Pro — ₹33,999 (Snapdragon 8 Gen 2, 144Hz LTPO, 120W)\n2. Poco F6 5G — ₹25,999 (Snapdragon 8s Gen 3, LiquidCool 4.0)\n3. Realme GT 6T 5G — ₹27,999 (Snapdragon 7+ Gen 3, 6000 nits)',
      },
      { sender: 'customer', text: 'iQOO Neo 9 Pro 12GB 256GB price enna?' },
      { sender: 'ai', text: 'iQOO Neo 9 Pro (12GB / 256GB) offer price ₹36,499 (Demo Offer). Fiery Red vegan leather & Conqueror Black rendu colors stock irukku!' },
      { sender: 'customer', text: 'Matte gaming tempered glass irukka adhukku?' },
      { sender: 'ai', text: 'Yes! Matte Anti-Fingerprint Gaming Glass 9H ₹349 la free installation oda available irukku. 👍' },
    ],
  },
];

export const INITIAL_CONVERSATIONS: Conversation[] = INITIAL_CUSTOMERS.slice(0, 52).map((cust, idx) => {
  const script = THREAD_SCRIPTS[idx % THREAD_SCRIPTS.length];
  const convId = `CONV-${String(101 + idx)}`;
  const srv = INITIAL_SERVICE_REQUESTS[idx % INITIAL_SERVICE_REQUESTS.length];
  const baseHour = 9 + (idx % 9);

  const messages: ConversationMessage[] = script.msgs.map((m, mIdx) => {
    let text = m.text;
    if (idx >= THREAD_SCRIPTS.length) {
      // Personalize repeated scripts slightly so 52 threads feel distinct
      if (mIdx === 0 && script.category === 'Sales Enquiry') {
        text =
          cust.preferredLanguage === 'Tamil'
            ? `வணக்கம்! ${cust.interestedModels[0]} விலை மற்றும் சலுகை விவரம் சொல்லுங்கள்.`
            : cust.preferredLanguage === 'Tanglish'
              ? `Hi anna, ${cust.interestedModels[0]} stock irukka? Budget ₹${(cust.estimatedBudget / 1000).toFixed(0)}k kulla best option sollunga.`
              : `Hello LEO team, checking availability & offer price for ${cust.interestedModels[0]} under ₹${cust.estimatedBudget.toLocaleString('en-IN')}.`;
      }
      if (m.attachment?.serviceId) {
        text = text.replace('SRV-3001', srv.id).replace('SRV-3002', srv.id);
      }
    }

    const minute = String((idx * 5 + mIdx * 4) % 59).padStart(2, '0');
    return {
      id: `${convId}-MSG-${mIdx + 1}`,
      conversationId: convId,
      sender: m.sender,
      text,
      timestamp: `2026-12-18T${String(baseHour).padStart(2, '0')}:${minute}:00`,
      status: m.sender === 'customer' ? 'read' : idx % 5 === 0 && mIdx === script.msgs.length - 1 ? 'delivered' : 'read',
      language: cust.preferredLanguage,
      attachment: m.attachment,
    };
  });

  const lastMsg = messages[messages.length - 1];
  const unread = idx < 11 && idx % 2 === 0 ? (idx % 3) + 1 : 0;

  return {
    id: convId,
    customerId: cust.id,
    customerName: cust.name,
    customerPhone: cust.phone,
    avatarColor: AVATAR_COLORS[idx % AVATAR_COLORS.length],
    lastMessagePreview: lastMsg.text.slice(0, 82),
    lastMessageTime: lastMsg.timestamp,
    unreadCount: unread,
    handler: idx % 5 === 2 ? 'human' : script.handler,
    tags: Array.from(new Set([...script.tags, cust.preferredLanguage])),
    category: idx % 4 === 2 ? 'Service Enquiry' : script.category,
    status:
      idx % 6 === 0
        ? 'Pending Reply'
        : idx % 7 === 0
          ? 'Follow-up Required'
          : idx % 8 === 0
            ? 'Resolved'
            : script.status,
    aiPausedReason: idx % 5 === 2 ? 'Customer requested live staff assistance' : undefined,
    messages,
  };
});

export const INITIAL_QUICK_REPLIES: QuickReply[] = [
  { id: 'QR-01', title: 'Store Welcome (English)', shortcut: '/welcome', category: 'Greeting', language: 'English', content: 'Welcome to LEO Mobile Shop! How can we help you with new 5G smartphones, accessories, or mobile repairs today?' },
  { id: 'QR-02', title: 'Store Welcome (Tanglish)', shortcut: '/vanakkam', category: 'Greeting', language: 'Tanglish', content: 'Vanakkam! LEO Mobile Shop ku nalvaravu. Enna model phone, offer price, or service pathi therinjikkanum?' },
  { id: 'QR-03', title: 'Store Address & Timings', shortcut: '/address', category: 'Store Info', language: 'English', content: 'LEO Mobile Shop, #42 Cross Cut Road, Gandhipuram, Coimbatore - 641012. Open Mon–Sun: 9:30 AM to 9:30 PM.' },
  { id: 'QR-04', title: 'EMI & Exchange Info', shortcut: '/emi', category: 'Sales', language: 'Tanglish', content: 'Zero down-payment EMI (Bajaj, HDFC, ICICI) & instant old phone exchange bonus store la available irukku sir!' },
  { id: 'QR-05', title: 'Service Inspection Request', shortcut: '/inspect', category: 'Service', language: 'English', content: 'Please bring your device to LEO Service Desk for a free 15-minute diagnostic check before we confirm the exact repair estimate.' },
  { id: 'QR-06', title: 'Ready for Pickup', shortcut: '/ready', category: 'Service', language: 'Tanglish', content: 'Ungal mobile repair successfully complete aagiduchu! Quality testing ok. Shop ku vanthu collect pannikonga.' },
  { id: 'QR-07', title: 'Stock Hold Confirmation', shortcut: '/hold', category: 'Sales', language: 'English', content: 'We have reserved your preferred mobile color at our counter for today. Please show this WhatsApp message at billing.' },
  { id: 'QR-08', title: 'Tamil Greeting', shortcut: '/tamil', category: 'Greeting', language: 'Tamil', content: 'வணக்கம்! LEO Mobile Shop-க்கு நல்வரவு. புதிய 5G போன்கள், சலுகைகள் மற்றும் சர்வீஸ் விவரங்களுக்கு எங்களிடம் கேட்கலாம்.' },
];

const TEMPLATE_SEEDS: Array<Omit<MessageTemplate, 'id' | 'usageCount'>> = [
  { name: 'Welcome New WhatsApp Lead', category: 'Welcome messages', language: 'English', content: 'Hello {{customer_name}}, welcome to LEO Mobile Shop! Ask us about latest 5G phones, daily offers, accessories, or repair bookings.', variables: ['customer_name'], demoApprovalStatus: 'Demo Approved' },
  { name: 'Welcome Greeting (Tanglish)', category: 'Welcome messages', language: 'Tanglish', content: 'Vanakkam {{customer_name}}! LEO Mobile Shop AI Assistant inga irukken. Ungaluku enna budget la phone venum?', variables: ['customer_name'], demoApprovalStatus: 'Demo Approved' },
  { name: 'Tamil Store Welcome', category: 'Welcome messages', language: 'Tamil', content: 'வணக்கம் {{customer_name}}, LEO Mobile Shop-க்கு நல்வரவு! {{mobile_model}} மற்றும் சலுகை விவரங்களை உடனே தெரிந்துகொள்ளுங்கள்.', variables: ['customer_name', 'mobile_model'], demoApprovalStatus: 'Demo Approved' },
  { name: 'Product Spec & Price Sheet', category: 'Product information', language: 'English', content: 'Hi {{customer_name}}, {{mobile_model}} is currently available at LEO Mobile Shop for {{price}} (Demo Offer). Includes 1-Year Brand Warranty.', variables: ['customer_name', 'mobile_model', 'price'], demoApprovalStatus: 'Demo Approved' },
  { name: 'Product Stock Alert', category: 'Product information', language: 'Tanglish', content: 'Good news {{customer_name}}! Neenga ketta {{mobile_model}} ippo stock vanthurukku. Offer price: {{price}}.', variables: ['customer_name', 'mobile_model', 'price'], demoApprovalStatus: 'Demo Approved' },
  { name: 'Budget Recommendation Top Picks', category: 'Mobile recommendations', language: 'English', content: 'Hi {{customer_name}}, based on your preference we recommend {{mobile_model}} at {{price}} with 5G & OIS camera.', variables: ['customer_name', 'mobile_model', 'price'], demoApprovalStatus: 'Demo Approved' },
  { name: 'Gaming Phone Recommendation', category: 'Mobile recommendations', language: 'Tanglish', content: '{{customer_name}} bro, gaming & performance ku {{mobile_model}} ({{price}}) best value! Shop la live demo paarunga.', variables: ['customer_name', 'mobile_model', 'price'], demoApprovalStatus: 'Demo Approved' },
  { name: 'Instant Price Quotation', category: 'Price enquiries', language: 'English', content: 'Dear {{customer_name}}, today’s LEO Demo Offer for {{mobile_model}} is {{price}}. Exchange & card cashback available in-store.', variables: ['customer_name', 'mobile_model', 'price'], demoApprovalStatus: 'Demo Approved' },
  { name: 'Tamil Price Reply', category: 'Price enquiries', language: 'Tamil', content: 'வணக்கம் {{customer_name}}, {{mobile_model}} இன்றைய சிறப்பு விலை {{price}}. உடனடி டெலிவரி உள்ளது.', variables: ['customer_name', 'mobile_model', 'price'], demoApprovalStatus: 'Demo Approved' },
  { name: 'Weekend Mega Offer Broadcast', category: 'Promotional offers', language: 'English', content: 'Hi {{customer_name}}, special weekend deal on {{mobile_model}} at {{price}} + free 9H tempered glass at LEO Mobile Shop!', variables: ['customer_name', 'mobile_model', 'price'], demoApprovalStatus: 'Demo Pending Review' },
  { name: 'Festive Exchange Bonus', category: 'Promotional offers', language: 'Tanglish', content: 'Vanakkam {{customer_name}}! Upgrade to {{mobile_model}} at {{price}} with up to ₹5,000 extra exchange bonus.', variables: ['customer_name', 'mobile_model', 'price'], demoApprovalStatus: 'Demo Approved' },
  { name: '24-Hour Lead Follow-up', category: 'Follow-up messages', language: 'English', content: 'Hi {{customer_name}}, following up on your enquiry for {{mobile_model}} ({{price}}). Would you like us to reserve a unit for you?', variables: ['customer_name', 'mobile_model', 'price'], demoApprovalStatus: 'Demo Approved' },
  { name: 'Gentle Tanglish Follow-up', category: 'Follow-up messages', language: 'Tanglish', content: 'Hi {{customer_name}}, {{mobile_model}} pathi yosichingala? Stock limited irukku, ₹{{price}} offer miss pannidathinga!', variables: ['customer_name', 'mobile_model', 'price'], demoApprovalStatus: 'Demo Approved' },
  { name: 'Service Booking Confirmed', category: 'Service booking confirmations', language: 'English', content: 'Hi {{customer_name}}, your service booking {{service_id}} for {{mobile_model}} is confirmed. Current status: {{repair_status}}.', variables: ['customer_name', 'service_id', 'mobile_model', 'repair_status'], demoApprovalStatus: 'Demo Approved' },
  { name: 'Service Intake Tamil', category: 'Service booking confirmations', language: 'Tamil', content: 'வணக்கம் {{customer_name}}, உங்கள் {{mobile_model}} சர்வீஸ் கோரிக்கை {{service_id}} பதிவு செய்யப்பட்டது. நிலை: {{repair_status}}.', variables: ['customer_name', 'mobile_model', 'service_id', 'repair_status'], demoApprovalStatus: 'Demo Approved' },
  { name: 'Repair Cost Estimate Approval', category: 'Repair estimates', language: 'English', content: 'Hi {{customer_name}}, inspection complete for {{service_id}} ({{mobile_model}}). Estimated repair cost is {{price}}. Reply YES to approve.', variables: ['customer_name', 'service_id', 'mobile_model', 'price'], demoApprovalStatus: 'Demo Approved' },
  { name: 'Estimate Approval Tanglish', category: 'Repair estimates', language: 'Tanglish', content: 'Hi {{customer_name}}, {{service_id}} ({{mobile_model}}) check pannitom. Estimate cost {{price}} varum. Repair start pannalama?', variables: ['customer_name', 'service_id', 'mobile_model', 'price'], demoApprovalStatus: 'Demo Approved' },
  { name: 'Repair Status Progress Update', category: 'Repair status notifications', language: 'English', content: 'Update for {{customer_name}}: Ticket {{service_id}} ({{mobile_model}}) is now "{{repair_status}}". Track updates here anytime.', variables: ['customer_name', 'service_id', 'mobile_model', 'repair_status'], demoApprovalStatus: 'Demo Approved' },
  { name: 'Repair In Progress Notice', category: 'Repair status notifications', language: 'Tanglish', content: '{{customer_name}} sir, ungal {{mobile_model}} ({{service_id}}) ippo "{{repair_status}}" stage la irukku. Soon ready aagidum!', variables: ['customer_name', 'mobile_model', 'service_id', 'repair_status'], demoApprovalStatus: 'Demo Approved' },
  { name: 'Quality Testing Completed', category: 'Repair status notifications', language: 'English', content: 'Hi {{customer_name}}, {{mobile_model}} ({{service_id}}) passed all 15-point quality checks. Status: {{repair_status}}.', variables: ['customer_name', 'mobile_model', 'service_id', 'repair_status'], demoApprovalStatus: 'Demo Draft' },
  { name: 'Device Ready for Collection', category: 'Ready-for-collection messages', language: 'English', content: 'Great news {{customer_name}}! Your {{mobile_model}} ({{service_id}}) is Ready for Collection. Final amount: {{price}}.', variables: ['customer_name', 'mobile_model', 'service_id', 'price'], demoApprovalStatus: 'Demo Approved' },
  { name: 'Ready for Pickup (Tamil)', category: 'Ready-for-collection messages', language: 'Tamil', content: 'வணக்கம் {{customer_name}}, உங்கள் {{mobile_model}} ({{service_id}}) தயாராகிவிட்டது! கடைக்கு வந்து பெற்றுக்கொள்ளலாம். கட்டணம்: {{price}}.', variables: ['customer_name', 'mobile_model', 'service_id', 'price'], demoApprovalStatus: 'Demo Approved' },
  { name: 'Ready for Pickup (Tanglish)', category: 'Ready-for-collection messages', language: 'Tanglish', content: 'Hi {{customer_name}}, {{mobile_model}} ({{service_id}}) ready! Quality test ok. Bill {{price}}. Evening 9 PM kulla collect pannikonga.', variables: ['customer_name', 'mobile_model', 'service_id', 'price'], demoApprovalStatus: 'Demo Approved' },
  { name: 'Post-Purchase Feedback', category: 'Customer feedback requests', language: 'English', content: 'Thank you {{customer_name}} for buying {{mobile_model}} from LEO Mobile Shop! How was your experience with us? Reply 1-5.', variables: ['customer_name', 'mobile_model'], demoApprovalStatus: 'Demo Approved' },
  { name: 'Post-Repair Feedback', category: 'Customer feedback requests', language: 'English', content: 'Hi {{customer_name}}, hope your repaired {{mobile_model}} ({{service_id}}) is working smoothly! Share your feedback anytime.', variables: ['customer_name', 'mobile_model', 'service_id'], demoApprovalStatus: 'Demo Approved' },
  { name: 'Warranty Reminder Note', category: 'Customer feedback requests', language: 'Tanglish', content: 'Hi {{customer_name}}, {{service_id}} repair ku 90 days service warranty irukku. Any issue na msg pannunga!', variables: ['customer_name', 'service_id'], demoApprovalStatus: 'Demo Draft' },
];

export const INITIAL_TEMPLATES: MessageTemplate[] = TEMPLATE_SEEDS.map((t, idx) => ({
  ...t,
  id: `TPL-${String(101 + idx)}`,
  usageCount: 14 + ((idx * 17) % 140),
}));

const KB_SEEDS: Array<Omit<KnowledgeEntry, 'id' | 'updatedAt'>> = [
  { title: 'Shop Main Address & Landmark', category: 'Shop Address & Hours', content: 'LEO Mobile Shop is located at #42 Cross Cut Road, Opposite Kalyan Silks, Gandhipuram, Coimbatore, Tamil Nadu 641012. Free two-wheeler & car parking available behind the showroom.', tags: ['address', 'location', 'map', 'coimbatore'], active: true },
  { title: 'Business Working Hours', category: 'Shop Address & Hours', content: 'Open all 7 days a week from 9:30 AM to 9:30 PM. Service & Repair Desk operates 10:00 AM to 8:30 PM (Sunday 10:30 AM to 7:00 PM).', tags: ['hours', 'timing', 'open', 'sunday'], active: true },
  { title: 'Contact Phone & Support Desk', category: 'Shop Address & Hours', content: 'Primary Demo Support Desk: +91 98400 12345. WhatsApp AI handles instant product & repair status queries 24x7.', tags: ['phone', 'contact', 'support'], active: true },
  { title: 'Manufacturer Brand Warranty Policy', category: 'Warranty & Returns', content: 'All new smartphones sold at LEO Mobile Shop carry 1 Year official brand warranty (Demo Policy) with GST invoice.', tags: ['warranty', 'bill', 'gst'], active: true },
  { title: '7-Day DOA & Replacement Policy', category: 'Warranty & Returns', content: 'Physical damage is not covered. Manufacturing defects within 7 days are routed through Authorised Service Center DOA certification for box replacement.', tags: ['return', 'replacement', 'doa'], active: true },
  { title: 'Repair Service Warranty Terms', category: 'Warranty & Returns', content: 'Display replacements carry 90-day warranty against touch/display malfunction (excluding physical crack or water damage). Batteries carry 180-day warranty.', tags: ['repair warranty', 'display warranty', 'battery warranty'], active: true },
  { title: 'EMI & Zero Down Payment Options', category: 'Product Pricing', content: 'Zero down-payment EMI available via Bajaj Finserv, HDFC, ICICI, SBI cards, and IDFC First. Instant approval in 10 minutes with Aadhaar & PAN.', tags: ['emi', 'finance', 'card', 'bajaj'], active: true },
  { title: 'Old Phone Exchange Program', category: 'Product Pricing', content: 'Bring any working 4G/5G smartphone for instant valuation. Up to ₹5,000 extra exchange bonus on flagship models (Apple, Samsung, OnePlus, Vivo).', tags: ['exchange', 'trade-in', 'old phone'], active: true },
  { title: 'Apple iPhone 15 vs iPhone 16 Highlights', category: 'Mobile Specifications', content: 'iPhone 16 adds A18 chip, Action Button, Camera Control, and Apple Intelligence support over iPhone 15 (A16 Bionic). Both feature 48MP main camera & USB-C.', tags: ['apple', 'iphone 15', 'iphone 16'], active: true },
  { title: 'Samsung Galaxy A55 vs A35 Differences', category: 'Mobile Specifications', content: 'Galaxy A55 features an aluminum frame, Exynos 1480, 32MP selfie camera & 12GB RAM option, whereas A35 uses polycarbonate frame, Exynos 1380 & 13MP selfie.', tags: ['samsung', 'a55', 'a35'], active: true },
  { title: 'Best 5G Phones Under ₹15,000', category: 'Product Pricing', content: 'Top picks under ₹15k: CMF Phone 1 (₹14,499), Realme Narzo 70 Turbo (₹14,999), Moto G64 5G (₹13,499), Redmi 13 5G (₹12,499).', tags: ['15000', '15k', 'budget', '5g'], active: true },
  { title: 'Best 5G Phones Under ₹25,000', category: 'Product Pricing', content: 'Best sellers under ₹25k: OnePlus Nord CE 4 (₹22,999), Motorola Edge 50 Fusion (₹20,999), Nothing Phone (2a) (₹21,999), Poco X6 Pro (₹23,999).', tags: ['25000', '25k', 'midrange'], active: true },
  { title: 'Best Camera Phones ₹30,000 to ₹50,000', category: 'Mobile Specifications', content: 'Camera leaders: Vivo V40 5G (Zeiss ₹32,999), Google Pixel 8a (₹39,999), Oppo Reno 12 Pro (₹33,999), Vivo V40 Pro (₹46,999).', tags: ['camera', 'zeiss', 'pixel', 'portrait'], active: true },
  { title: 'Best Gaming Smartphones', category: 'Mobile Specifications', content: 'High-FPS gaming picks: iQOO 13 (SD 8 Elite), OnePlus 13R (SD 8 Gen 3), iQOO Neo 9 Pro (SD 8 Gen 2), Poco F6 (SD 8s Gen 3).', tags: ['gaming', 'bgmi', 'snapdragon', 'fps'], active: true },
  { title: 'Display Replacement Pricing Guide', category: 'Repair & Service Pricing', content: 'LCD screens: ₹2,200–₹4,200. AMOLED mid-range screens: ₹4,500–₹8,500. Flagship Samsung/iPhone OLED assemblies: ₹9,500–₹18,500 (Demo Estimates).', tags: ['display', 'screen', 'broken', 'repair'], active: true },
  { title: 'Battery Replacement Turnaround', category: 'Repair & Service Pricing', content: 'Most Android and iPhone battery replacements complete within 60–90 minutes. Prices range from ₹1,100 to ₹5,800 depending on model.', tags: ['battery', 'drain', 'swollen'], active: true },
  { title: 'Water Damage Emergency Advice', category: 'Repair & Service Pricing', content: 'Do NOT charge or power on a wet phone! Do not put it in rice. Bring it immediately for ultrasonic motherboard cleaning (₹800 inspection/cleaning).', tags: ['water', 'rain', 'wet', 'dead'], active: true },
  { title: 'Charging Port & Fast Charge Repair', category: 'Repair & Service Pricing', content: 'Loose USB-C port or slow charging repair costs ₹750–₹2,800. Includes dust extraction first if only lint blockage is found (₹250 cleaning).', tags: ['charging', 'port', 'usb-c', 'slow'], active: true },
  { title: 'Free Screen Guard & Case Combo Offers', category: 'Accessories Information', content: 'Customers purchasing any smartphone above ₹15,000 receive free basic 9H glass or 30% discount on Spigen/Ringke cases & chargers.', tags: ['combo', 'tempered glass', 'case'], active: true },
  { title: 'Original Chargers & Cables Stock', category: 'Accessories Information', content: 'Apple 20W, Samsung 25W/45W, OnePlus 80W/100W, and Xiaomi 67W original adapters & cables are available in stock.', tags: ['charger', 'adapter', 'cable'], active: true },
  { title: 'Smartwatch Compatibility Guide', category: 'Accessories Information', content: 'Apple Watch Series 10 works exclusively with iPhone. Samsung Galaxy Watch 7 & OnePlus Watch 2R work with Android. CMF Watch Pro 2 & Noise work with both.', tags: ['smartwatch', 'watch', 'ios', 'android'], active: true },
  { title: 'Stock Reservation Rules', category: 'Product Availability', content: 'In-stock phones can be reserved for 24 hours via WhatsApp confirmation without advance fee (Demo Policy). Limited stock items held for 4 hours.', tags: ['reserve', 'hold', 'stock'], active: true },
  { title: 'Pre-Order New Launches', category: 'Product Availability', content: 'Pre-order models like OnePlus Open and Poco X7 Pro arrive within 3–5 business days. Priority WhatsApp alert sent upon arrival.', tags: ['preorder', 'launch', 'notify'], active: true },
  { title: 'WhatsApp Data Transfer Service', category: 'FAQs', content: 'We help transfer all photos, contacts, and WhatsApp chat history (Android-to-Android or Android-to-iPhone) free of charge when buying a new phone.', tags: ['transfer', 'whatsapp backup', 'data'], active: true },
  { title: 'Tamil & Tanglish AI Tone Instruction', category: 'Custom AI Instructions', content: 'When replying in Tanglish, stay warm, respectful ("sir"/"bro"/"anna" appropriately), concise, and always quote live offer prices in INR.', tags: ['ai', 'tanglish', 'tone'], active: true },
  { title: 'Never Invent Unlisted Prices', category: 'Custom AI Instructions', content: 'If a model or spare part is not present in the LEO catalogue or repair sheet, clearly state it is unavailable and offer human staff escalation.', tags: ['ai', 'accuracy', 'fallback'], active: true },
  { title: 'iPhone Battery Health Threshold FAQ', category: 'FAQs', content: 'We recommend replacing an iPhone battery once Battery Health drops below 78% or displays "Service" warning in Settings.', tags: ['iphone', 'battery health'], active: true },
  { title: '5G SIM & eSIM Activation Support', category: 'FAQs', content: 'Our staff assists with Airtel/Jio eSIM conversion and 5G APN settings for iPhone, Samsung, and Pixel devices.', tags: ['esim', '5g', 'jio', 'airtel'], active: true },
  { title: 'Student Discount Demo Offer', category: 'Product Pricing', content: 'College students get flat ₹500 additional off on accessories when presenting valid college ID (Demo Store Offer).', tags: ['student', 'discount'], active: true },
  { title: 'Corporate Bulk Orders', category: 'Product Availability', content: 'Bulk business smartphone orders (5+ units) qualify for special GST billing and volume pricing via human sales manager.', tags: ['bulk', 'corporate', 'gst'], active: true },
  { title: 'Software Flashing & Bootloop Time', category: 'Repair & Service Pricing', content: 'Software recovery takes 1–2 hours. Note that OS re-flashing may erase device data unless data backup is requested first.', tags: ['software', 'bootloop', 'hang'], active: true },
  { title: 'UV Curved Glass Installation Care', category: 'Accessories Information', content: 'UV tempered glass for curved AMOLED screens (Vivo V40, Moto Edge 50, Redmi Note 14 Pro+) is cured using UV lamp at our counter in 5 minutes.', tags: ['uv glass', 'curved', 'tempered'], active: true },
  { title: 'Speaker & Mic Dust Cleaning', category: 'Repair & Service Pricing', content: 'Before replacing speakers or mics, technicians inspect mesh blockage. Simple ultrasonic mesh cleaning costs only ₹350.', tags: ['speaker', 'mic', 'low volume'], active: true },
  { title: 'Camera Lens Glass Replacement', category: 'Repair & Service Pricing', content: 'If only the outer camera glass is cracked and photos are clear, lens-only replacement costs ₹600–₹1,200 instead of full camera module.', tags: ['camera glass', 'lens'], active: true },
  { title: 'Home Delivery Within City', category: 'FAQs', content: 'Same-day local store courier delivery within Coimbatore city limits is available after video verification of sealed box (Demo Feature).', tags: ['delivery', 'shipping'], active: true },
  { title: 'Sunday Service Desk Note', category: 'Shop Address & Hours', content: 'Hardware repairs requiring motherboard micro-soldering submitted on Sunday are scheduled for Monday morning priority bench.', tags: ['sunday', 'motherboard'], active: true },
  { title: 'Power Bank Flight Safety Guide', category: 'Accessories Information', content: 'All 10000mAh and 20000mAh power banks sold at LEO Mobile Shop are under 100Wh and BIS-certified for domestic & international flight cabin baggage.', tags: ['power bank', 'flight'], active: true },
  { title: 'Nothing Phone Glyph & Accessories', category: 'Mobile Specifications', content: 'Nothing Phone (2a) and CMF Phone 1 feature clean Nothing OS without bloatware ads. Chargers are sold separately—recommend 45W/33W PD adapter.', tags: ['nothing', 'cmf', 'charger'], active: true },
  { title: 'Motorola Clean Android Advantage', category: 'Mobile Specifications', content: 'Motorola Edge 50 series offers near-stock Hello UI, Pantone-validated displays, and IP68 water resistance in mid-range pricing.', tags: ['motorola', 'stock android', 'ip68'], active: true },
  { title: 'iQOO & Poco Thermal Performance', category: 'Mobile Specifications', content: 'iQOO Neo 9 Pro and Poco F6 include large vapor chamber cooling systems suitable for prolonged 90fps/120fps gaming sessions.', tags: ['iqoo', 'poco', 'cooling'], active: true },
  { title: 'Privacy Tempered Glass Tradeoff', category: 'Accessories Information', content: 'Privacy tempered glass reduces side viewing angles above 28°; note that in-display optical fingerprint sensors may require re-registering fingerprints after install.', tags: ['privacy glass', 'fingerprint'], active: true },
  { title: 'Final Cost Confirmation Rule', category: 'Custom AI Instructions', content: 'AI may quote estimated repair ranges from Service Categories, but final confirmed repair cost must always be entered or approved by shop technician/admin.', tags: ['ai', 'repair cost', 'approval'], active: true },
];

export const INITIAL_KNOWLEDGE_BASE: KnowledgeEntry[] = KB_SEEDS.map((k, idx) => ({
  ...k,
  id: `KB-${String(401 + idx)}`,
  updatedAt: '2026-12-18T09:00:00Z',
}));

export const INITIAL_AUTOMATION_RULES: AutomationRule[] = [
  { id: 'RULE-01', name: 'New Customer Welcome', trigger: 'New customer message', triggerKeywords: ['hi', 'hello', 'vanakkam', 'வணக்கம்', 'hey'], condition: 'First message in thread', action: 'Send welcome message', actionDescription: 'Sends language-matched LEO Mobile Shop greeting with menu options', enabled: true, priority: 1, executionCount: 148, lastTriggeredAt: '2026-12-18T11:12:00Z' },
  { id: 'RULE-02', name: 'Live Catalogue Price Lookup', trigger: 'Customer asks for mobile prices', triggerKeywords: ['price', 'rate', 'cost', 'evlo', 'விலை', 'offer'], condition: 'Message mentions brand or model', action: 'Retrieve matching catalogue prices', actionDescription: 'Queries live Mobile Catalogue and returns selling & offer price', enabled: true, priority: 2, executionCount: 312, lastTriggeredAt: '2026-12-18T11:25:00Z' },
  { id: 'RULE-03', name: 'Budget Smart Recommendation', trigger: 'Customer provides a budget', triggerKeywords: ['budget', 'under', 'kulla', 'within', 'k', '000'], condition: 'Numeric budget detected (₹5k–₹1.5L)', action: 'Recommend suitable available mobiles', actionDescription: 'Filters In-Stock mobiles within budget and suggests top 3 matches', enabled: true, priority: 3, executionCount: 224, lastTriggeredAt: '2026-12-18T11:18:00Z' },
  { id: 'RULE-04', name: 'Side-by-Side Comparison Builder', trigger: 'Customer requests a comparison', triggerKeywords: ['compare', 'vs', 'difference', 'better', 'ethu best'], condition: 'Two or more models or comparison intent detected', action: 'Generate product comparison', actionDescription: 'Builds compact spec & price comparison card from live database', enabled: true, priority: 4, executionCount: 96, lastTriggeredAt: '2026-12-18T10:50:00Z' },
  { id: 'RULE-05', name: 'Repair Intake Collector', trigger: 'Customer reports a mobile issue', triggerKeywords: ['broken', 'crack', 'battery', 'repair', 'service', 'not charging', 'water'], condition: 'Service intent detected', action: 'Collect device and problem information', actionDescription: 'Asks model & issue details and shares estimated service range', enabled: true, priority: 5, executionCount: 118, lastTriggeredAt: '2026-12-18T11:05:00Z' },
  { id: 'RULE-06', name: 'Service Booking Confirmation', trigger: 'Service request created', triggerKeywords: ['book service', 'confirm booking', 'drop off'], condition: 'New service ticket logged', action: 'Send service request confirmation', actionDescription: 'Sends Ticket SRV-XXXX confirmation with inspection turnaround', enabled: true, priority: 6, executionCount: 64, lastTriggeredAt: '2026-12-18T10:20:00Z' },
  { id: 'RULE-07', name: 'Live Repair Status Notifier', trigger: 'Repair status updated', triggerKeywords: ['SRV-', 'status', 'ready'], condition: 'Admin changes repair stage', action: 'Generate status update message', actionDescription: 'Auto-posts simulated WhatsApp status update into customer chat', enabled: true, priority: 7, executionCount: 185, lastTriggeredAt: '2026-12-18T11:30:00Z' },
  { id: 'RULE-08', name: 'Human Agent Handover', trigger: 'Customer requests human assistance', triggerKeywords: ['human', 'owner', 'staff', 'agent', 'call me', 'pesanum', 'manager'], condition: 'Explicit staff request or negotiation', action: 'Disable AI for that conversation', actionDescription: 'Switches conversation handler to Human and creates high-priority alert', enabled: true, priority: 8, executionCount: 41, lastTriggeredAt: '2026-12-18T10:42:00Z' },
  { id: 'RULE-09', name: 'Auto Follow-up Reminder', trigger: 'Enquiry requires follow-up', triggerKeywords: ['later', 'saturday', 'weekend', 'salary', 'call back', 'think'], condition: 'Deferred purchase intent', action: 'Create follow-up reminder', actionDescription: 'Marks conversation Follow-up Required and adds customer reminder', enabled: true, priority: 9, executionCount: 73, lastTriggeredAt: '2026-12-18T09:55:00Z' },
  { id: 'RULE-10', name: 'Fallback Escalation Guard', trigger: 'Unsupported customer question', triggerKeywords: [], condition: 'No catalogue or KB match found', action: 'Transfer to administrator', actionDescription: 'Sends polite fallback message and flags admin review', enabled: true, priority: 10, executionCount: 29, lastTriggeredAt: '2026-12-18T09:30:00Z' },
  { id: 'RULE-11', name: 'Accessory Cross-Sell Prompt', trigger: 'Customer confirms mobile model', triggerKeywords: ['hold', 'book', 'buy', 'take', 'charger', 'case'], condition: 'Compatible accessories in stock', action: 'Suggest compatible cases & chargers', actionDescription: 'Attaches matching tempered glass, case, or fast charger bundle', enabled: true, priority: 11, executionCount: 88, lastTriggeredAt: '2026-12-18T11:02:00Z' },
  { id: 'RULE-12', name: 'After-Hours Auto Responder', trigger: 'Message received after 9:30 PM', triggerKeywords: [], condition: 'Outside business hours (9:30 AM–9:30 PM)', action: 'Reply with AI + morning callback note', actionDescription: 'Answers instant queries via AI and queues store pickup for 9:30 AM', enabled: true, priority: 12, executionCount: 54, lastTriggeredAt: '2026-12-17T22:15:00Z' },
];

export const INITIAL_AUTOMATION_LOGS: AutomationLog[] = [
  { id: 'ALOG-01', ruleId: 'RULE-02', ruleName: 'Live Catalogue Price Lookup', trigger: 'Customer asks for mobile prices', action: 'Retrieve matching catalogue prices', customerName: 'Karthik Subramanian', timestamp: '2026-12-18T11:25:00Z', result: 'Executed (Demo)', details: 'Returned OnePlus Nord CE 4 (₹22,999) & Moto Edge 50 Fusion (₹20,999).' },
  { id: 'ALOG-02', ruleId: 'RULE-07', ruleName: 'Live Repair Status Notifier', trigger: 'Repair status updated', action: 'Generate status update message', customerName: 'Priya Dharshini', timestamp: '2026-12-18T11:18:00Z', result: 'Executed (Demo)', details: 'Notified customer that SRV-3002 moved to Ready for Collection.' },
  { id: 'ALOG-03', ruleId: 'RULE-08', ruleName: 'Human Agent Handover', trigger: 'Customer requests human assistance', action: 'Disable AI for that conversation', customerName: 'Aravind Rajendran', timestamp: '2026-12-18T10:42:00Z', result: 'Handover Triggered', details: 'Customer asked technician about TrueTone display calibration.' },
  { id: 'ALOG-04', ruleId: 'RULE-04', ruleName: 'Side-by-Side Comparison Builder', trigger: 'Customer requests a comparison', action: 'Generate product comparison', customerName: 'Divya Bharathi', timestamp: '2026-12-18T10:15:00Z', result: 'Executed (Demo)', details: 'Generated comparison card: Vivo V40 5G vs Samsung Galaxy A55 5G.' },
  { id: 'ALOG-05', ruleId: 'RULE-03', ruleName: 'Budget Smart Recommendation', trigger: 'Customer provides a budget', action: 'Recommend suitable available mobiles', customerName: 'Senthil Kumar', timestamp: '2026-12-18T09:50:00Z', result: 'Executed (Demo)', details: 'Matched 3 In-Stock 5G phones under ₹25,000.' },
  { id: 'ALOG-06', ruleId: 'RULE-09', ruleName: 'Auto Follow-up Reminder', trigger: 'Enquiry requires follow-up', action: 'Create follow-up reminder', customerName: 'Meenakshi Sundaram', timestamp: '2026-12-18T09:20:00Z', result: 'Executed (Demo)', details: 'Scheduled Saturday 10:00 AM follow-up for iPhone 15 Blue.' },
];

export const INITIAL_AI_CONFIG: AIConfig = {
  enabled: true,
  mode: 'auto',
  businessHoursAutomation: true,
  afterHoursAutomation: true,
  languages: {
    tamil: true,
    english: true,
    tanglish: true,
  },
  businessIntro: 'LEO Mobile Shop — Authorized Multi-Brand Smartphone Showroom & Express Repair Center, Gandhipuram, Coimbatore.',
  greetingMessage: 'Vanakkam! Welcome to LEO Mobile Shop AI Assistant. Ask us about 5G mobile prices, offers, comparisons, accessories, or repair bookings!',
  tone: 'Friendly',
  preferredLanguage: 'Tanglish',
  responseLength: 'Balanced',
  fallbackMessage: 'Thank you for your query! Let me connect you with our LEO Mobile Shop specialist for exact details—they will reply shortly.',
  handoverConditions: [
    'Customer explicitly asks for human staff, owner, or phone call',
    'Custom corporate bulk order (5+ devices)',
    'Complex motherboard / water-damage repair approval',
    'Disputed exchange valuation or warranty escalation',
  ],
  productRecommendationRules: 'Prioritize In Stock models first, match customer budget (+/- ₹2,000 flexibility), highlight offer price savings and 5G/OIS/battery strengths.',
  serviceEnquiryRules: 'Always share estimated cost range from Service Categories, ask for exact phone model & issue, and clearly state final cost is confirmed after technician inspection.',
  faqs: [
    { id: 'FAQ-1', question: 'Do you offer Zero Down Payment EMI?', answer: 'Yes! Bajaj Finserv, HDFC, ICICI, and IDFC EMI options are available in-store with Aadhaar & PAN.' },
    { id: 'FAQ-2', question: 'Is old mobile exchange available?', answer: 'Yes, bring your working smartphone with box/bill for instant exchange valuation and bonus.' },
    { id: 'FAQ-3', question: 'How long does display replacement take?', answer: 'Most display replacements take 2–4 hours at our store with 90 days service warranty (Demo Policy).' },
  ],
};

export const INITIAL_INTEGRATION_CONFIG: IntegrationConfig = {
  whatsapp: {
    businessName: 'LEO Mobile Shop (Demo WABA)',
    wabaId: 'WABA-SIM-9840012345',
    phoneNumberId: 'PNID-SIM-4490128831',
    phoneNumber: '+91 98400 12345',
    accessTokenMasked: 'EAAG_DEMO_••••••••••••••••••••89XZ',
    webhookUrl: 'https://demo-local.legendaryone.in/webhooks/whatsapp-sim',
    webhookVerified: true,
    apiStatus: 'Simulated Connected',
    templateStatus: '24 Demo Approved / 2 Pending Review',
    lastSyncAt: '2026-12-18T11:30:00Z',
  },
  ai: {
    provider: 'LEO Rule-Based Local Engine (Simulation)',
    model: 'leo-commerce-assistant-sim-v2',
    apiKeyMasked: 'AI_SIM_KEY_••••••••••••••••••••DEMO',
    monthlyLimit: 25000,
    simulatedUsed: 8420,
    responseLimitPerConv: 20,
    kbSyncStatus: 'Synchronized',
    kbLastSyncedAt: '2026-12-18T11:30:00Z',
  },
};

export const INITIAL_BUSINESS_SETTINGS: BusinessSettings = {
  shopName: 'LEO Mobile Shop',
  subtitle: 'AI-Powered WhatsApp Business Automation',
  phone: '+91 98400 12345',
  email: 'support@leomobileshop.demo.in',
  address: '#42 Cross Cut Road, Gandhipuram, Coimbatore, Tamil Nadu 641012',
  workingHours: 'Mon – Sun: 9:30 AM – 9:30 PM',
  currency: 'INR (₹)',
  gstNote: 'All displayed prices, GST demo bills, and stock counts are simulated demonstration data.',
  adminName: 'Vetrivelan (Owner)',
  adminRole: 'Store Owner & Administrator',
  adminEmail: 'admin@legendaryone.in',
};

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  { id: 'NTF-01', type: 'handover', title: 'AI Handover Requested', message: 'Aravind Rajendran requested technician confirmation on TrueTone calibration (CONV-103).', timestamp: '2026-12-18T11:26:00Z', read: false, route: '/inbox' },
  { id: 'NTF-02', type: 'new_message', title: 'New WhatsApp Enquiry', message: 'Karthik Subramanian wants OnePlus Nord CE 4 Dark Chrome held for 6 PM.', timestamp: '2026-12-18T11:22:00Z', read: false, route: '/inbox' },
  { id: 'NTF-03', type: 'repair_approval', title: 'Pending Repair Approval', message: 'SRV-3005 (Vivo V29 Camera Repair — ₹2,800) awaiting customer approval.', timestamp: '2026-12-18T11:15:00Z', read: false, route: '/service/repairs' },
  { id: 'NTF-04', type: 'followup', title: 'Follow-up Due Today', message: 'Divya Bharathi follow-up scheduled for iPhone 15 128GB Blue offer.', timestamp: '2026-12-18T11:05:00Z', read: false, route: '/customers/follow-ups' },
  { id: 'NTF-05', type: 'completed_repair', title: 'Repair Ready for Collection', message: 'SRV-3002 (Galaxy S23 5G Battery) passed QC testing.', timestamp: '2026-12-18T10:55:00Z', read: false, route: '/service/completed' },
  { id: 'NTF-06', type: 'service_booking', title: 'New Service Booking Logged', message: 'AI logged SRV-3036 for Redmi Note 13 Pro water damage inspection.', timestamp: '2026-12-18T10:40:00Z', read: true, route: '/service/bookings' },
  { id: 'NTF-07', type: 'pending_reply', title: 'Pending Customer Reply', message: 'Priya Dharshini awaiting exchange valuation for Samsung M31.', timestamp: '2026-12-18T10:30:00Z', read: false, route: '/inbox' },
  { id: 'NTF-08', type: 'stock_change', title: 'Low Stock Alert (Demo)', message: 'iPhone 15 Plus & Galaxy Z Fold 6 marked Limited Stock.', timestamp: '2026-12-18T10:15:00Z', read: true, route: '/products/catalogue' },
  { id: 'NTF-09', type: 'integration_error', title: 'Simulated Webhook Latency', message: 'Demo WhatsApp webhook simulated 420ms ping spike at 10:02 AM (Recovered).', timestamp: '2026-12-18T10:02:00Z', read: true, route: '/system/integrations' },
  { id: 'NTF-10', type: 'new_message', title: 'New Tanglish Enquiry', message: 'Surya Prakash asked for BGMI 90fps phones under ₹35,000.', timestamp: '2026-12-18T09:52:00Z', read: true, route: '/inbox' },
  { id: 'NTF-11', type: 'followup', title: 'Follow-up Reminder', message: 'Call Rajesh Kannan regarding Motorola Edge 50 Fusion availability.', timestamp: '2026-12-18T09:40:00Z', read: true, route: '/customers/follow-ups' },
  { id: 'NTF-12', type: 'repair_approval', title: 'Customer Approved Estimate', message: 'SRV-3006 approved ₹1,850 speaker repair via WhatsApp.', timestamp: '2026-12-18T09:32:00Z', read: true, route: '/service/repairs' },
  { id: 'NTF-13', type: 'completed_repair', title: 'Repair Delivered', message: 'SRV-3009 collected and marked Completed.', timestamp: '2026-12-18T09:18:00Z', read: true, route: '/service/completed' },
  { id: 'NTF-14', type: 'stock_change', title: 'Product Out of Stock', message: 'Nothing Phone (2a) Community Ed. marked Out of Stock.', timestamp: '2026-12-18T09:10:00Z', read: true, route: '/products/catalogue' },
  { id: 'NTF-15', type: 'new_message', title: 'Price Enquiry Received', message: 'Keerthana Devi asked for Vivo V40 5G Lotus Purple offer price.', timestamp: '2026-12-17T19:45:00Z', read: true, route: '/inbox' },
  { id: 'NTF-16', type: 'service_booking', title: 'Software Service Booked', message: 'Moto Edge 40 bootloop inspection scheduled for tomorrow.', timestamp: '2026-12-17T18:20:00Z', read: true, route: '/service/bookings' },
  { id: 'NTF-17', type: 'handover', title: 'Corporate Bulk Enquiry', message: 'Vigneshwaran R enquired for 8 Samsung A35 5G units.', timestamp: '2026-12-17T17:10:00Z', read: true, route: '/customers/enquiries' },
  { id: 'NTF-18', type: 'followup', title: 'Accessory Cross-Sell', message: 'Anitha Krishnan interested in AirPods 4 + iPhone 16 bundle.', timestamp: '2026-12-17T16:30:00Z', read: true, route: '/accessories/products' },
  { id: 'NTF-19', type: 'pending_reply', title: 'Unanswered Tamil Enquiry', message: 'Nandhini asked for Pixel 8a warranty details.', timestamp: '2026-12-17T15:45:00Z', read: true, route: '/inbox' },
  { id: 'NTF-20', type: 'completed_repair', title: 'Quality Check Passed', message: 'SRV-3018 passed 15-point QC and notified on WhatsApp.', timestamp: '2026-12-17T14:50:00Z', read: true, route: '/service/completed' },
  { id: 'NTF-21', type: 'stock_change', title: 'Price Updated', message: 'Samsung Galaxy S23 5G offer price updated to ₹44,999.', timestamp: '2026-12-17T13:15:00Z', read: true, route: '/products/pricing' },
  { id: 'NTF-22', type: 'new_message', title: 'WhatsApp Template Sent', message: 'Sent weekend promo template to 12 opted-in demo leads.', timestamp: '2026-12-17T12:00:00Z', read: true, route: '/message-templates' },
];

export const INITIAL_ACTIVITY_LOGS: ActivityLog[] = [
  { id: 'ACT-01', actor: 'AI Assistant (Sim)', action: 'Auto-replied to budget query', module: 'WhatsApp Inbox', details: 'Suggested OnePlus Nord CE 4 & Moto Edge 50 Fusion to Karthik Subramanian.', timestamp: '2026-12-18T11:25:00Z', level: 'success' },
  { id: 'ACT-02', actor: 'admin@legendaryone.in', action: 'Updated Repair Status', module: 'Repair Management', details: 'Moved SRV-3002 (Galaxy S23) to Ready for Collection; sent WhatsApp alert.', timestamp: '2026-12-18T11:18:00Z', level: 'success' },
  { id: 'ACT-03', actor: 'AI Assistant (Sim)', action: 'Triggered Human Handover', module: 'Automation Rules', details: 'Paused AI on CONV-103 after customer asked for technician.', timestamp: '2026-12-18T10:42:00Z', level: 'warning' },
  { id: 'ACT-04', actor: 'admin@legendaryone.in', action: 'Synchronized Knowledge Base', module: 'Integration Settings', details: 'Synced 42 KB entries and 84 mobile models to local AI simulator.', timestamp: '2026-12-18T10:05:00Z', level: 'info' },
  { id: 'ACT-05', actor: 'admin@legendaryone.in', action: 'Updated Offer Pricing', module: 'Pricing & Offers', details: 'Set iPhone 15 demo offer price to ₹61,900.', timestamp: '2026-12-18T09:45:00Z', level: 'info' },
  { id: 'ACT-06', actor: 'AI Intake Bot', action: 'Created Service Ticket', module: 'Service Bookings', details: 'Logged SRV-3036 for water damage inspection.', timestamp: '2026-12-18T09:20:00Z', level: 'success' },
  { id: 'ACT-07', actor: 'admin@legendaryone.in', action: 'Demo Session Sign-In', module: 'System', details: 'Administrator logged in using demo credentials.', timestamp: '2026-12-18T09:00:00Z', level: 'info' },
];
