/* ==========================================================================
   data.js — Single Source of Truth (100% GitHub README & Profile Verified)
   ========================================================================== */

export const PROFILE = {
  name: 'Yogeshwaran Muthuraman',
  role: 'Software Engineer @ LTM',
  location: 'Chennai, Tamil Nadu, India',
  email: 'yogeshwaranmuthuraman56@gmail.com',
  github: 'https://github.com/Yoge-2004',
  liveUrl: 'https://yoge-2004.github.io/portfolio-webpage/',
};

export const JOBGUARD_PRESETS = [
  {
    id: 'scam',
    label: 'Telegram / Wire Scam',
    text: 'Urgent hiring! Work from home data entry clerk earning $5,800/week with zero experience. Message our HR manager on Telegram immediately and pay $149 registration fee via wire transfer or crypto gift card to unlock your training kit.',
  },
  {
    id: 'legit',
    label: 'Enterprise SWE Role',
    text: 'Senior Backend Engineer (Java 27 / Spring Boot 4) — Hybrid in Chennai. Build high-throughput PostgreSQL microservices, OpenAPI contracts, and automated PyTest/JUnit suites. Formal technical interview loop with engineering leads.',
  },
  {
    id: 'borderline',
    label: 'Commission-Only Listing',
    text: 'Remote growth associate needed ASAP. Uncapped commission-only pay structure, flexible hours, quick onboarding via WhatsApp chat. No fixed base salary listed; must use personal laptop.',
  },
];

export const OCR_SAMPLES = {
  cloud: {
    label: 'Neon Cloud PG',
    merchant: 'NEON SERVERLESS POSTGRES',
    date: '2026-11-28 · INV-9042',
    items: [['Compute CU-Hours (v16)', '₹2,400.00'], ['CGST @ 9%', '₹216.00'], ['SGST @ 9%', '₹216.00']],
    total: '₹2,832.00',
    category: 'Cloud Infrastructure',
    confidence: 0.991,
    taxSplit: { cgst: 216, sgst: 216, subtotal: 2400, grandTotal: 2832 },
  },
  coffee: {
    label: 'Chennai Bistro',
    merchant: 'MYLAPORE FILTER ROASTERS',
    date: '2026-12-02 · BIL-4418',
    items: [['Madras Filter Coffee x4', '₹640.00'], ['CGST @ 2.5%', '₹16.00'], ['SGST @ 2.5%', '₹16.00']],
    total: '₹672.00',
    category: 'Team Dining',
    confidence: 0.978,
    taxSplit: { cgst: 16, sgst: 16, subtotal: 640, grandTotal: 672 },
  },
  hardware: {
    label: 'Dev Hardware',
    merchant: 'CHENNAI MECHLABS INDIA',
    date: '2026-12-04 · ORD-7719',
    items: [['PBT Keycap Set + Switches', '₹4,950.00'], ['CGST @ 9%', '₹445.50'], ['SGST @ 9%', '₹445.50']],
    total: '₹5,841.00',
    category: 'Workstation Equipment',
    confidence: 0.986,
    taxSplit: { cgst: 445.5, sgst: 445.5, subtotal: 4950, grandTotal: 5841 },
  },
};

export const LIBRARY_BRANCHES = {
  central: {
    name: 'Chennai Central Branch',
    code: 'BR-CHN-01',
    dbMode: 'Isolated Branch Schema · Mirror Sync ON',
    books: 18420,
    activeLoans: 612,
    pendingFines: '₹4,280',
    rows: [
      ['ISBN-9780134685991', 'Effective Java (3rd Ed.)', 'Checked Out · Member #1042', 'On Time'],
      ['ISBN-9781491950357', 'Designing Data-Intensive Apps', 'Available · Shelf B-14', 'In Stock'],
      ['ISBN-9780262046305', 'Intro to Algorithms (CLRS)', 'Overdue 3d · ₹45 Fine', 'Alert Sent'],
    ],
  },
  vadapalani: {
    name: 'Vadapalani Research Wing',
    code: 'BR-VDP-02',
    dbMode: 'Isolated Branch Schema · Local SQLite + Backup',
    books: 9310,
    activeLoans: 284,
    pendingFines: '₹1,120',
    rows: [
      ['ICISD26-408-PROC', 'Neuro-Symbolic Fraud Detection', 'Reference Only · Vault R-02', 'Pinned'],
      ['ISBN-9781098104030', 'NLP with Transformers', 'Checked Out · Member #2198', 'On Time'],
      ['ISBN-9781492078005', 'High Performance Java', 'Available · Shelf A-08', 'In Stock'],
    ],
  },
  annex: {
    name: 'South Campus Annex',
    code: 'BR-SCA-03',
    dbMode: 'Isolated Branch Schema · Migration Ready',
    books: 6140,
    activeLoans: 179,
    pendingFines: '₹690',
    rows: [
      ['ISBN-9780132350884', 'Clean Code (SOLID)', 'Available · Shelf C-03', 'In Stock'],
      ['ISBN-9781617294945', 'Spring Boot in Action', 'Checked Out · Member #3087', 'On Time'],
      ['ISBN-9781492056355', 'FastAPI Modern Python', 'Invoice Pending · ₹120', 'Review'],
    ],
  },
};

