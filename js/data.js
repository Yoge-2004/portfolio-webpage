/* ==========================================================================
   data.js — Immutable Domain Data, Presets & Cinematic Narration Script
   ========================================================================== */

export const FOCUS_LABELS = Object.freeze({
  monitor: '01 · ULTRAWIDE MONITOR',
  hologram: '02 · HOLOGRAPHIC AI CORE',
  server: '03 · GLASS SERVER TOWER',
  plaque: '04 · ICISD’26 PLAQUE',
  contact: '05 · STUDIO WORKSTATION',
});

export const SYSTEMS = Object.freeze([
  {
    title: 'Scam Detection & Explainable Fraud Engine',
    cap: 'A machine taught to recognise—and explain—a lie.',
    desc: 'Hybrid DistilBERT + Isolation Forest + Stacking Ensemble pipeline conquering 95:5 EMSCAD class imbalance, paired with SHAP & LIME explainability vectors, webhook alerting, and Docker deployment. Published at ICISD’26 (Paper ICISD26-408).',
    kpis: [['99%', 'Accuracy'], ['99.99%', 'ROC-AUC'], ['SHAP/LIME', 'Explainable']],
    tags: ['Python', 'DistilBERT', 'Isolation Forest', 'SHAP', 'LIME', 'Docker'],
    repo: 'https://github.com/Yoge-2004/fake-job-detection-python',
  },
  {
    title: 'Digital Diary Platform',
    cap: 'Private by construction, not by promise.',
    desc: 'Zero-framework FastAPI, Jinja2, and Vanilla JS platform locking signed JWT access & refresh tokens inside HttpOnly, SameSite cookies with 0% XSS exposure.',
    kpis: [['0%', 'XSS Exposure'], ['<14ms', 'Auth Latency'], ['Enc.', 'PostgreSQL']],
    tags: ['FastAPI', 'SQLAlchemy', 'PostgreSQL', 'HttpOnly JWT'],
    repo: 'https://github.com/Yoge-2004/digital-diary-application',
  },
  {
    title: 'Enterprise Budget Engine',
    cap: 'Money that has to balance, every time.',
    desc: 'Layered Java 25 & Spring Boot 3 REST backend (Controller → Service → Repository) over normalized MySQL with strict ACID transactional balance enforcement.',
    kpis: [['<48ms', 'API Latency'], ['100%', 'ACID Integrity'], ['92%', 'Coverage']],
    tags: ['Java 25', 'Spring Boot 3', 'REST API', 'MySQL'],
    repo: 'https://github.com/Yoge-2004/expense-tracker',
  },
  {
    title: 'Library Management System',
    cap: 'Native desktop reliability for Robowaves.',
    desc: 'Complete JavaFX desktop application backed by MySQL covering circulation, role-based access control, cataloging, and automated audit reporting.',
    kpis: [['JavaFX', 'Desktop UI'], ['RBAC', 'Access Control'], ['MySQL', 'Relational']],
    tags: ['Java', 'JavaFX', 'MySQL', 'Maven'],
    repo: 'https://github.com/Yoge-2004',
  },
]);

export const AI_PRESETS = Object.freeze({
  scam: 'URGENT: Entry-Level Remote Data Verification Assistant. Earn $4,500/week! No technical interview or previous experience needed. Message Telegram @fast_onboard_support to receive your home-office equipment check immediately.',
  legit: 'Software Engineer (Java 25 / Spring Boot). 1-3 years building RESTful APIs and MySQL/PostgreSQL schemas. Structured 3-round technical interviews, Chennai hybrid office. Apply via official careers portal.',
  fee: 'Immediate remote crypto onboarding coordinator. Guaranteed $2,800 weekly payout, no experience required. Contact WhatsApp HR desk and pay a refundable $95 training kit registration fee to start today.',
});

export const AI_RULES = Object.freeze([
  { re: /\$\s?\d[\d,]*\s*\/?\s*(week|weekly|day|daily|hr)/gi, w: 28 },
  { re: /\b(telegram|whatsapp)\b|@\w+support/gi, w: 30 },
  { re: /\b(no technical interview|no interview|no experience needed|no experience required)\b/gi, w: 24 },
  { re: /\b(equipment check|registration fee|training kit|wire transfer|upfront fee|refundable)\b/gi, w: 32 },
  { re: /\b(urgent|immediately|guaranteed|start today)\b/gi, w: 14 },
]);

export const NARRATION_SCRIPT = Object.freeze([
  {
    focus: 'studio',
    chapter: '00 / WELCOME',
    text: 'Welcome to Yogeshwaran Muthuraman’s interactive 3D developer studio in Chennai. Sit back as we tour his engineering work, research, and live systems.',
    durationMs: 6500,
  },
  {
    focus: 'monitor',
    chapter: '01 / CAREER & EDUCATION',
    text: 'On the ultrawide monitor: Yogeshwaran is a Software Engineer at LTM, previously at Sutherland and Robowaves, and a Computer Science graduate from Panimalar Engineering College with a 9.40 CGPA.',
    durationMs: 8500,
  },
  {
    focus: 'hologram',
    chapter: '02 / ICISD’26 APPLIED ML',
    text: 'Here is the holographic AI core representing his peer-reviewed ICISD 26 paper on recruitment scam detection—combining DistilBERT, Isolation Forest, and SHAP explainability at 99.99 percent ROC-AUC.',
    durationMs: 9000,
    onEnter: 'pulseHolo',
  },
  {
    focus: 'server',
    chapter: '03 / FOUR CORE SYSTEMS',
    text: 'The glass server tower powers four production architectures: the Explainable Scam Engine, a zero-XSS Digital Diary on FastAPI, a Java 25 Spring Boot Budget Engine, and the Robowaves Library OS.',
    durationMs: 9200,
  },
  {
    focus: 'plaque',
    chapter: '04 / CREDENTIALS & PROOF',
    text: 'On the left sits the framed ICISD 26 award plaque, alongside hackathon recognitions at IIT Madras Research Park, IEEE SJCE, Hack4Purpose, and seven verified certifications.',
    durationMs: 8000,
  },
  {
    focus: 'contact',
    chapter: '05 / CONNECT',
    text: 'Tap the smartphone or desk anytime to copy Yogeshwaran’s email, explore his GitHub repositories, or download his résumé. You now have full control of the 3D studio.',
    durationMs: 7500,
  },
]);
