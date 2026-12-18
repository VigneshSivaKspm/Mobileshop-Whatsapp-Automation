import { Customer, LanguageOption, LeadStage, RepairStage, SalesEnquiry, ServiceCategory, ServiceRequest } from '../types';

const CUSTOMER_NAMES = [
  'Karthik Subramanian', 'Priya Dharshini', 'Aravind Rajendran', 'Divya Bharathi', 'Senthil Kumar',
  'Meenakshi Sundaram', 'Vigneshwaran R', 'Anitha Krishnan', 'Praveen Kumar S', 'Nandhini Balasubramanian',
  'Surya Prakash', 'Keerthana Devi', 'Rajesh Kannan', 'Shalini Murugan', 'Harishankar V',
  'Deepika Natarajan', 'Manikandan P', 'Aishwarya Lakshmi', 'Gokulnath M', 'Pavithra Selvam',
  'Balaji Venkatesh', 'Swetha Ramachandran', 'Dinesh Babu', 'Kaviya Ramesh', 'Saravanan T',
  'Lavanya Mohan', 'Naveen Kumar K', 'Soundarya Velu', 'Ashwin Chakravarthy', 'Janani Sridhar',
  'Muthuvel Pandian', 'Nithya Shree', 'Sathishwaran G', 'Revathi Arumugam', 'Karthikeyan N',
  'Gayathri Venkat', 'Prakash Raj', 'Subhashini Iyer', 'Arjun Narayanan', 'Vidya Lakshmi',
  'Santhosh Kumar', 'Monika Jayaraj', 'Ramesh Babu', 'Archana Devi', 'Sriramulu K',
  'Poornima S', 'Yogeshwaran M', 'Bharathi Kannan', 'Sivakumar R', 'Sharmila Begum',
  'Imran Khan', 'Aarthi Srinivasan', 'Vikramaditya S', 'Tamilselvan P', 'Kowsalya Devi',
  'Lokeshwaran B', 'Nivetha Thomas', 'Hemachandran V', 'Roshini Sekar', 'Madhan Kumar',
  'Vasuki Nathan', 'Srinivasulu R', 'Vaishnavi Gopal', 'Elangovan M',
];

const CITIES = ['Chennai', 'Coimbatore', 'Madurai', 'Trichy', 'Salem', 'Erode', 'Tirunelveli', 'Vellore', 'Thanjavur', 'Hosur'];
const LANGS: LanguageOption[] = ['Tanglish', 'Tamil', 'English'];
const STAGES: LeadStage[] = [
  'New Enquiry', 'Contacted', 'Interested', 'Product Suggested',
  'Awaiting Confirmation', 'Follow-up Required', 'Converted', 'Closed',
];
const BRAND_PAIRS: string[][] = [
  ['Apple', 'Samsung'], ['Samsung', 'OnePlus'], ['Vivo', 'Oppo'],
  ['OnePlus', 'iQOO'], ['Redmi', 'Poco'], ['Motorola', 'Nothing'],
  ['Google Pixel', 'Apple'], ['Realme', 'Vivo'],
];
const MODELS_POOL = [
  'iPhone 15', 'Galaxy A55 5G', 'OnePlus Nord CE 4', 'Vivo V40 5G',
  'Redmi Note 14 Pro+ 5G', 'Motorola Edge 50 Fusion', 'Nothing Phone (2a)',
  'iQOO Neo 9 Pro', 'Poco F6 5G', 'Galaxy S24 Ultra', 'iPhone 16',
  'Galaxy M35 5G', 'Realme GT 6T 5G', 'Google Pixel 8a',
];
const BUDGETS = [12000, 15000, 18000, 22000, 25000, 30000, 35000, 45000, 65000, 80000, 120000];
const CLASSES: Customer['classification'][] = ['VIP', 'Repeat', 'New', 'Online Lead', 'Service Client'];
const TAGS_POOL = ['5G Upgrade', 'Camera Priority', 'Gaming', 'Exchange Enquiry', 'Festive Offer', 'EMI Enquiry', 'Corporate', 'Repair Client'];