export const CERTIFICATES = [
  // Research & Hackathons (3)
  { title: 'SRM ICISD’26 · Paper ICISD26-408', short: 'ICISD’26 Paper', cat: 'research', issuer: 'SRM Vadapalani · Apr 2026', src: 'assets/credentials/srm_hackathon_certificate.webp' },
  { title: 'Hack4Purpose National Hackathon', short: 'Hack4Purpose', cat: 'research', issuer: 'DPurpose Foundation · 2024', src: 'assets/credentials/hack4purpose_hackathon_certificate.webp' },
  { title: 'IEEE St. Joseph’s Web-A-Thon', short: 'IEEE Web-A-Thon', cat: 'research', issuer: 'IEEE Madras Section · Mar 2025', src: 'assets/credentials/stjoseph_hackathon_certificate.webp' },
  // Internships (2)
  { title: 'Robowaves Java Developer Internship', short: 'Robowaves Java', cat: 'internship', issuer: 'Test Yantra · Jun–Aug 2025', src: 'assets/credentials/robowaves_internship.webp' },
  { title: 'Deloitte Technology Internship', short: 'Deloitte Tech', cat: 'internship', issuer: 'Deloitte · Nov 2025', src: 'assets/credentials/deloitte_internship.webp' },
  // Naan Mudhalvan Govt of TN Flagship Certifications (4)
  { title: 'Full Stack with Java (Naan Mudhalvan)', short: 'NM Java Full Stack', cat: 'nm', issuer: 'Infosys Springboard · Nov 2025', src: 'assets/credentials/nm_java_spring.webp' },
  { title: 'Natural Language Processing (Naan Mudhalvan)', short: 'NM NLP · GUVI', cat: 'nm', issuer: 'GUVI · Aug 2025', src: 'assets/credentials/nm_nlp_guvi.webp' },
  { title: 'AWS Cloud Computing (Naan Mudhalvan)', short: 'NM AWS Cloud', cat: 'nm', issuer: 'SmartBridge · Mar 2025', src: 'assets/credentials/nm_aws_smartbridge.webp' },
  { title: 'Experience-Based Project Learning (NM)', short: 'NM EPBL · HCL', cat: 'nm', issuer: 'HCL Career Shaper · Mar 2025', src: 'assets/credentials/nm_epbl_hcl.webp' },
  // Cloud & Infrastructure (3)
  { title: 'AWS Cloud Computing', short: 'AWS Cloud', cat: 'cloud', issuer: 'Amazon Web Services · Oct 2024', src: 'assets/credentials/cloud_aws.webp' },
  { title: 'Journey to Cloud: Envisioning Solutions', short: 'IBM Cloud', cat: 'cloud', issuer: 'IBM SkillsBuild · Sep 2024', src: 'assets/credentials/cloud_ibm.webp' },
  { title: 'Cloud Computing Certification', short: 'TCS Cloud', cat: 'cloud', issuer: 'TCS iON · Cloud', src: 'assets/credentials/cloud_tcs.webp' },
  // Core Engineering, Languages & Web (10)
  { title: 'Java Mastery Certification', short: 'Scaler Java', cat: 'core', issuer: 'Scaler Academy · Core Java', src: 'assets/credentials/java_scaler.webp' },
  { title: 'C++ Systems Certification', short: 'Scaler C++', cat: 'core', issuer: 'Scaler Academy · C++', src: 'assets/credentials/c++_scaler.webp' },
  { title: 'Python Programming Certification', short: 'Scaler Python', cat: 'core', issuer: 'Scaler Academy · Python', src: 'assets/credentials/python_scaler.webp' },
  { title: 'HTML, CSS & JS for Web Developers', short: 'JHU Coursera Web', cat: 'core', issuer: 'Johns Hopkins Univ · Oct 2024', src: 'assets/credentials/web_coursera.webp' },
  { title: 'Java Programming Mastery', short: 'GFG Java', cat: 'core', issuer: 'GeeksforGeeks · Mar 2025', src: 'assets/credentials/java_gfg.webp' },
  { title: 'Python Programming Mastery', short: 'GFG Python', cat: 'core', issuer: 'GeeksforGeeks · Nov 2024', src: 'assets/credentials/python_gfg.webp' },
  { title: 'SQL Database Mastery', short: 'Udemy SQL', cat: 'core', issuer: 'Udemy · Jul 2025', src: 'assets/credentials/sql_udemy.webp' },
  { title: 'C Programming Fundamentals', short: 'Udemy C', cat: 'core', issuer: 'Udemy · Oct 2024', src: 'assets/credentials/c_udemy.webp' },
  { title: 'MERN Stack Engineering Workshop', short: 'OctaNet MERN', cat: 'core', issuer: 'OctaNet Services · Jun 2024', src: 'assets/credentials/mern_octanet.webp' },
  { title: 'Python for Data Science', short: 'Kaggle Python', cat: 'core', issuer: 'Kaggle · Jun 2024', src: 'assets/credentials/python_kaggle.webp' },
];

