/* ==========================================================================
   MODULE GIAO DIỆN ĐỘNG NEXT-GEN UI/UX
   ========================================================================== */
(function () {
  if (window.__UI_NEXTGEN_LOADED__) return;
  window.__UI_NEXTGEN_LOADED__ = true;

  // 1. KÍCH HOẠT SIDEBAR DESKTOP + THEME ĐÃ LƯU
  document.body.classList.add('has-sidebar');
  const savedTheme = localStorage.getItem('hlv_ui_theme') || 'default';
  if (savedTheme !== 'default') document.body.classList.add(savedTheme);

  // 2. CHÈN THANH TIN CHẠY SKY SPORTS TICKER & HIỆU ỨNG GOAL OVERLAY
  function mountGlobalShell() {
    const mainApp = document.getElementById('main-app');
    const topbar = document.querySelector('.topbar');
    if (mainApp && topbar && !document.getElementById('sky-ticker-bar')) {
      const ticker = document.createElement('div');
      ticker.id = 'sky-ticker-bar';
      ticker.innerHTML = `
        <div class="ticker-badge">⚡ SKY SPORTS LIVE</div>
        <div class="ticker-track" id="sky-ticker-text">Chào mừng đến với HLV Bóng Đá Pro: Ngoại Hạng Anh Ultimate Edition!</div>
      `;
      topbar.insertAdjacentElement('afterend', ticker);

      // Chèn bộ nút đổi 3 Chủ đề màu ngay trên Topbar
      const rightCluster = topbar.children[1];
      if (rightCluster && !document.getElementById('theme-picker-wrap')) {
        const tp = document.createElement('div');
        tp.id = 'theme-picker-wrap';
        tp.style.cssText = 'display:flex;align-items:center;gap:5px;background:#08101d;padding:4px 8px;border-radius:99px;border:1px solid #1f314d;';
        tp.innerHTML = `
          <span title="Giao diện Emerald & Gold" class="theme-dot" style="background:linear-gradient(135deg,#10b981,#fbbf24)" onclick="setUITheme('default')"></span>
          <span title="Giao diện Ngoại Hạng Anh (Tím & Hồng)" class="theme-dot" style="background:linear-gradient(135deg,#37003c,#00ff85)" onclick="setUITheme('theme-pl')"></span>
          <span title="Giao diện Đêm Champions League" class="theme-dot" style="background:linear-gradient(135deg,#1d4ed8,#38bdf8)" onclick="setUITheme('theme-ucl')"></span>
        `;
        rightCluster.prepend(tp);
      }
    }

    if (!document.getElementById('goal-flash-overlay')) {
      const gf = document.createElement('div');
      gf.id = 'goal-flash-overlay';
      gf.innerHTML = `<div class="goal-flash-text" id="goal-flash-label">⚽ VÀOOOOO!!</div>`;
      document.body.appendChild(gf);
    }

    // Nâng cấp khung tỷ số trong Modal Trận đấu thành TV Scorebug
    const scoreBox = document.getElementById('m-score')?.parentElement?.parentElement;
    if (scoreBox) scoreBox.classList.add('tv-scorebug');
  }

  window.setUITheme = function (themeCls) {
    document.body.classList.remove('theme-pl', 'theme-ucl');
    if (themeCls !== 'default') document.body.classList.add(themeCls);
    try { localStorage.setItem('hlv_ui_theme', themeCls); } catch (e) {}
    if (typeof toast === 'function') toast('🎨 Đã chuyển chủ đề giao diện sân vận động!');
  };

  function refreshTickerText() {
    const el = document.getElementById('sky-ticker-text');
    if (!el || typeof S === 'undefined' || !S || !S.clubs) return;
    const sorted = getSortedTable();
    const top4 = sorted.slice(0, 4).map((c, i) => `${i + 1}. ${c.name} (${c.pts}đ)`).join(' • ');
    const newsItems = (S.newsFeed || []).slice(0, 4).map(n => `[${n.src}] ${n.title}`).join('   |   ');
    el.textContent = `🏆 ĐUA VÔ ĐỊCH EPL: ${top4}   |   ${newsItems || 'Thị trường chuyển nhượng đang nóng lên từng giờ!'}`;
  }

  // 3. HIỆU ỨNG NỔ CHỮ "VÀOOOOO!!" TRUYỀN HÌNH KHI CÓ BÀN THẮNG
  const prevScoreGoal = window.scoreGoal;
  if (typeof prevScoreGoal === 'function') {
    window.scoreGoal = function (isMyGoal, silentMode, withVarOk) {
      prevScoreGoal(isMyGoal, silentMode, withVarOk);
      if (!silentMode) {
        const ov = document.getElementById('goal-flash-overlay');
        const lbl = document.getElementById('goal-flash-label');
        if (ov && lbl) {
          lbl.style.color = isMyGoal ? '#fbbf24' : '#f87171';
          lbl.textContent = isMyGoal ? '⚽ VÀOOOOO!!' : '🥅 BÀN THẮNG!';
          ov.style.display = 'flex';
          clearTimeout(ov._t);
          ov._t = setTimeout(() => { ov.style.display = 'none'; }, 1250);
        }
      }
    };
  }

  // 4. BỔ SUNG DẢI THẺ KPI DASHBOARD TRÊN MÀN HÌNH TỔNG QUAN & THẺ FUT TRONG HỒ SƠ CẦU THỦ
  const prevRender = window.renderView;
  window.renderView = function () {
    mountGlobalShell();
    prevRender();
    refreshTickerText();

    if (typeof S === 'undefined' || !S || !S.clubs) return;

    if (currentTab === 'overview' && S.round <= 38) {
      const box = document.getElementById('view-container');
      if (box && !document.getElementById('kpi-strip')) {
        const mc = myClub();
        const sorted = getSortedTable();
        const rank = sorted.findIndex(c => c.id === S.myClubId) + 1;
        const squadVal = mc.players.reduce((s, p) => s + (p.value || 0), 0).toFixed(0);
        const totalCups = Object.values(S.trophies || {}).reduce((a, b) => a + b, 0);

        const strip = document.createElement('div');
        strip.id = 'kpi-strip';
        strip.className = 'grid g4';
        strip.style.marginBottom = '12px';
        strip.innerHTML = `
          <div class="card" style="padding:11px 14px;border-left:3px solid var(--em) !important;">
            <div style="font-size:10.5px;color:var(--muted);text-transform:uppercase;font-weight:700;">Vị trí Ngoại Hạng Anh</div>
            <div class="stat-num" style="font-size:22px;font-weight:900;color:var(--em);margin-top:2px;">Hạng #${rank} <span style="font-size:12px;color:#cbd5e1;">(${mc.pts} điểm)</span></div>
          </div>
          <div class="card" style="padding:11px 14px;border-left:3px solid var(--gold) !important;">
            <div style="font-size:10.5px;color:var(--muted);text-transform:uppercase;font-weight:700;">Tổng giá trị Đội hình</div>
            <div class="stat-num" style="font-size:22px;font-weight:900;color:var(--gold);margin-top:2px;">£${squadVal}M <span style="font-size:12px;color:#cbd5e1;">(${mc.players.length} CT)</span></div>
          </div>
          <div class="card" style="padding:11px 14px;border-left:3px solid #38bdf8 !important;">
            <div style="font-size:10.5px;color:var(--muted);text-transform:uppercase;font-weight:700;">Hiệu số Bàn thắng</div>
            <div class="stat-num" style="font-size:22px;font-weight:900;color:#38bdf8;margin-top:2px;">${mc.gf} : ${mc.ga} <span style="font-size:12px;color:#cbd5e1;">(${mc.gf - mc.ga >= 0 ? '+' : ''}${mc.gf - mc.ga})</span></div>
          </div>
          <div class="card" style="padding:11px 14px;border-left:3px solid #c084fc !important;">
            <div style="font-size:10.5px;color:var(--muted);text-transform:uppercase;font-weight:700;">Danh hiệu Đã giành</div>
            <div class="stat-num" style="font-size:22px;font-weight:900;color:#c084fc;margin-top:2px;">🏆 ${totalCups} Cúp <span style="font-size:12px;color:#cbd5e1;">Mùa ${S.season}</span></div>
          </div>
        `;
        box.prepend(strip);
      }
    }
  };

  // Nâng cấp Modal Hồ sơ Cầu thủ có thêm Thẻ FUT Ultimate sang trọng
  const prevRadarModal = window.openPlayerRadarModal;
  if (typeof prevRadarModal === 'function') {
    window.openPlayerRadarModal = function (playerId) {
      prevRadarModal(playerId);
      const p = myClub().players.find(x => x.id === playerId) || (S.market || []).find(x => x.id === playerId);
      const wrap = document.querySelector('#generic-modal-body .radar-wrap');
      if (p && wrap) {
        const cardHtml = `
          <div class="fut-card-mini ${p.ovr >= 87 ? 'icon-tier' : ''}" style="margin-bottom:8px;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="stat-num" style="font-size:24px;font-weight:900;color:#fbbf24;">${p.ovr}</span>
              <span class="badge" style="background:#00000066;color:#fff;">${p.subPos || p.pos}</span>
            </div>
            <div style="font-weight:900;font-size:12.5px;margin:6px 0 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${p.name}</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:2px;font-size:10px;color:#e2e8f0;border-top:1px solid rgba(255,255,255,0.18);padding-top:5px;">
              <span>PAC <b>${p.attrs?.PAC || 80}</b></span><span>DRI <b>${p.attrs?.DRI || 80}</b></span>
              <span>SHO <b>${p.attrs?.SHO || 78}</b></span><span>DEF <b>${p.attrs?.DEF || 65}</b></span>
              <span>PAS <b>${p.attrs?.PAS || 80}</b></span><span>PHY <b>${p.attrs?.PHY || 78}</b></span>
            </div>
          </div>
        `;
        wrap.insertAdjacentHTML('afterbegin', cardHtml);
      }
    };
  }

  setTimeout(() => {
    mountGlobalShell();
    if (typeof S !== 'undefined' && S && S.clubs) renderView();
  }, 240);
})();