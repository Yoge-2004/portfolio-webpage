/* ==========================================================================
   workbench.js — Live Interactive Labs (JobGuard, OCR, Vault, Library, zsh)
   Drives real-time 3D reactions in MultiWorld3D via callbacks!
   ========================================================================== */

import { PROFILE, JOBGUARD_PRESETS, OCR_SAMPLES, LIBRARY_BRANCHES } from './data.js';

export function initWorkbench({
  audio,
  onToast,
  onLamp,
  onDaylight,
  onJobGuardRisk,
  onOCRChange,
  onVaultChange,
}) {
  /* 1. JobGuard v16 (Drives 3D Neural Core Color & Pulse Speed!) */
  const jgPresets = document.querySelector('#jg-presets');
  const jgIn = document.querySelector('#jg-in');
  const jgScore = document.querySelector('#jg-score');
  const jgFill = document.querySelector('#jg-fill');
  const jgVerdict = document.querySelector('#jg-verdict');
  const jgShap = document.querySelector('#jg-shap');
  const riskWords = ['urgent', 'telegram', 'wire', 'crypto', 'gift', 'registration', 'fee', '5,800', 'zero', 'immediately', 'unlimited', 'commission', 'cold-calling', 'personal'];
  const safeWords = ['spring', 'boot', 'microservices', 'salary', 'github', 'interviews', 'technical', 'java', 'python', 'fixed'];

  function analyzeJG(text) {
    const tokens = text.split(/\s+/).filter(Boolean);
    let risk = 18;
    const html = tokens.map((raw) => {
      const clean = raw.toLowerCase().replace(/[^a-z0-9,-]/g, '');
      if (riskWords.some((w) => clean.includes(w))) { risk += 14; return `<span class="tok tok-r">${raw}</span>`; }
      if (safeWords.some((w) => clean.includes(w))) { risk -= 11; return `<span class="tok tok-s">${raw}</span>`; }
      return `<span class="tok tok-n">${raw}</span>`;
    }).join('');
    risk = Math.max(2, Math.min(99, risk));
    if (jgScore) jgScore.textContent = `${risk}% Risk`;
    if (jgFill) jgFill.style.width = `${risk}%`;
    if (jgVerdict && jgFill) {
      if (risk >= 70) { jgFill.style.background = '#fb7185'; jgVerdict.className = 'tag tag--warn'; jgVerdict.textContent = 'FRAUD ALERT'; }
      else if (risk >= 35) { jgFill.style.background = '#f59e0b'; jgVerdict.className = 'tag tag--hi'; jgVerdict.textContent = 'REVIEW'; }
      else { jgFill.style.background = '#10b981'; jgVerdict.className = 'tag tag--ok'; jgVerdict.textContent = 'VERIFIED SAFE'; }
    }
    if (jgShap) jgShap.innerHTML = html;
    if (typeof onJobGuardRisk === 'function') onJobGuardRisk(risk);
  }

  if (jgPresets && jgIn) {
    jgPresets.innerHTML = JOBGUARD_PRESETS.map((p, i) =>
      `<button type="button" class="chip${i === 0 ? ' active' : ''}" data-jg-i="${i}">${p.label}</button>`
    ).join('');
    jgPresets.addEventListener('click', (e) => {
      const b = e.target.closest('[data-jg-i]');
      if (!b) return;
      audio.keyClick();
      jgPresets.querySelectorAll('.chip').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      jgIn.value = JOBGUARD_PRESETS[Number(b.dataset.jgI)].text;
      analyzeJG(jgIn.value);
    });
    jgIn.addEventListener('input', () => analyzeJG(jgIn.value));
    jgIn.value = JOBGUARD_PRESETS[0].text;
    analyzeJG(jgIn.value);
  }

  /* 2. ExpenseTracker PRO OCR (Drives 3D Brass Bar Chart Columns!) */
  const ocrPaper = document.querySelector('#ocr-paper');
  const ocrJson = document.querySelector('#ocr-json');
  const ocrScan = document.querySelector('#ocr-scan');
  function renderOCR(key) {
    const rec = OCR_SAMPLES[key] || OCR_SAMPLES.cloud;
    const rows = rec.items.map(([k, v]) => `<div style="display:flex;justify-content:space-between;gap:8px;"><span>${k}</span><strong>${v}</strong></div>`).join('');
    ocrPaper.innerHTML = `<div style="font-weight:700;margin-bottom:4px;">${rec.merchant}</div><div style="font-size:10px;opacity:0.7;margin-bottom:8px;">${rec.date}</div>${rows}<div style="border-top:1px dashed #999;margin-top:8px;padding-top:6px;display:flex;justify-content:space-between;"><strong>TOTAL</strong><strong>${rec.total}</strong></div>`;
    if (ocrScan) { ocrScan.classList.remove('scanning'); void ocrScan.offsetWidth; ocrScan.classList.add('scanning'); }
    ocrJson.textContent = JSON.stringify({ merchant: rec.merchant, category: rec.category, confidence: rec.confidence, tax_split: rec.taxSplit }, null, 2);
    if (typeof onOCRChange === 'function') onOCRChange(key);
  }
  document.querySelectorAll('[data-ocr]').forEach((btn) => btn.addEventListener('click', () => {
    audio.keyClick();
    document.querySelectorAll('[data-ocr]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    renderOCR(btn.dataset.ocr);
  }));
  if (ocrPaper) renderOCR('cloud');

  /* 3. Digital Diary Passkey Vault (Drives 3D Titanium Hardware Passkey & Lock Rings!) */
  const vDots = document.querySelector('#v-dots');
  const vStatus = document.querySelector('#v-status');
  const vBody = document.querySelector('#v-body');
  let pin = '';
  let unlocked = false;
  function renderVault() {
    vDots?.querySelectorAll('i').forEach((d, idx) => d.classList.toggle('filled', idx < pin.length));
    if (unlocked) {
      if (vStatus) { vStatus.className = 'tag tag--ok'; vStatus.textContent = 'DECRYPTED'; }
      vBody.innerHTML = `<div class="mono accent" style="font-size:11px;">ENTRY #142 · ZERO-KNOWLEDGE SESSION</div><div style="font-size:13.5px;color:#e2e8f0;line-height:1.5;">“Shipped INT8 dynamic quantization for JobGuard v16 (&lt;200ms CPU latency, 100% scam recall) and finalized ICISD’26 Paper 408.”</div>`;
    } else {
      if (vStatus) { vStatus.className = 'tag tag--hi'; vStatus.textContent = 'LOCKED'; }
      vBody.innerHTML = `<div class="mono muted" style="font-size:11px;">HTTPONLY JWT · 30-DAY DEVICE TRUST</div><div style="font-size:13.5px;color:#94a3b8;">Enter any 6 digits or click <strong>WebAuthn Passkey</strong> to unlock the 3D vault.</div>`;
    }
    if (typeof onVaultChange === 'function') onVaultChange(unlocked);
  }
  document.querySelectorAll('[data-v-key]').forEach((btn) => btn.addEventListener('click', () => {
    audio.keyClick();
    const k = btn.dataset.vKey;
    if (k === 'c') { pin = ''; unlocked = false; }
    else if (k === 'b') { pin = pin.slice(0, -1); }
    else if (pin.length < 6) {
      pin += k;
      if (pin.length === 6) { unlocked = true; audio.tone(720, 0.08, 'sine', 0.04); onToast('3D Passkey Vault unlocked via 6-digit PIN'); }
    }
    renderVault();
  }));
  document.querySelector('#v-passkey')?.addEventListener('click', () => {
    audio.tone(860, 0.09, 'sine', 0.04); pin = '••••••'; unlocked = true; renderVault(); onToast('WebAuthn Passkey verified · 3D Vault Unlocked');
  });
  document.querySelector('#v-lock')?.addEventListener('click', () => {
    audio.tone(320, 0.06, 'triangle', 0.03); pin = ''; unlocked = false; renderVault(); onToast('3D Passkey Vault locked');
  });
  if (vBody) renderVault();

  /* 4. Library OS Multi-Branch */
  const libMeta = document.querySelector('#lib-meta');
  const libBody = document.querySelector('#lib-body');
  function renderLib(key) {
    const b = LIBRARY_BRANCHES[key] || LIBRARY_BRANCHES.central;
    libMeta.innerHTML = `<span class="tag tag--hi">${b.name} (${b.code})</span><span class="tag">${b.dbMode}</span><span class="tag tag--ok">Pending Fines: ${b.pendingFines}</span>`;
    libBody.innerHTML = b.rows.map((r) => `<tr><td class="mono muted">${r[0]}</td><td style="font-weight:500;">${r[1]}</td><td class="mono" style="color:#38bdf8;">${r[2]}</td><td><span class="tag ${r[3] === 'In Stock' || r[3] === 'On Time' ? 'tag--ok' : 'tag--hi'}">${r[3]}</span></td></tr>`).join('');
  }
  document.querySelectorAll('[data-lib]').forEach((btn) => btn.addEventListener('click', () => {
    audio.keyClick();
    document.querySelectorAll('[data-lib]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    renderLib(btn.dataset.lib);
  }));
  if (libBody) renderLib('central');

  /* 5. Live zsh Terminal */
  const tOut = document.querySelector('#wb-term-out');
  const tIn = document.querySelector('#wb-term-in');
  function tLine(html, cls = 't-dim') {
    const d = document.createElement('div'); d.className = cls; d.innerHTML = html;
    tOut.appendChild(d); tOut.scrollTop = tOut.scrollHeight;
  }
  function runCmd(raw) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    tLine(`$ ~ ${raw}`, 't-cmd');
    if (cmd === 'help') tLine('Commands: whoami · career · projects · paper · skills · contact · lamp · daylight · clear', 't-hi');
    else if (cmd === 'whoami') tLine(`${PROFILE.name} — Software Engineer @ LTM · B.E. CSE (9.40 CGPA) · Chennai`, 't-ok');
    else if (cmd === 'career') {
      tLine('• LTM — Software Engineer (Oct 2026 – Present)', 't-ok');
      tLine('• Sutherland — Customer Support Associate (Non-Voice Process) (May – Oct 2026)');
      tLine('• Robowaves — Java Developer Intern (Jun – Aug 2025)');
    } else if (cmd === 'projects') {
      tLine('1. JobGuard v16.0.0 — 98.45% Acc · 0.9942 ROC-AUC · 100% Scam Recall · <200ms', 't-ok');
      tLine('2. ExpenseTracker PRO v1.0.13 — Java 27 + Spring Boot 4.1.2 + FastAPI + 1,425+ Tests');
      tLine('3. Digital Diary — FastAPI + Vanilla JS + HttpOnly JWT + WebAuthn Passkeys');
      tLine('4. Library OS v3.4.0 — Java 26 + JavaFX 26 Multi-Branch Isolation');
    } else if (cmd === 'paper') tLine('ICISD’26 SRM Vadapalani (Apr 2026) — Paper ID: ICISD26-408', 't-hi');
    else if (cmd === 'skills') tLine('Java 27 · Spring Boot 4 · JavaFX 26 · Python 3.14 · FastAPI · PyTorch · SHAP/LIME · PostgreSQL · Docker · Three.js');
    else if (cmd === 'contact') tLine(`Email: ${PROFILE.email} · GitHub: ${PROFILE.github}`, 't-ok');
    else if (cmd === 'lamp') { onLamp(); tLine('Toggled 3D Studio Lighting.', 't-hi'); }
    else if (cmd === 'daylight') { onDaylight(); tLine('Switched 3D World Atmosphere.', 't-hi'); }
    else if (cmd === 'clear') tOut.innerHTML = '';
    else tLine(`zsh: command not found: ${raw}. Type "help".`, 't-dim');
  }
  if (tOut && tIn) {
    tLine('YogeshOS zsh 5.9 — Connected to 6-World 3D Studio. Type "help" or tap a chip below.', 't-ok');
    tIn.addEventListener('keydown', (e) => {
      audio.keyClick();
      if (e.key === 'Enter') { runCmd(tIn.value); tIn.value = ''; }
    });
    document.querySelectorAll('[data-tcmd]').forEach((b) => b.addEventListener('click', () => {
      audio.keyClick(); runCmd(b.dataset.tcmd); tIn.focus();
    }));
  }
}