export const DEGREE_CERT_SRC = 'assets/credentials/anna_university_degree.webp';

export const WORLD_MEDIA = {
  hero:       { colorA: 'assets/worlds/world1_desk.webp',        colorB: 'assets/worlds/world1_desk_b.webp',        depth: 'assets/worlds/world1_desk_depth.webp',       video: 'assets/videos/world1_desk.mp4', idleVideo: 'assets/videos/world1_idle.mp4' },
  ltm:        { colorA: 'assets/worlds/world2_ltm.webp',         colorB: 'assets/worlds/world2_ltm_b.webp',         colorC: 'assets/worlds/world2_ltm_c.webp', depth: 'assets/worlds/world2_ltm_depth.webp' },
  sutherland: { colorA: 'assets/worlds/world3_sutherland.webp',  colorB: 'assets/worlds/world3_sutherland_b.webp',  colorC: 'assets/worlds/world3_sutherland_c.webp', depth: 'assets/worlds/world3_sutherland_depth.webp' },
  robowaves:  { colorA: 'assets/worlds/world4_robowaves.webp',   colorB: 'assets/worlds/world4_robowaves_b.webp',   colorC: 'assets/worlds/world4_robowaves_c.webp', depth: 'assets/worlds/world4_robowaves_depth.webp' },
  education:  { colorA: 'assets/worlds/world5_education.webp',   colorB: 'assets/worlds/world5_education_b.webp',   depth: 'assets/worlds/world5_education_depth.webp' },
  jobguard:   { colorA: 'assets/worlds/world3_jobguard.webp',    colorB: 'assets/worlds/world3_jobguard_b.webp',    depth: 'assets/worlds/world3_jobguard_depth.webp' },
  expense:    { colorA: 'assets/worlds/world4_expense.webp',     colorB: 'assets/worlds/world4_expense_b.webp',     depth: 'assets/worlds/world4_expense_depth.webp' },
  vault:      { colorA: 'assets/worlds/world5_vault.webp',       colorB: 'assets/worlds/world5_vault_b.webp',       depth: 'assets/worlds/world5_vault_depth.webp' },
  museum:     { colorA: 'assets/worlds/world6_museum.webp',      colorB: 'assets/worlds/world6_museum_b.webp',      depth: 'assets/worlds/world6_museum_depth.webp' },
};

export const NARRATION_TRACKS = {
  hero: './assets/audio/narration/hero.mp3',
  ltm: './assets/audio/narration/ltm.mp3',
  sutherland: './assets/audio/narration/sutherland.mp3',
  robowaves: './assets/audio/narration/robowaves.mp3',
  education: './assets/audio/narration/education.mp3',
  jobguard: './assets/audio/narration/jobguard.mp3',
  expense: './assets/audio/narration/expense.mp3',
  vault: './assets/audio/narration/vault.mp3',
  museum: './assets/audio/narration/museum.mp3',
};