export const INITIAL_CUSTOMERS: Customer[] = CUSTOMER_NAMES.map((name, idx) => {
  const num = String(idx + 1).padStart(3, '0');
  const phoneTail = String(40100 + idx * 137).padStart(5, '0');
  const lang = LANGS[idx % 3];
  const stage = STAGES[idx % STAGES.length];
  const brands = BRAND_PAIRS[idx % BRAND_PAIRS.length];
  const model1 = MODELS_POOL[idx % MODELS_POOL.length];
  const model2 = MODELS_POOL[(idx + 3) % MODELS_POOL.length];
  const budget = BUDGETS[idx % BUDGETS.length];
  const followDay = 18 + (idx % 6);

  return {
    id: `CUST-${num}`,
    name,
    phone: `+91 9840${idx % 10} ${phoneTail}`,
    email: `${name.toLowerCase().replace(/[^a-z]/g, '.').replace(/\.\./g, '.')}@demo.in`,
    location: CITIES[idx % CITIES.length],
    preferredLanguage: lang,
    interestedBrands: brands,
    interestedModels: [model1, model2],
    estimatedBudget: budget,
    classification: CLASSES[idx % CLASSES.length],
    leadStage: stage,
    tags: [TAGS_POOL[idx % TAGS_POOL.length], TAGS_POOL[(idx + 2) % TAGS_POOL.length]],
    previousEnquiries: [
      `Asked ${model1} availability & offer price`,
      idx % 2 === 0 ? `Requested comparison with ${model2}` : 'Enquired about exchange bonus & tempered glass',
    ],
    serviceHistoryIds: idx < 36 ? [`SRV-${String(3001 + idx)}`] : [],
    notes: idx % 3 === 0
      ? 'Prefers WhatsApp voice/text updates in evening after 6 PM. Demo record.'
      : 'Interested in instant store pickup with screen guard bundle. Demo record.',
    followUpDate: `2026-12-${String(followDay).padStart(2, '0')}`,
    followUpNote: stage === 'Follow-up Required' ? 'Confirm final color variant and stock hold' : 'Send festive offer update',
    createdAt: `2026-11-${String(10 + (idx % 18)).padStart(2, '0')}T09:30:00Z`,
    lastActiveAt: `2026-12-18T${String(9 + (idx % 8)).padStart(2, '0')}:${String((idx * 7) % 55).padStart(2, '0')}:00Z`,
  };
});

export const INITIAL_SALES_ENQUIRIES: SalesEnquiry[] = INITIAL_CUSTOMERS.slice(0, 42).map((c, idx) => ({
  id: `ENQ-${String(5001 + idx)}`,
  customerId: c.id,
  customerName: c.name,
  phone: c.phone,
  interestedBrand: c.interestedBrands[0],
  interestedModel: c.interestedModels[0],
  budget: c.estimatedBudget,
  source: idx % 4 === 0 ? 'Walk-in Follow-up' : idx % 3 === 0 ? 'WhatsApp Direct' : 'WhatsApp AI',
  stage: c.leadStage,
  assignedTo: idx % 2 === 0 ? 'AI + Karthik (Sales)' : 'Suresh (Senior Executive)',
  createdAt: c.createdAt,
  followUpDate: c.followUpDate,
  notes: c.previousEnquiries[0],
}));

