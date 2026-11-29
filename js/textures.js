/* ==========================================================================
   textures.js — Procedural Studio Textures Factory (Wood, Plaque, Phone, Monitor)
   ========================================================================== */

export function createWoodTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#2d231c';
  ctx.fillRect(0, 0, 512, 256);
  for (let y = 0; y < 256; y += 2) {
    const n = Math.sin(y * 0.14) * 8 + Math.sin(y * 0.04) * 12;
    const v = Math.max(0, Math.min(255, Math.round(42 + n)));
    ctx.fillStyle = `rgb(${v + 12}, ${v + 2}, ${Math.max(12, v - 8)})`;
    ctx.fillRect(0, y, 512, 2);
  }
  ctx.strokeStyle = 'rgba(18, 12, 8, 0.22)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 18; i++) {
    ctx.beginPath();
    const by = i * 15;
    ctx.moveTo(0, by);
    ctx.bezierCurveTo(170, by + Math.sin(i) * 8, 340, by - Math.cos(i) * 8, 512, by);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createPlaqueTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = 384; c.height = 480;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#111520';
  ctx.fillRect(0, 0, 384, 480);
  ctx.strokeStyle = '#e8c27a';
  ctx.lineWidth = 6; ctx.strokeRect(18, 18, 348, 444);
  ctx.lineWidth = 1.5; ctx.strokeRect(30, 30, 324, 420);

  ctx.fillStyle = 'rgba(232, 194, 122, 0.18)';
  ctx.beginPath(); ctx.arc(192, 118, 44, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e8c27a'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(192, 118, 36, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#e8c27a'; ctx.font = '700 18px monospace'; ctx.textAlign = 'center';
  ctx.fillText('ICISD’26', 192, 124);

  ctx.fillStyle = '#f5f3ef'; ctx.font = '700 22px sans-serif';
  ctx.fillText('PUBLISHED RESEARCH', 192, 206);
  ctx.fillStyle = '#e8c27a'; ctx.font = '600 16px monospace';
  ctx.fillText('PAPER ICISD26-408', 192, 238);
  ctx.fillStyle = '#cbd5e1'; ctx.font = '500 14px sans-serif';
  ctx.fillText('Fake Job & Recruitment Scam', 192, 286);
  ctx.fillText('Detection via DistilBERT', 192, 308);
  ctx.fillText('& Isolation Forest', 192, 330);
  ctx.fillStyle = '#34d399'; ctx.font = '700 18px monospace';
  ctx.fillText('99.99% ROC-AUC', 192, 378);
  ctx.fillStyle = '#94a3b8'; ctx.font = '500 12px monospace';
  ctx.fillText('SRM VADAPALANI · APR 2026', 192, 418);
  return new THREE.CanvasTexture(c);
}

export function createPhoneTexture(THREE, getBattery) {
  const c = document.createElement('canvas');
  c.width = 200; c.height = 380;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);

  function draw() {
    const grad = ctx.createLinearGradient(0, 0, 200, 380);
    grad.addColorStop(0, '#0f172a'); grad.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 200, 380);
    ctx.fillStyle = '#94a3b8'; ctx.font = '600 13px monospace'; ctx.textAlign = 'center';
    ctx.fillText('BAT ' + (getBattery ? getBattery() : '98% ⚡'), 100, 52);
    ctx.fillStyle = '#ffffff'; ctx.font = '700 42px sans-serif';
    ctx.fillText('LTM', 100, 122);
    ctx.fillStyle = '#38bdf8'; ctx.font = '600 14px monospace';
    ctx.fillText('CHENNAI · IST', 100, 154);
    ctx.fillStyle = 'rgba(52, 211, 153, 0.2)'; ctx.fillRect(24, 210, 152, 54);
    ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2; ctx.strokeRect(24, 210, 152, 54);
    ctx.fillStyle = '#34d399'; ctx.font = '700 13px monospace';
    ctx.fillText('TAP TO CONTACT', 100, 242);
    tex.needsUpdate = true;
  }
  draw();
  return { tex, draw };
}