export const NARRATION_GUIDES = {
  hero: {
    title: '01 / 09 · Architect Studio Desk',
    lines: [
      'Welcome to Yogeshwaran Muthuraman’s interactive 3D engineering portfolio — Software Engineer at LTM based in Chennai.',
      'This Studio Display highlights three flagship benchmarks: 98.45% accuracy on JobGuard AI, 1,425+ automated tests, and a 9.40 CGPA in B.E. CSE.',
      'Try toggling the desk lamp, clicking the coffee mug for steam, or opening the live zsh CLI before we glide into World 02.'
    ],
    cues: [
      { at: 0.35, action: 'steam' },
    ],
  },
  ltm: {
    title: '02 / 09 · LTM Software Engineer',
    lines: [
      'World 02 steps into LTM, where Yogeshwaran works as a Software Engineer building resilient enterprise microservices.',
      'Watch the ultrawide display switch across live microservices architecture, CI/CD pipelines, and cluster telemetry.',
      'Every module is engineered for clean maintainability, high uptime, and production observability.'
    ],
    cues: [
      { at: 0.35, action: 'ltmView', val: 1 },
      { at: 0.68, action: 'ltmView', val: 2 },
    ],
  },
  sutherland: {
    title: '03 / 09 · Sutherland · Amazon Retail Support',
    lines: [
      'Before LTM, Yogeshwaran served as a Customer Support Associate at Sutherland on the Amazon Retail Support non-voice process.',
      'Operating purely over live chat and tickets, he maintained strict SLA resolution speed and customer-first precision.',
      'That frontline discipline directly informs how he designs clear, fault-tolerant user workflows today.'
    ],
    cues: [
      { at: 0.35, action: 'suthView', val: 1 },
      { at: 0.68, action: 'suthView', val: 2 },
    ],
  },
  robowaves: {
    title: '04 / 09 · Robowaves Java Developer Intern',
    lines: [
      'At Robowaves in Chennai, Yogeshwaran worked as a Java Developer Intern crafting clean object-oriented backend services.',
      'Notice the workstation switching from OrderService.java to Java Streams, Optional pipelines, and JUnit 5 test suites.',
      'Strong core Java fundamentals laid the groundwork for his later full-stack and Spring Boot architectures.'
    ],
    cues: [
      { at: 0.35, action: 'roboView', val: 1 },
      { at: 0.68, action: 'roboView', val: 2 },
    ],
  },
  education: {
    title: '05 / 09 · Panimalar B.E. CSE · 9.40 CGPA',
    lines: [
      'World 05 showcases his B.E. in Computer Science and Engineering from Panimalar Engineering College under Anna University.',
      'Graduating in April 2026 with a 9.40 CGPA and First Class with Distinction alongside ICISD’26 research publication.',
      'You can click Inspect Full Certificate anytime to view the high-resolution academic credential.'
    ],
    cues: [],
  },
  jobguard: {
    title: '06 / 09 · JobGuard v16.0.0 Explainable Fraud AI',
    lines: [
      'Meet JobGuard v16.0.0 — an explainable NLP fraud-detection engine scoring job postings in under 200 milliseconds.',
      'Powered by BERT Multiple Instance Learning and SHAP token attribution, it achieves 98.45% accuracy, 0.9942 ROC-AUC, and 100% scam recall.',
      'Watch the dual-fan GPU server spin up as live fraud telemetry updates on the side OLED.'
    ],
    cues: [
      { at: 0.32, pin: 'jg_fans' },
    ],
  },
  expense: {
    title: '07 / 09 · ExpenseTracker PRO v1.0.13',
    lines: [
      'World 07 highlights ExpenseTracker PRO — a full-stack platform built with Java 27, Spring Boot 4.1.2, FastAPI, Expo React Native, and Neon PostgreSQL.',
      'It pairs client-side Tesseract.js WASM receipt OCR with automated categorization backed by over 1,425 automated tests.',
      'Watch the optical laser scan parse a live receipt directly onto the titanium device.'
    ],
    cues: [
      { at: 0.36, pin: 'ocr_scan' },
    ],
  },
  vault: {
    title: '08 / 09 · Digital Diary Vault & Library OS',
    lines: [
      'World 08 pairs two security-focused systems: the FastAPI Digital Diary Vault and Library OS v3.4.0 in Java 26 and JavaFX.',
      'Digital Diary protects personal entries with HttpOnly SameSite JWT cookies, PIN locks, and WebAuthn Passkeys.',
      'Watch the biometric safe unlock live as authentication succeeds.'
    ],
    cues: [
      { at: 0.42, pin: 'vault_passkey' },
    ],
  },
  museum: {
    title: '09 / 09 · Obsidian Certificate Museum',
    lines: [
      'Welcome to the final gallery — the Obsidian Certificate Museum curating all 22 verified technical credentials.',
      'Browse awards from NPTEL, IBM, Oracle, and hackathons on the illuminated gallery wall or open any frame in full resolution.',
      'Guided tour complete — feel free to explore any world, open the zsh CLI, or connect on GitHub.'
    ],
    cues: [],
  },
};