export const INITIAL_SERVICE_CATEGORIES: ServiceCategory[] = [
  { id: 'CAT-01', name: 'Display Replacement', description: 'Original / OEM grade AMOLED & LCD screen assembly replacement', estimatedMinCost: 2200, estimatedMaxCost: 18500, estimatedDuration: '2–4 Hours', warrantyDays: 90, active: true },
  { id: 'CAT-02', name: 'Touch Screen Replacement', description: 'Digitizer & outer glass OCA lamination repair for cracked glass', estimatedMinCost: 1400, estimatedMaxCost: 6500, estimatedDuration: '3–5 Hours', warrantyDays: 60, active: true },
  { id: 'CAT-03', name: 'Battery Replacement', description: 'High-capacity genuine compatible battery replacement with health reset', estimatedMinCost: 1100, estimatedMaxCost: 5800, estimatedDuration: '1–2 Hours', warrantyDays: 180, active: true },
  { id: 'CAT-04', name: 'Charging Port Repair', description: 'Type-C / Lightning sub-board replacement & fast-charge IC check', estimatedMinCost: 750, estimatedMaxCost: 2800, estimatedDuration: '1–3 Hours', warrantyDays: 60, active: true },
  { id: 'CAT-05', name: 'Speaker Repair', description: 'Earpiece & bottom loudspeaker module cleaning or replacement', estimatedMinCost: 650, estimatedMaxCost: 2200, estimatedDuration: '1–2 Hours', warrantyDays: 60, active: true },
  { id: 'CAT-06', name: 'Microphone Repair', description: 'Primary call mic & noise-cancellation mic board service', estimatedMinCost: 700, estimatedMaxCost: 2100, estimatedDuration: '1–2 Hours', warrantyDays: 60, active: true },
  { id: 'CAT-07', name: 'Camera Repair', description: 'Rear OIS camera module, lens glass & focus actuator repair', estimatedMinCost: 1500, estimatedMaxCost: 9500, estimatedDuration: '2–6 Hours', warrantyDays: 90, active: true },
  { id: 'CAT-08', name: 'Software-Related Issues', description: 'Bootloop recovery, OS flashing, FRP verification & lag cleanup', estimatedMinCost: 450, estimatedMaxCost: 1500, estimatedDuration: '1–2 Hours', warrantyDays: 30, active: true },
  { id: 'CAT-09', name: 'Connectivity Issues', description: '5G/4G network antenna, SIM tray, Wi-Fi & Bluetooth IC service', estimatedMinCost: 900, estimatedMaxCost: 3500, estimatedDuration: '3–8 Hours', warrantyDays: 60, active: true },
  { id: 'CAT-10', name: 'Water Damage Inspection', description: 'Ultrasonic motherboard cleaning, short-circuit diagnostics & drying', estimatedMinCost: 800, estimatedMaxCost: 5500, estimatedDuration: '4–24 Hours', warrantyDays: 30, active: true },
  { id: 'CAT-11', name: 'General Mobile Servicing', description: 'Full thermal paste refresh, port & mesh deep cleaning, battery test', estimatedMinCost: 350, estimatedMaxCost: 850, estimatedDuration: '45 Mins', warrantyDays: 30, active: true },
  { id: 'CAT-12', name: 'Back Glass Replacement', description: 'Laser-assisted rear glass panel replacement with factory seal', estimatedMinCost: 1200, estimatedMaxCost: 6500, estimatedDuration: '2–4 Hours', warrantyDays: 60, active: true },
  { id: 'CAT-13', name: 'Motherboard IC Repair', description: 'PMIC, display backlight & audio codec micro-soldering repair', estimatedMinCost: 2400, estimatedMaxCost: 8500, estimatedDuration: '1–3 Days', warrantyDays: 90, active: true },
  { id: 'CAT-14', name: 'Biometric & Sensor Calibration', description: 'In-display fingerprint & proximity sensor recalibration', estimatedMinCost: 800, estimatedMaxCost: 2600, estimatedDuration: '1–2 Hours', warrantyDays: 45, active: true },
  { id: 'CAT-15', name: 'Data Recovery & Transfer', description: 'Dead-phone data extraction & secure new-device WhatsApp transfer', estimatedMinCost: 900, estimatedMaxCost: 4200, estimatedDuration: '2–6 Hours', warrantyDays: 0, active: true },
];

const REPAIR_STAGES: RepairStage[] = [
  'Service Requested',
  'Device Received',
  'Under Inspection',
  'Estimate Prepared',
  'Awaiting Customer Approval',
  'Repair in Progress',
  'Quality Testing',
  'Ready for Collection',
  'Completed',
];

const TECHNICIANS = ['Arun Kumar (Senior Tech)', 'Vijay Anand (Board Specialist)', 'Prakash M (Display Tech)', 'Deepak S (Software & Diagnostics)'];

