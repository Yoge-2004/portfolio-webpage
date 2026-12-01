/* ==========================================================================
   data.js — Immutable Domain Data, Presets & 10-Frame Narration Script
   ========================================================================== */

export const FOCUS_LABELS = Object.freeze({
  monitor:   '01 · CAREER MONOLITHS',
  education: '02 · ACADEMIC ASTROLABE',
  hologram:  '03 · ICISD’26 NEURAL CHAMBER',
  xai:       '04 · SHAP/LIME PRISM MATRIX',
  server:    '05 · 4-BLADE SYSTEMS BAY',
  backend:   '06 · JAVA 25 ACID REACTOR',
  security:  '07 · ZERO-XSS CRYPTO VAULT',
  plaque:    '08 · 3D AWARD GALLERY',
  contact:   '09 · CHENNAI SIGNAL BEACON',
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
  { focus: 'studio',    chapter: '00 / STUDIO DESK',      text: 'Welcome to Yogeshwaran Muthuraman’s 10-frame interactive 3D studio in Chennai. Sit back as we tour every engineering stage.', durationMs: 6200 },
  { focus: 'monitor',   chapter: '01 / CAREER',           text: 'Frame 1: Yogeshwaran is a Software Engineer at LTM, following roles at Sutherland and his Java Developer internship at Robowaves.', durationMs: 7500 },
  { focus: 'education', chapter: '02 / EDUCATION',        text: 'Frame 2: A Computer Science graduate from Panimalar Engineering College with a 9.40 CGPA, built on 91 percent HSC and 90 percent SSLC scores.', durationMs: 7800 },
  { focus: 'hologram',  chapter: '03 / ICISD’26 AI LAB',  text: 'Frame 3: His published ICISD 26 neural pipeline fuses DistilBERT and Isolation Forest to catch recruitment scams at 99.99 percent ROC-AUC.', durationMs: 8200, onEnter: 'pulseHolo' },
  { focus: 'xai',       chapter: '04 / SHAP & LIME XAI',  text: 'Frame 4: Every fraud alert is transparent—SHAP and LIME attribution vectors decompose token weights so reviewers see why a posting was flagged.', durationMs: 8200 },
  { focus: 'server',    chapter: '05 / 4 CORE SYSTEMS',   text: 'Frame 5: Four production architectures run across this bay—Explainable Scam AI, Digital Diary, Enterprise Budget Engine, and Robowaves Library OS.', durationMs: 8400 },
  { focus: 'backend',   chapter: '06 / JAVA 25 ENGINE',   text: 'Frame 6: The Java 25 and Spring Boot 3 reactor enforces strict ACID transactions across Controller, Service, and Repository tiers under 48 milliseconds.', durationMs: 8200 },
  { focus: 'security',  chapter: '07 / ZERO-XSS VAULT',   text: 'Frame 7: The FastAPI cryptographic vault locks signed JWT tokens inside HttpOnly SameSite cookies with zero XSS exposure.', durationMs: 7600 },
  { focus: 'plaque',    chapter: '08 / AWARD GALLERY',    text: 'Frame 8: Inside the gallery sit his ICISD 26 paper plaque, IIT Madras Research Park, IEEE SJCE, Hack4Purpose awards, and seven certifications.', durationMs: 8000 },
  { focus: 'contact',   chapter: '09 / CHENNAI BEACON',   text: 'Frame 9: Connect directly from the Chennai orbital beacon—copy his email, browse GitHub, or download his résumé anytime.', durationMs: 7200 },
]);