export function createMonitorTexture(THREE, state) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 460;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.minFilter = THREE.LinearFilter;
  const drops = Array.from({ length: 42 }, () => Math.random() * 20);

  function draw(t) {
    ctx.fillStyle = '#080b13';
    ctx.fillRect(0, 0, c.width, c.height);

    ctx.fillStyle = '#111624';
    ctx.fillRect(0, 0, c.width, 42);
    ['#fb7185', '#f59e0b', '#34d399'].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(24 + i * 20, 21, 5.5, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = '#94a3b8'; ctx.font = '600 13px monospace';
    ctx.fillText('YOGESHWARAN.STUDIO // LTM · 9.40', 92, 26);

    const tabs = [['ide', 'IDE', 640], ['terminal', 'TERMINAL', 740], ['matrix', 'MATRIX', 875]];
    tabs.forEach(([id, label, tx]) => {
      const on = state.screenMode === id;
      ctx.fillStyle = on ? '#f59e0b' : 'rgba(255,255,255,0.08)';
      ctx.fillRect(tx, 8, id === 'terminal' ? 122 : 90, 26);
      ctx.fillStyle = on ? '#080b13' : '#cbd5e1';
      ctx.font = '700 13px monospace';
      ctx.fillText(label, tx + 16, 26);
    });

    if (state.screenMode === 'ide') {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.07)';
      for (let x = 0; x < c.width; x += 48) { ctx.beginPath(); ctx.moveTo(x, 42); ctx.lineTo(x, c.height); ctx.stroke(); }
      for (let y = 42; y < c.height; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(c.width, y); ctx.stroke(); }

      const lines = [
        ['const', ' engineer = "Yogeshwaran Muthuraman";'],
        ['role ', '  => "Software Engineer @ LTM (Oct 2026–Present)";'],
        ['prev ', '  => ["Sutherland (May–Oct 2026)", "Robowaves"];'],
        ['paper', '  => "ICISD’26 · Fake Job Detection (99.99% AUC)";'],
        ['stack', '  => ["Java 25", "Spring Boot", "FastAPI", "DistilBERT"];'],
      ];
      ctx.font = '500 17px monospace';
      lines.forEach(([k, v], i) => {
        const y = 94 + i * 36;
        ctx.fillStyle = '#f59e0b'; ctx.fillText(k, 34, y);
        ctx.fillStyle = '#e2e8f0'; ctx.fillText(v, 96, y);
      });

      const amp = 26 + state.waveSpike * 42;
      ctx.strokeStyle = state.waveSpike > 0.1 ? '#fb7185' : '#38bdf8';
      ctx.lineWidth = 3 + state.waveSpike * 2;
      ctx.beginPath();
      for (let x = 34; x < 990; x += 6) {
        const y = 355 + Math.sin(x * 0.018 + t * (3.4 + state.waveSpike * 5)) * amp + Math.cos(x * 0.042 - t * 2.2) * 14;
        if (x === 34) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.strokeStyle = 'rgba(245, 158, 11, 0.78)'; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 34; x < 990; x += 6) {
        const y = 355 + Math.sin(x * 0.025 - t * 2.6) * 18;
        if (x === 34) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.fillStyle = state.modelPing > 0.05 ? 'rgba(52, 211, 153, 0.36)' : 'rgba(52, 211, 153, 0.14)';
      ctx.fillRect(760, 72, 226, 150);
      ctx.strokeStyle = state.modelPing > 0.05 ? '#ffffff' : '#34d399';
      ctx.lineWidth = 2; ctx.strokeRect(760, 72, 226, 150);
      ctx.fillStyle = '#34d399'; ctx.font = '700 14px monospace';
      ctx.fillText(state.modelPing > 0.05 ? '● INFERENCE PING OK' : '● MODEL STATUS: LIVE', 780, 102);
      ctx.fillStyle = '#ffffff'; ctx.font = '700 38px sans-serif'; ctx.fillText('99.99%', 780, 156);
      ctx.fillStyle = '#94a3b8'; ctx.font = '500 14px monospace'; ctx.fillText('ROC-AUC · DISTILBERT', 780, 190);
    } else if (state.screenMode === 'terminal') {
      ctx.font = '500 18px monospace';
      state.termHistory.slice(-9).forEach((ln, i) => {
        ctx.fillStyle = ln.startsWith('>') ? '#f59e0b' : '#cbd5e1';
        ctx.fillText(ln, 34, 88 + i * 32);
      });
      const blink = Math.floor(t * 2.2) % 2 === 0 ? '█' : '';
      ctx.fillStyle = '#34d399';
      ctx.fillText(`> yoge@ltm-studio:~$ ${state.typedBuffer}${blink}`, 34, 405);
      ctx.fillStyle = '#64748b'; ctx.font = '500 13px monospace';
      ctx.fillText('TIP: Type on your keyboard or tap quick commands (career, cgpa, projects)', 34, 440);
    } else {
      ctx.font = '600 16px monospace';
      for (let i = 0; i < drops.length; i++) {
        drops[i] = (drops[i] + 0.45) % 22;
        const x = 22 + i * 24;
        for (let j = 0; j < 7; j++) {
          const y = 64 + ((drops[i] - j + 22) % 22) * 19;
          ctx.fillStyle = j === 0 ? '#ffffff' : `rgba(56, 189, 248, ${(1 - j / 7) * 0.7})`;
          ctx.fillText('01YM940ICISD'[Math.floor((i * 7 + j + t * 8) % 12)], x, y);
        }
      }
    }

    if (state.monCursorX >= 0 && state.monCursorY >= 0) {
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.65)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(state.monCursorX, state.monCursorY, 12, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath(); ctx.arc(state.monCursorX, state.monCursorY, 3, 0, Math.PI * 2); ctx.fill();
    }
    tex.needsUpdate = true;
  }
  draw(0);
  return { tex, draw };
}