const REPAIR_DEVICES = [
  { brand: 'Apple', model: 'iPhone 14', issue: 'Cracked OLED display with green line on right edge', cat: 'Display Replacement', est: 11500 },
  { brand: 'Samsung', model: 'Galaxy S23 5G', issue: 'Battery draining within 3 hours & mild swelling', cat: 'Battery Replacement', est: 3400 },
  { brand: 'OnePlus', model: 'OnePlus 11R', issue: 'Type-C port loose, Warp charging not triggering', cat: 'Charging Port Repair', est: 1650 },
  { brand: 'Redmi', model: 'Redmi Note 13 Pro', issue: 'Dropped in rain, phone not powering on', cat: 'Water Damage Inspection', est: 2400 },
  { brand: 'Vivo', model: 'Vivo V29', issue: 'Rear camera glass broken, focus blurry', cat: 'Camera Repair', est: 2800 },
  { brand: 'Apple', model: 'iPhone 13', issue: 'Earpiece volume very low during calls', cat: 'Speaker Repair', est: 1850 },
  { brand: 'Motorola', model: 'Edge 40', issue: 'Stuck in bootloop after system update', cat: 'Software-Related Issues', est: 750 },
  { brand: 'Realme', model: 'Realme 12 Pro+', issue: 'Touch screen unresponsive on bottom half', cat: 'Touch Screen Replacement', est: 3800 },
  { brand: 'Samsung', model: 'Galaxy A54 5G', issue: 'No 5G network signal after drop', cat: 'Connectivity Issues', est: 2100 },
];

export const INITIAL_SERVICE_REQUESTS: ServiceRequest[] = Array.from({ length: 36 }, (_, idx) => {
  const cust = INITIAL_CUSTOMERS[idx];
  const dev = REPAIR_DEVICES[idx % REPAIR_DEVICES.length];
  const stage = REPAIR_STAGES[idx % REPAIR_STAGES.length];
  const stageIndex = REPAIR_STAGES.indexOf(stage);
  const estCost = dev.est + (idx % 4) * 250;
  const isApproved = stageIndex >= 5;
  const isCompleted = stageIndex >= 7;

  return {
    id: `SRV-${String(3001 + idx)}`,
    customerId: cust.id,
    customerName: cust.name,
    phone: cust.phone,
    brand: dev.brand,
    model: dev.model,
    reportedProblem: dev.issue,
    serviceCategory: dev.cat,
    deviceCondition: idx % 2 === 0 ? 'Minor frame scratches, back intact, SIM tray present' : 'Clean body, screen guard removed for inspection',
    inspectionNotes:
      stageIndex >= 2
        ? `Technician verified ${dev.cat.toLowerCase()} requirement. Motherboard power rail normal. (Demo Note)`
        : 'Pending initial bench diagnostics.',
    estimatedCost: estCost,
    finalCost: isApproved ? estCost : null,
    approvalStatus: stage === 'Awaiting Customer Approval' ? 'Pending' : isApproved ? 'Approved' : 'Pending',
    receivedDate: `2026-12-${String(12 + (idx % 6)).padStart(2, '0')}`,
    estimatedCompletionDate: `2026-12-${String(18 + (idx % 4)).padStart(2, '0')}`,
    assignedTechnician: TECHNICIANS[idx % TECHNICIANS.length],
    status: stage,
    internalNotes: isCompleted ? 'Tested calls, touch, camera, charging for 30 mins.' : 'Customer requested WhatsApp update before final billing.',
    timeline: REPAIR_STAGES.slice(0, stageIndex + 1).map((st, sIdx) => ({
      stage: st,
      timestamp: `2026-12-${String(12 + (idx % 6)).padStart(2, '0')} ${String(10 + sIdx).padStart(2, '0')}:15`,
      note: sIdx === 0 ? 'Logged via WhatsApp AI Service Desk' : `Updated to ${st}`,
      actor: sIdx === 0 ? 'AI Intake Bot' : TECHNICIANS[idx % TECHNICIANS.length],
    })),
  };
});
