/**
 * 澄語學苑 · LUMINA NLP — 我的成長歷程（個案可視覺化紀錄模組）
 * Supports full CRUD, localStorage persistence, live SVG trend & technique charts,
 * filtering, and JSON export/import backup.
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'lumina_nlp_cases_v1';

  const NLP_TECHNIQUES = [
    '親和感建立 (Rapport)',
    '次感元調整 (Submodalities)',
    '心錨設定 (Anchoring)',
    '後設模式提問 (Meta Model)',
    '換框法 (Reframing)',
    '時間線療癒 (Time Line)',
    '內在整合 (Parts Integration)',
    '米爾頓隱喻 (Metaphor)'
  ];

  const SEED_CASES = [
    {
      id: 'case-101',
      code: '#C-001',
      date: '2026-09-12',
      theme: '職場壓力與焦慮',
      duration: 60,
      beforeScore: 3.5,
      afterScore: 7.0,
      confidence: 6.5,
      techniques: ['親和感建立 (Rapport)', '後設模式提問 (Meta Model)'],
      summary: '案主面對跨部門簡報容易呼吸急促。透過後設模式釐清「大家都會批評我」背後的假設，情緒張力明顯降溫。',
      reflection: '第一次完整帶完 60 分鐘晤談，發現放慢語速與呼吸同頻，比急著套用技巧更能讓案主安心。'
    },
    {
      id: 'case-102',
      code: '#C-002',
      date: '2026-09-26',
      theme: '人際溝通與界線',
      duration: 75,
      beforeScore: 4.0,
      afterScore: 7.5,
      confidence: 7.2,
      techniques: ['換框法 (Reframing)', '親和感建立 (Rapport)'],
      summary: '陪伴案主重新看見「拒絕別人」並非自私，而是對彼此關係誠實的保護。案主當場練習了新的回應句型。',
      reflection: '在意義換框的時機拿捏得更順暢，留意到案主眼動方向轉向視覺建構時，表情隨之放鬆。'
    },
    {
      id: 'case-103',
      code: '#C-003',
      date: '2026-10-10',
      theme: '情緒與內在信念',
      duration: 90,
      beforeScore: 3.0,
      afterScore: 8.0,
      confidence: 7.8,
      techniques: ['次感元調整 (Submodalities)', '心錨設定 (Anchoring)'],
      summary: '將過往失敗回憶的視覺畫面推遠、調暗並加上外框，並疊加三次「篤定平靜」資源心錨。',
      reflection: '次感元調整的效果超乎預期！未來引導時可以更細緻確認案主的聽覺與體感次感元。'
    },
    {
      id: 'case-104',
      code: '#C-004',
      date: '2026-10-25',
      theme: '職涯方向抉擇',
      duration: 75,
      beforeScore: 4.5,
      afterScore: 8.5,
      confidence: 8.2,
      techniques: ['內在整合 (Parts Integration)', '後設模式提問 (Meta Model)'],
      summary: '處理案主「渴望穩定」與「想創業突破」兩個內在聲音的拉扯，找出共同的高層次正向意圖：自主與安全感。',
      reflection: '帶完雙手內在整合後，案主流下釋放的眼淚。深刻體會「每個行為背後都有正向意圖」的溫柔力量。'
    },
    {
      id: 'case-105',
      code: '#C-005',
      date: '2026-11-11',
      theme: '情緒與內在信念',
      duration: 90,
      beforeScore: 4.0,
      afterScore: 8.8,
      confidence: 8.6,
      techniques: ['時間線療癒 (Time Line)', '心錨設定 (Anchoring)', '米爾頓隱喻 (Metaphor)'],
      summary: '引導案主站在時間線上方回望早年自我懷疑事件，汲取成長資源並重設未來 6 個月的自我畫面。',
      reflection: '自己在引導隱喻時的聲調穩定許多，能夠自然停頓留白，讓案主的潛意識自行完成連結。'
    },
    {
      id: 'case-106',
      code: '#C-006',
      date: '2026-11-29',
      theme: '親密關係對話',
      duration: 60,
      beforeScore: 5.0,
      afterScore: 9.2,
      confidence: 9.0,
      techniques: ['換框法 (Reframing)', '次感元調整 (Submodalities)', '親和感建立 (Rapport)'],
      summary: '運用感知位置（第一、二、三位置）與換框法，協助案主跳脫爭執情緒，看懂伴侶背後的擔憂與需求。',
      reflection: '來到第 6 次完整紀錄，整體引導節奏已從「想步驟」自然進入「貼著案主狀態走」的心流。'
    }
  ];

  let cases = [];
  let activeFilter = 'all';
  let editingId = null;

  function loadCases() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_CASES));
    return JSON.parse(JSON.stringify(SEED_CASES));
  }

  function saveCases() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cases));
  }

  function getSortedCases(asc = true) {
    return [...cases].sort((a, b) => {
      const diff = new Date(a.date) - new Date(b.date);
      return asc ? diff : -diff;
    });
  }

  /* ------------------------------------------------------------------------
     KPI Summary Strip
     ------------------------------------------------------------------------ */
  function renderKPIs() {
    const countEl = document.getElementById('kpi-total-cases');
    const hoursEl = document.getElementById('kpi-total-hours');
    const shiftEl = document.getElementById('kpi-avg-shift');
    const topTechEl = document.getElementById('kpi-top-tech');

    const total = cases.length;
    const totalMins = cases.reduce((sum, c) => sum + Number(c.duration || 0), 0);
    const avgShift = total
      ? cases.reduce((sum, c) => sum + (Number(c.afterScore) - Number(c.beforeScore)), 0) / total
      : 0;

    const techCounts = {};
    cases.forEach((c) => {
      (c.techniques || []).forEach((t) => {
        techCounts[t] = (techCounts[t] || 0) + 1;
      });
    });

    const topTechEntry = Object.entries(techCounts).sort((a, b) => b[1] - a[1])[0];
    const topTechLabel = topTechEntry ? topTechEntry[0].split(' ')[0] : '尚無紀錄';

    if (countEl) countEl.textContent = `${total} 次`;
    if (hoursEl) hoursEl.textContent = `${(totalMins / 60).toFixed(1)} 小時`;
    if (shiftEl) shiftEl.textContent = `+${avgShift.toFixed(1)} 分`;
    if (topTechEl) topTechEl.textContent = topTechLabel;
  }

  /* ------------------------------------------------------------------------
     SVG Smooth Growth Trend Chart
     ------------------------------------------------------------------------ */
  function renderTrendChart() {
    const wrap = document.getElementById('trend-chart-wrap');
    if (!wrap) return;

    const data = getSortedCases(true);
    if (!data.length) {
      wrap.innerHTML = '<p style="color:var(--ink-muted); font-size:0.92rem;">新增第一筆個案紀錄後，這裡將自動繪製您的成長趨勢圖。</p>';
      return;
    }

    const W = 680;
    const H = 270;
    const pad = { top: 24, right: 26, bottom: 42, left: 38 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const xFor = (i) => {
      if (data.length === 1) return pad.left + plotW / 2;
      return pad.left + (i / (data.length - 1)) * plotW;
    };
    const yFor = (val) => pad.top + plotH - (Math.max(0, Math.min(10, val)) / 10) * plotH;

    const buildPath = (key) =>
      data
        .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xFor(i).toFixed(1)} ${yFor(d[key]).toFixed(1)}`)
        .join(' ');

    const afterPath = buildPath('afterScore');
    const beforePath = buildPath('beforeScore');
    const confPath = buildPath('confidence');

    const areaPath =
      data.length > 1
        ? `${afterPath} L ${xFor(data.length - 1).toFixed(1)} ${(pad.top + plotH).toFixed(1)} L ${xFor(0).toFixed(1)} ${(pad.top + plotH).toFixed(1)} Z`
        : '';

    const gridLines = [2, 4, 6, 8, 10]
      .map((v) => {
        const y = yFor(v).toFixed(1);
        return `
          <line x1="${pad.left}" y1="${y}" x2="${W - pad.right}" y2="${y}" stroke="rgba(28,37,33,0.08)" stroke-dasharray="3 4"/>
          <text x="${pad.left - 10}" y="${Number(y) + 4}" text-anchor="end" fill="#7F8782" font-size="11">${v}</text>
        `;
      })
      .join('');

    const xLabels = data
      .map((d, i) => {
        const x = xFor(i).toFixed(1);
        const shortDate = d.date.slice(5).replace('-', '/');
        return `
          <text x="${x}" y="${H - 14}" text-anchor="middle" fill="#56615C" font-size="11">${d.code}</text>
          <text x="${x}" y="${H - 1}" text-anchor="middle" fill="#7F8782" font-size="10">${shortDate}</text>
        `;
      })
      .join('');

    const dots = data
      .map((d, i) => {
        const x = xFor(i).toFixed(1);
        const yAfter = yFor(d.afterScore).toFixed(1);
        const yBefore = yFor(d.beforeScore).toFixed(1);
        const yConf = yFor(d.confidence).toFixed(1);
        return `
          <g class="chart-point">
            <line x1="${x}" y1="${yBefore}" x2="${x}" y2="${yAfter}" stroke="rgba(45,79,67,0.22)" stroke-width="2"/>
            <circle cx="${x}" cy="${yBefore}" r="4" fill="#FCFBF8" stroke="#9AA39E" stroke-width="2">
              <title>${d.code} 會談前狀態：${d.beforeScore} 分</title>
            </circle>
            <circle cx="${x}" cy="${yConf}" r="4" fill="#B86B43">
              <title>${d.code} 引導者自信度：${d.confidence} 分</title>
            </circle>
            <circle cx="${x}" cy="${yAfter}" r="5.5" fill="#2D4F43" stroke="#FCFBF8" stroke-width="2">
              <title>${d.code} (${d.date}) 會談後狀態：${d.afterScore} 分（+${(d.afterScore - d.beforeScore).toFixed(1)}）</title>
            </circle>
          </g>
        `;
      })
      .join('');

    wrap.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" width="100%" height="auto" role="img" aria-label="個案狀態轉變與引導者自信度趨勢圖">
        <defs>
          <linearGradient id="pineArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2D4F43" stop-opacity="0.18"/>
            <stop offset="100%" stop-color="#2D4F43" stop-opacity="0.01"/>
          </linearGradient>
        </defs>
        ${gridLines}
        ${areaPath ? `<path d="${areaPath}" fill="url(#pineArea)"/>` : ''}
        <path d="${beforePath}" fill="none" stroke="#9AA39E" stroke-width="1.8" stroke-dasharray="5 5"/>
        <path d="${confPath}" fill="none" stroke="#B86B43" stroke-width="2" stroke-linecap="round"/>
        <path d="${afterPath}" fill="none" stroke="#2D4F43" stroke-width="2.6" stroke-linecap="round"/>
        ${dots}
        ${xLabels}
      </svg>
    `;
  }

  /* ------------------------------------------------------------------------
     Technique Distribution Bars
     ------------------------------------------------------------------------ */
  function renderTechniqueChart() {
    const wrap = document.getElementById('tech-chart-wrap');
    if (!wrap) return;

    const counts = {};
    cases.forEach((c) => {
      (c.techniques || []).forEach((t) => {
        counts[t] = (counts[t] || 0) + 1;
      });
    });

    const sorted = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    if (!sorted.length) {
      wrap.innerHTML = '<p style="color:var(--ink-muted); font-size:0.92rem;">尚未記錄任何 NLP 技巧。</p>';
      return;
    }

    const maxCount = sorted[0][1] || 1;

    wrap.innerHTML = `
      <div class="tech-bars">
        ${sorted
          .map(([name, count]) => {
            const pct = Math.round((count / maxCount) * 100);
            return `
              <div class="tech-bar-row">
                <div class="tech-bar-row__meta">
                  <span class="tech-bar-row__name">${name}</span>
                  <span class="tech-bar-row__count">${count} 次</span>
                </div>
                <div class="tech-bar-track">
                  <div class="tech-bar-fill" style="width:${pct}%"></div>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    `;
  }

  /* ------------------------------------------------------------------------
     Visual Case Timeline
     ------------------------------------------------------------------------ */
  function renderTimeline() {
    const container = document.getElementById('case-timeline');
    if (!container) return;

    const list = getSortedCases(false).filter((c) => {
      if (activeFilter === 'all') return true;
      return c.theme === activeFilter || (c.techniques || []).some((t) => t.includes(activeFilter));
    });

    if (!list.length) {
      container.innerHTML = `
        <div class="card" style="text-align:center; padding:48px 24px;">
          <p style="color:var(--ink-secondary); margin-bottom:16px;">目前篩選條件下尚無個案紀錄。</p>
          <button type="button" class="btn btn--outline btn--sm" id="reset-filter-btn">顯示全部紀錄</button>
        </div>
      `;
      const resetBtn = document.getElementById('reset-filter-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          activeFilter = 'all';
          document.querySelectorAll('[data-case-filter]').forEach((b) => {
            b.classList.toggle('is-active', b.getAttribute('data-case-filter') === 'all');
          });
          renderTimeline();
        });
      }
      return;
    }

    container.innerHTML = list
      .map((c) => {
        const delta = (Number(c.afterScore) - Number(c.beforeScore)).toFixed(1);
        const deltaSign = Number(delta) >= 0 ? `+${delta}` : delta;
        return `
          <article class="case-entry" data-case-id="${c.id}">
            <div class="case-entry__top">
              <div class="case-entry__id">
                <span class="case-entry__code">${escapeHtml(c.code)}</span>
                <span>${escapeHtml(c.date)}</span>
                <span>·</span>
                <span>${Number(c.duration)} 分鐘</span>
                <span class="badge badge--neutral">${escapeHtml(c.theme)}</span>
              </div>
              <div class="case-entry__shift" title="案主會談前後內在狀態評分（滿分 10 分）">
                <span>狀態變化：${c.beforeScore} → ${c.afterScore}</span>
                <span class="case-entry__delta">(${deltaSign})</span>
                <span style="color:var(--ink-muted);">· 自信 ${c.confidence}/10</span>
              </div>
            </div>

            <h3 class="case-entry__title">${escapeHtml(c.theme)} — 個案突破摘要</h3>
            <p class="case-entry__notes">${escapeHtml(c.summary)}</p>

            ${
              c.reflection
                ? `<div class="case-entry__reflection"><strong>引導者自我覺察：</strong>${escapeHtml(c.reflection)}</div>`
                : ''
            }

            <div class="case-entry__foot">
              <div class="tag-list">
                ${(c.techniques || [])
                  .map((t) => `<span class="badge">${escapeHtml(t)}</span>`)
                  .join('')}
              </div>
              <div class="case-actions">
                <button type="button" class="icon-btn" data-edit-case="${c.id}">編輯</button>
                <button type="button" class="icon-btn icon-btn--danger" data-delete-case="${c.id}">刪除</button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    container.querySelectorAll('[data-edit-case]').forEach((btn) => {
      btn.addEventListener('click', () => openCaseForm(btn.getAttribute('data-edit-case')));
    });

    container.querySelectorAll('[data-delete-case]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-delete-case');
        const target = cases.find((c) => c.id === id);
        if (!target) return;
        if (window.confirm(`確定要刪除個案紀錄 ${target.code}（${target.date}）嗎？`)) {
          cases = cases.filter((c) => c.id !== id);
          saveCases();
          renderAll();
          if (window.showToast) window.showToast(`已刪除個案紀錄 ${target.code}`);
        }
      });
    });
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderAll() {
    renderKPIs();
    renderTrendChart();
    renderTechniqueChart();
    renderTimeline();
  }

  /* ------------------------------------------------------------------------
     Add / Edit Case Modal Form
     ------------------------------------------------------------------------ */
  function initFormControls() {
    const chipContainer = document.getElementById('technique-chips');
    if (chipContainer) {
      chipContainer.innerHTML = NLP_TECHNIQUES.map(
        (tech) => `<button type="button" class="chip-toggle" data-tech="${tech}">${tech}</button>`
      ).join('');

      chipContainer.querySelectorAll('.chip-toggle').forEach((chip) => {
        chip.addEventListener('click', () => {
          chip.classList.toggle('is-selected');
        });
      });
    }

    // Live range value displays
    [
      ['case-before', 'case-before-val'],
      ['case-after', 'case-after-val'],
      ['case-confidence', 'case-confidence-val']
    ].forEach(([inputId, valId]) => {
      const input = document.getElementById(inputId);
      const valEl = document.getElementById(valId);
      if (input && valEl) {
        input.addEventListener('input', () => {
          valEl.textContent = input.value;
        });
      }
    });
  }

  function openCaseForm(caseId = null) {
    const modal = document.getElementById('case-form-modal');
    const titleEl = document.getElementById('case-modal-title');
    const form = document.getElementById('case-record-form');
    if (!modal || !form) return;

    editingId = caseId;
    const existing = caseId ? cases.find((c) => c.id === caseId) : null;

    if (titleEl) {
      titleEl.textContent = existing ? `編輯個案紀錄 ${existing.code}` : '新增個案成長紀錄';
    }

    const nextNum = String(cases.length + 1).padStart(3, '0');
    const today = new Date().toISOString().slice(0, 10);

    document.getElementById('case-code').value = existing ? existing.code : `#C-${nextNum}`;
    document.getElementById('case-date').value = existing ? existing.date : today;
    document.getElementById('case-theme').value = existing ? existing.theme : '情緒與內在信念';
    document.getElementById('case-duration').value = existing ? existing.duration : 60;

    const beforeVal = existing ? existing.beforeScore : 4;
    const afterVal = existing ? existing.afterScore : 8;
    const confVal = existing ? existing.confidence : 8;

    document.getElementById('case-before').value = beforeVal;
    document.getElementById('case-before-val').textContent = beforeVal;
    document.getElementById('case-after').value = afterVal;
    document.getElementById('case-after-val').textContent = afterVal;
    document.getElementById('case-confidence').value = confVal;
    document.getElementById('case-confidence-val').textContent = confVal;

    document.getElementById('case-summary').value = existing ? existing.summary : '';
    document.getElementById('case-reflection').value = existing ? existing.reflection : '';

    const selectedTechs = new Set(existing ? existing.techniques : ['親和感建立 (Rapport)']);
    document.querySelectorAll('#technique-chips .chip-toggle').forEach((chip) => {
      chip.classList.toggle('is-selected', selectedTechs.has(chip.getAttribute('data-tech')));
    });

    if (window.openModal) window.openModal(modal);
  }

  function initEvents() {
    const newCaseBtn = document.getElementById('open-new-case-btn');
    if (newCaseBtn) {
      newCaseBtn.addEventListener('click', () => openCaseForm(null));
    }

    const form = document.getElementById('case-record-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const selectedTechs = Array.from(
          document.querySelectorAll('#technique-chips .chip-toggle.is-selected')
        ).map((el) => el.getAttribute('data-tech'));

        if (!selectedTechs.length) {
          if (window.showToast) window.showToast('請至少選擇一項本次運用的 NLP 技巧。');
          return;
        }

        const record = {
          id: editingId || `case-${Date.now()}`,
          code: document.getElementById('case-code').value.trim() || `#C-${cases.length + 1}`,
          date: document.getElementById('case-date').value,
          theme: document.getElementById('case-theme').value,
          duration: Number(document.getElementById('case-duration').value) || 60,
          beforeScore: Number(document.getElementById('case-before').value),
          afterScore: Number(document.getElementById('case-after').value),
          confidence: Number(document.getElementById('case-confidence').value),
          techniques: selectedTechs,
          summary: document.getElementById('case-summary').value.trim(),
          reflection: document.getElementById('case-reflection').value.trim()
        };

        if (editingId) {
          cases = cases.map((c) => (c.id === editingId ? record : c));
          if (window.showToast) window.showToast(`已更新個案紀錄 ${record.code}，視覺化圖表已同步更新！`);
        } else {
          cases.push(record);
          if (window.showToast) window.showToast(`已新增個案紀錄 ${record.code}，圖表與時間軸已即時更新！`);
        }

        saveCases();
        renderAll();
        if (window.closeModal) window.closeModal(document.getElementById('case-form-modal'));
      });
    }

    // Filters
    document.querySelectorAll('[data-case-filter]').forEach((tab) => {
      tab.addEventListener('click', () => {
        activeFilter = tab.getAttribute('data-case-filter');
        document.querySelectorAll('[data-case-filter]').forEach((t) => t.classList.remove('is-active'));
        tab.classList.add('is-active');
        renderTimeline();
      });
    });

    // Export JSON Backup
    const exportBtn = document.getElementById('export-cases-btn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(cases, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `lumina-nlp-growth-records-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        if (window.showToast) window.showToast('已匯出您的個案成長紀錄備份檔（JSON）。');
      });
    }

    // Import JSON Backup
    const importInput = document.getElementById('import-cases-input');
    if (importInput) {
      importInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result));
            if (!Array.isArray(parsed)) throw new Error('Invalid format');
            cases = parsed;
            saveCases();
            renderAll();
            if (window.showToast) window.showToast(`成功匯入 ${cases.length} 筆個案紀錄！`);
          } catch (_) {
            if (window.showToast) window.showToast('匯入失敗：檔案格式不正確。');
          }
        };
        reader.readAsText(file);
        importInput.value = '';
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!document.getElementById('case-timeline')) return;
    cases = loadCases();
    initFormControls();
    initEvents();
    renderAll();
  });
})();
