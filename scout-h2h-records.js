/* ============================================================================
   MODULE HƯỚNG 3: SCOUT COMPARE (SO SÁNH CẦU THỦ) & H2H + KỶ Lục CLB
   - So sánh song song 2 cầu thủ (Radar 6 chỉ số, lương, tuổi, độ hợp Role hiện tại)
   - Lưu lịch sử đối đầu (H2H) thắng/hòa/thua/bàn thắng theo từng đối thủ
   - Kỷ lục CLB: trận thắng đậm nhất, chuỗi bất bại dài nhất, vua ghi bàn mọi thời đại
   ============================================================================ */

(function () {
  if (window.__SCOUT_H2H_RECORDS_LOADED__) return;
  window.__SCOUT_H2H_RECORDS_LOADED__ = true;

  let activeSub = 'compare'; // 'compare' | 'h2h' | 'records'
  let compareLeftId = null;
  let compareRightId = null;

  function ensureState() {
    if (typeof S === 'undefined' || !S || !S.clubs) return false;
    const mc = myClub();
    if (!mc) return false;

    S.h2h ??= {}; // { [oppIdOrName]: { name, p, w, d, l, gf, ga, lastResult } }
    S.clubRecords ??= {
      biggestWin: null,         // { opp, score, round, season }
      longestUnbeaten: 0,
      currentUnbeaten: 0,
      allTimeScorers: {}        // { [playerName]: { name, goals, assists } }
    };

    // Đồng bộ danh sách ghi bàn mùa hiện tại vào bảng kỷ lục mọi thời đại
    mc.players.forEach(p => {
      const key = p.name;
      if (!S.clubRecords.allTimeScorers[key]) {
        S.clubRecords.allTimeScorers[key] = { name: p.name, goals: 0, assists: 0 };
      }
    });

    if (!compareLeftId && mc.players.length) compareLeftId = mc.players[0].id;
    if (!compareRightId && (S.market || []).length) compareRightId = S.market[0].id;
    return true;
  }

  const st = document.createElement('style');
  st.textContent = `
    .cmp-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 12px; }
    .cmp-col { background: #08111f; border: 1px solid #1e3352; border-radius: 14px; padding: 14px; }
    .cmp-stat-row { display: grid; grid-template-columns: 52px 1fr 52px; gap: 8px; align-items: center; margin-bottom: 8px; font-size: 12px; }
    .cmp-bar-wrap { display: flex; height: 8px; background: #0f172a; border-radius: 99px; overflow: hidden; gap: 2px; }
    .cmp-bar-l { background: #10b981; height: 100%; }
    .cmp-bar-r { background: #fbbf24; height: 100%; }
    .rec-card { background: #08111f; border: 1px solid #1e3352; border-left: 3px solid var(--gold); border-radius: 12px; padding: 12px; }
  `;
  document.head.appendChild(st);

  function injectNav() {
    const nav = document.querySelector('.bottom-nav');
    if (!nav || nav.querySelector('[data-tab="h2h"]')) return;
    const editorBtn = nav.querySelector('[data-tab="editor"]');
    const btn = document.createElement('button');
    btn.className = 'nav-btn';
    btn.dataset.tab = 'h2h';
    btn.innerHTML = '<span>⚔️</span><span>So sánh & H2H</span>';
    btn.onclick = () => switchTab('h2h');
    nav.insertBefore(btn, editorBtn);
  }

  function findPlayerById(id) {
    const mc = myClub();
    return (
      mc.players.find(p => p.id === id) ||
      (S.market || []).find(p => p.id === id) ||
      (S.youth || []).find(p => p.id === id) ||
      mc.players[0]
    );
  }

  function getAttrs(p) {
    const o = p?.ovr || 78;
    return p?.attrs || {
      PAC: o, SHO: o - 2, PAS: o, DRI: o + 1, DEF: p?.pos === 'DEF' ? o + 3 : o - 20, PHY: o
    };
  }

  function roleFitScore(p) {
    const form = S.formation || '4-3-3';
    const slots = (typeof FORMATIONS !== 'undefined' && FORMATIONS[form]?.slots) || [];
    const matchPos = slots.some(s => s.pos === p.pos);
    let score = matchPos ? 92 : 74;
    if (p.subPos && ['LB', 'CB', 'RB', 'CDM', 'CAM', 'LW', 'RW', 'ST'].includes(p.subPos)) score += 4;
    return Math.min(99, score);
  }

  function renderCompareSub(box, mc) {
    const allCandidates = [
      ...mc.players.map(p => ({ ...p, _src: `Đội nhà (${mc.name})` })),
      ...(S.market || []).map(p => ({ ...p, _src: `Chợ CN (${p.origin || 'Châu Âu'})` })),
      ...(S.youth || []).map(p => ({ ...p, _src: 'Học viện Trẻ' }))
    ];
    const left = findPlayerById(compareLeftId);
    const right = findPlayerById(compareRightId);
    const aL = getAttrs(left);
    const aR = getAttrs(right);

    const optHtml = (selectedId) => allCandidates.map(p =>
      `<option value="${p.id}" ${p.id === selectedId ? 'selected' : ''}>${p.name} (${p.subPos || p.pos} • OVR ${p.ovr}) — ${p._src}</option>`
    ).join('');

    const metricRows = [
      ['OVR', left.ovr, right.ovr],
      ['POT', left.pot || left.ovr, right.pot || right.ovr],
      ['PAC', aL.PAC, aR.PAC],
      ['SHO', aL.SHO, aR.SHO],
      ['PAS', aL.PAS, aR.PAS],
      ['DRI', aL.DRI, aR.DRI],
      ['DEF', aL.DEF, aR.DEF],
      ['PHY', aL.PHY, aR.PHY],
      ['RoleFit', roleFitScore(left), roleFitScore(right)]
    ];

    const diffWage = +((right.wage || 0) - (left.wage || 0)).toFixed(2);
    const diffVal = +((right.value || 0) - (left.value || 0)).toFixed(1);

    box.innerHTML += `
      <div class="card" style="border-color:var(--em);">
        <div class="card-title"><span>⚖️ Scout Compare — So Sánh Song Song 2 Cầu Thủ</span></div>
        <div class="cmp-grid" style="margin-bottom:12px;">
          <div>
            <label style="font-size:11px;color:#34d399;font-weight:800;">Cầu thủ A (Xanh lá)</label>
            <select style="width:100%;margin-top:4px;" onchange="setCompareSide('L', this.value)">${optHtml(left.id)}</select>
          </div>
          <div>
            <label style="font-size:11px;color:#fbbf24;font-weight:800;">Cầu thủ B (Vàng)</label>
            <select style="width:100%;margin-top:4px;" onchange="setCompareSide('R', this.value)">${optHtml(right.id)}</select>
          </div>
        </div>

        <div class="grid g2" style="margin-bottom:12px;">
          <div class="cmp-col">
            <div style="font-weight:900;font-size:15px;color:#34d399;">${left.name}</div>
            <div style="font-size:11.5px;color:var(--muted);margin-top:2px;">${left.subPos || left.pos} • ${left.age} tuổi • Giá £${left.value}M • Lương £${left.wage}/v</div>
            <div style="font-size:11px;color:#cbd5e1;margin-top:4px;">Role sở trường: <b>${left.prefRole || 'N/A'}</b> • G+A: <b>${(left.goals||0)+(left.assists||0)}</b></div>
          </div>
          <div class="cmp-col">
            <div style="font-weight:900;font-size:15px;color:#fbbf24;">${right.name}</div>
            <div style="font-size:11.5px;color:var(--muted);margin-top:2px;">${right.subPos || right.pos} • ${right.age} tuổi • Giá £${right.value}M • Lương £${right.wage}/v</div>
            <div style="font-size:11px;color:#cbd5e1;margin-top:4px;">Role sở trường: <b>${right.prefRole || 'N/A'}</b> • G+A: <b>${(right.goals||0)+(right.assists||0)}</b></div>
          </div>
        </div>

        ${metricRows.map(([lbl, vL, vR]) => {
          const sum = Math.max(1, vL + vR);
          const pL = Math.round((vL / sum) * 100);
          return `<div class="cmp-stat-row">
            <b style="color:${vL >= vR ? '#34d399' : '#94a3b8'};text-align:right;">${vL}</b>
            <div>
              <div style="text-align:center;font-size:10.5px;color:var(--muted);margin-bottom:2px;">${lbl}</div>
              <div class="cmp-bar-wrap">
                <div class="cmp-bar-l" style="width:${pL}%;"></div>
                <div class="cmp-bar-r" style="width:${100 - pL}%;"></div>
              </div>
            </div>
            <b style="color:${vR >= vL ? '#fbbf24' : '#94a3b8'};">${vR}</b>
          </div>`;
        }).join('')}

        <div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;font-size:12px;">
          <div>Chênh lệch giá: <b>${diffVal >= 0 ? '+' : ''}£${diffVal}M</b> • Chênh lệch lương: <b>${diffWage >= 0 ? '+' : ''}£${diffWage}/vòng</b></div>
          ${(S.market || []).some(p => p.id === right.id) ? `<button class="btn-gold" onclick="openNegotiation('${right.id}')">🤝 Đàm phán mua ${right.name}</button>` : ''}
        </div>
      </div>
    `;
  }

  function renderH2HSub(box) {
    const entries = Object.values(S.h2h || {}).sort((a, b) => b.p - a.p || b.w - a.w);
    box.innerHTML += `
      <div class="card">
        <div class="card-title"><span>⚔️ Lịch Sử Đối Đầu Trực Tiếp (Head-to-Head)</span></div>
        ${entries.length ? `
          <div style="overflow-x:auto;">
            <table>
              <thead><tr><th>Đối thủ</th><th>Trận</th><th>Thắng</th><th>Hòa</th><th>Thua</th><th>Bàn (GF:GA)</th><th>Gần nhất</th></tr></thead>
              <tbody>
                ${entries.map(e => `<tr>
                  <td><b>${e.name}</b></td><td>${e.p}</td>
                  <td style="color:#34d399;font-weight:800;">${e.w}</td>
                  <td style="color:#fbbf24;">${e.d}</td>
                  <td style="color:#f87171;">${e.l}</td>
                  <td>${e.gf} : ${e.ga}</td>
                  <td><span class="badge" style="background:#152238;">${e.lastResult || '-'}</span></td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
        ` : `<div style="font-size:12px;color:var(--muted);">Chưa có dữ liệu đối đầu. Hãy đá ít nhất 1 trận để ghi nhận lịch sử H2H.</div>`}
      </div>
    `;
  }

  function renderRecordsSub(box, mc) {
    const rec = S.clubRecords || {};
    const topScorers = Object.values(rec.allTimeScorers || {})
      .sort((a, b) => b.goals - a.goals || b.assists - a.assists)
      .slice(0, 8);
    const bw = rec.biggestWin;

    box.innerHTML += `
      <div class="grid g3" style="margin-bottom:12px;">
        <div class="rec-card">
          <div style="font-size:11px;color:var(--muted);">Trận thắng đậm nhất</div>
          <div style="font-size:16px;font-weight:900;color:var(--gold);margin-top:4px;">${bw ? `${bw.score} vs ${bw.opp}` : 'Chưa có'}</div>
          <div style="font-size:11px;color:#94a3b8;margin-top:2px;">${bw ? `Mùa ${bw.season} • Vòng ${bw.round}` : 'Cần thắng cách biệt ≥ 2 bàn'}</div>
        </div>
        <div class="rec-card">
          <div style="font-size:11px;color:var(--muted);">Chuỗi bất bại dài nhất</div>
          <div class="stat-num" style="font-size:22px;font-weight:900;color:var(--em);margin-top:3px;">${rec.longestUnbeaten || 0} trận</div>
          <div style="font-size:11px;color:#94a3b8;">Hiện tại: <b>${rec.currentUnbeaten || 0} trận</b></div>
        </div>
        <div class="rec-card">
          <div style="font-size:11px;color:var(--muted);">Sân nhà & CLB</div>
          <div style="font-size:15px;font-weight:900;color:#38bdf8;margin-top:4px;">${mc.name}</div>
          <div style="font-size:11px;color:#94a3b8;">${mc.stadium}</div>
        </div>
      </div>

      <div class="card">
        <div class="card-title"><span>🏅 Bảng Vàng Ghi Bàn Mọi Thời Đại (All-Time Scorers)</span></div>
        <table>
          <thead><tr><th>#</th><th>Cầu thủ</th><th>Bàn thắng</th><th>Kiến tạo</th></tr></thead>
          <tbody>
            ${topScorers.map((s, i) => `<tr>
              <td>${i + 1}</td><td><b>${s.name}</b></td>
              <td style="color:var(--gold);font-weight:900;">${s.goals}</td>
              <td style="color:var(--em);">${s.assists}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderTab(box) {
    ensureState();
    const mc = myClub();
    box.innerHTML = `
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
        <button class="${activeSub === 'compare' ? 'btn' : 'btn-dark'}" onclick="setH2HSub('compare')">⚖️ So sánh Cầu thủ</button>
        <button class="${activeSub === 'h2h' ? 'btn-gold' : 'btn-dark'}" onclick="setH2HSub('h2h')">⚔️ Lịch sử Đối đầu (H2H)</button>
        <button class="${activeSub === 'records' ? 'btn' : 'btn-dark'}" onclick="setH2HSub('records')">🏛️ Kỷ lục CLB</button>
      </div>
    `;
    if (activeSub === 'compare') renderCompareSub(box, mc);
    else if (activeSub === 'h2h') renderH2HSub(box);
    else renderRecordsSub(box, mc);
  }

  window.setH2HSub = function (sub) { activeSub = sub; renderView(); };
  window.setCompareSide = function (side, id) {
    if (side === 'L') compareLeftId = id; else compareRightId = id;
    renderView();
  };

  // Ghi nhận H2H & Kỷ lục CLB sau mỗi trận đấu
  const prevFinish = window.finishMatch;
  window.finishMatch = function () {
    const snap = (typeof M !== 'undefined' && M) ? {
      oppId: M.task?.opp?.id || M.task?.opp?.name || 'opp',
      oppName: M.task?.opp?.name || 'Đối thủ',
      myG: M.isHome ? M.hG : M.aG,
      opG: M.isHome ? M.aG : M.hG,
      round: S?.round || 1,
      season: S?.season || 1
    } : null;

    prevFinish();
    if (!ensureState() || !snap) return;

    const h = S.h2h[snap.oppId] || { name: snap.oppName, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, lastResult: '-' };
    h.name = snap.oppName;
    h.p++; h.gf += snap.myG; h.ga += snap.opG;

    const rec = S.clubRecords;
    if (snap.myG > snap.opG) {
      h.w++; h.lastResult = `W ${snap.myG}-${snap.opG}`;
      rec.currentUnbeaten = (rec.currentUnbeaten || 0) + 1;
      rec.longestUnbeaten = Math.max(rec.longestUnbeaten || 0, rec.currentUnbeaten);
      const margin = snap.myG - snap.opG;
      const prevMargin = rec.biggestWin ? (rec.biggestWin.margin || 0) : 0;
      if (margin > prevMargin) {
        rec.biggestWin = { opp: snap.oppName, score: `${snap.myG}-${snap.opG}`, margin, round: snap.round, season: snap.season };
      }
    } else if (snap.myG < snap.opG) {
      h.l++; h.lastResult = `L ${snap.myG}-${snap.opG}`;
      rec.currentUnbeaten = 0;
    } else {
      h.d++; h.lastResult = `D ${snap.myG}-${snap.opG}`;
      rec.currentUnbeaten = 0;
    }
    S.h2h[snap.oppId] = h;

    myClub().players.forEach(p => {
      const slot = rec.allTimeScorers[p.name] || { name: p.name, goals: 0, assists: 0 };
      slot.goals = Math.max(slot.goals, p.goals || 0);
      slot.assists = Math.max(slot.assists, p.assists || 0);
      rec.allTimeScorers[p.name] = slot;
    });

    saveGame();
  };

  const prevRender = window.renderView;
  window.renderView = function () {
    ensureState();
    injectNav();
    if (currentTab === 'h2h') {
      updateHeader();
      renderTab(document.getElementById('view-container'));
      return;
    }
    prevRender();
  };

  setTimeout(() => {
    if (ensureState()) { injectNav(); renderView(); }
  }, 460);
})();