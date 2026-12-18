/* ============================================================================
   MODULE MỤC 4: TRUNG TÂM PHÂN TÍCH DỮ LIỆU (DATA HUB) & BÓNG CHẾT (SET-PIECES)
   - Bảng vẽ chiến thuật Phạt góc trực quan: Cột gần, Cột xa, Chắn GK, Rình rập rìa vòng cấm
   - Kiểu tạt bóng (In-swinger / Out-swinger / Phối hợp ngắn) + Chạy thử 3D ngay lập tức
   - Data Hub: Biểu đồ đường Thứ hạng 38 vòng, Biểu đồ Tài chính & Ma trận Hiệu suất Cầu thủ
   ============================================================================ */

(function () {
  if (window.__DATAHUB_SETPIECE_LOADED__) return;
  window.__DATAHUB_SETPIECE_LOADED__ = true;

  /* --------------------------------------------------------------------------
     1. KHỞI TẠO TRẠNG THÁI BÓNG CHẾT & LỊCH SỬ DỮ LIỆU AN TOÀN TRONG (S)
     -------------------------------------------------------------------------- */
  const CORNER_ZONES = [
    { id: 'near_post', label: '🎯 Cắt mặt Cột gần (Near Post)', x: 38, y: 24 },
    { id: 'far_post', label: '🚀 Đón bóng Cột xa (Far Post)', x: 64, y: 25 },
    { id: 'crowd_gk', label: '🧱 Đứng chắn Thủ môn (5m50)', x: 50, y: 15 },
    { id: 'pen_spot', label: '💥 Băng vào Chấm 11m', x: 50, y: 34 },
    { id: 'edge_box', label: '⚡ Sút xa Tuyến 2 (Rìa vòng cấm)', x: 50, y: 54 },
    { id: 'stay_back', label: '🛡️ Ở nhà chống phản công', x: 50, y: 78 }
  ];

  const DELIVERY_STYLES = {
    inswing: { id: 'inswing', name: '↪️ Tạt xoáy vào khung thành (In-swinger - Kiểu Arsenal)', goalBonus: 0.08, counterRisk: 0.02 },
    outswing: { id: 'outswing', name: '↩️ Tạt xoáy ra chấm 11m (Out-swinger)', goalBonus: 0.05, counterRisk: 0.01 },
    short: { id: 'short', name: '👟 Đá phạt góc ngắn phối hợp (Short Corner)', goalBonus: 0.04, counterRisk: 0.005 }
  };

  function ensureDataAndSetPieceState() {
    if (typeof S === 'undefined' || !S || !S.clubs) return false;
    const mc = myClub();
    if (!mc) return false;

    S.analytics ??= {
      rankHistory: [],     // [{ round, rank, pts, gf, ga }]
      financeHistory: [],  // [{ round, budget }]
      xgHistory: [],       // [{ round, myXG, oppXG, oppName }]
      setPieceGoals: 0
    };

    // Ghi mốc khởi điểm nếu danh sách rỗng
    if (S.analytics.financeHistory.length === 0) {
      S.analytics.financeHistory.push({ round: Math.max(1, S.round - 1), budget: S.budget });
    }

    S.setPieces ??= {
      delivery: 'inswing',
      leftTakerId: null,
      rightTakerId: null,
      fkTakerId: null,
      assignments: {} // slotRole: zoneId -> playerId
    };

    // Tự động chọn cầu thủ cao to / đánh đầu tốt vào các vị trí phạt góc nếu chưa gán
    const sq = mc.players;
    if (!S.setPieces.leftTakerId || !sq.some(p => p.id === S.setPieces.leftTakerId)) {
      const wingers = sq.slice().sort((a, b) => ((b.attrs?.PAS || b.ovr) - (a.attrs?.PAS || a.ovr)));
      S.setPieces.leftTakerId = wingers[0]?.id || sq[0]?.id;
      S.setPieces.rightTakerId = wingers[1]?.id || wingers[0]?.id;
      S.setPieces.fkTakerId = S.pkId || wingers[0]?.id;
    }

    const headers = sq.filter(p => p.pos !== 'GK').sort((a, b) => ((b.attrs?.PHY || b.ovr) - (a.attrs?.PHY || a.ovr)));
    const shooters = sq.filter(p => p.pos !== 'GK').sort((a, b) => ((b.attrs?.SHO || b.ovr) - (a.attrs?.SHO || a.ovr)));
    const fastDefs = sq.filter(p => p.pos !== 'GK').sort((a, b) => ((b.attrs?.PAC || b.ovr) - (a.attrs?.PAC || a.ovr)));

    const defaultMap = {
      near_post: headers[0]?.id,
      far_post: headers[1]?.id,
      crowd_gk: headers[2]?.id,
      pen_spot: shooters[0]?.id,
      edge_box: shooters[1]?.id,
      stay_back: fastDefs[0]?.id
    };
    CORNER_ZONES.forEach(z => {
      const curId = S.setPieces.assignments[z.id];
      if (!curId || !sq.some(p => p.id === curId)) {
        S.setPieces.assignments[z.id] = defaultMap[z.id] || sq[0]?.id;
      }
    });

    return true;
  }

  /* --------------------------------------------------------------------------
     2. CSS CHO DATA HUB & SA BÀN PHẠT GÓC 2D
     -------------------------------------------------------------------------- */
  const st = document.createElement('style');
  st.textContent = `
    .sp-half-pitch {
      position: relative; width: 100%; height: 340px;
      background:
        repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 28px, transparent 28px, transparent 56px),
        radial-gradient(circle at 50% 15%, #15803d 0%, #0a522e 75%, #06371f 100%);
      border: 2px solid rgba(255,255,255,0.55); border-radius: 14px; overflow: hidden;
      box-shadow: inset 0 0 40px rgba(0,0,0,0.55);
    }
    .sp-goal-net {
      position: absolute; top: 0; left: 50%; transform: translateX(-50%);
      width: 96px; height: 12px; background: repeating-linear-gradient(45deg,#ffffff33 0,#ffffff33 3px,transparent 3px,transparent 6px);
      border: 2px solid #fff; border-top: none;
    }
    .sp-six-box {
      position: absolute; top: 0; left: 50%; transform: translateX(-50%);
      width: 165px; height: 48px; border: 1.5px solid rgba(255,255,255,0.55); border-top: none;
    }
    .sp-pen-box {
      position: absolute; top: 0; left: 50%; transform: translateX(-50%);
      width: 310px; height: 135px; border: 1.5px solid rgba(255,255,255,0.55); border-top: none;
    }
    .sp-zone-pin {
      position: absolute; transform: translate(-50%, -50%);
      background: rgba(7, 13, 25, 0.92); border: 1.5px solid #fbbf24;
      border-radius: 10px; padding: 4px 8px; text-align: center; min-width: 96px;
      box-shadow: 0 6px 16px rgba(0,0,0,0.65); z-index: 5; transition: 0.25s;
    }
    .sp-zone-pin:hover { transform: translate(-50%, -55%) scale(1.06); border-color: #10b981; z-index: 9; }
    .sp-curve-svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 2; }
    .dh-subtabs { display: flex; gap: 8px; margin-bottom: 12px; flex-wrap: wrap; }
    .dh-kpi-mini {
      background: #08111f; border: 1px solid #1e3352; border-radius: 12px; padding: 10px 12px;
    }
    canvas.dh-chart { width: 100%; height: auto; background: #070e1b; border-radius: 12px; border: 1px solid #1e293b; display: block; }
  `;
  document.head.appendChild(st);

  /* --------------------------------------------------------------------------
     3. THÊM NÚT ĐIỀU HƯỚNG "📊 DATA & BÓNG CHẾT" VÀO SIDEBAR / BOTTOM NAV
     -------------------------------------------------------------------------- */
  let activeSubView = 'analytics'; // 'analytics' | 'setpieces'

  function injectDataHubNav() {
    const nav = document.querySelector('.bottom-nav');
    if (!nav || nav.querySelector('[data-tab="datahub"]')) return;
    const editorBtn = nav.querySelector('[data-tab="editor"]');
    const btn = document.createElement('button');
    btn.className = 'nav-btn';
    btn.dataset.tab = 'datahub';
    btn.innerHTML = '<span>📊</span><span>Data & Bóng chết</span>';
    btn.onclick = () => switchTab('datahub');
    nav.insertBefore(btn, editorBtn);
  }

  /* --------------------------------------------------------------------------
     4. VẼ BIỂU ĐỒ CANVAS CHO DATA HUB (THỨ HẠNG, TÀI CHÍNH & MA TRẬN CẦU THỦ)
     -------------------------------------------------------------------------- */
  function drawRankProgressionChart(canvasId) {
    const cvs = document.getElementById(canvasId);
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    const W = cvs.width, H = cvs.height;
    ctx.clearRect(0, 0, W, H);

    const padL = 44, padR = 20, padT = 24, padB = 30;
    const cw = W - padL - padR, ch = H - padT - padB;

    // Vùng màu Top 4 UCL (Xanh lá mờ) & Nhóm xuống hạng 18-20 (Đỏ mờ)
    const yForRank = r => padT + ((r - 1) / 19) * ch;
    ctx.fillStyle = 'rgba(16, 185, 129, 0.09)';
    ctx.fillRect(padL, yForRank(1), cw, yForRank(4) - yForRank(1));
    ctx.fillStyle = 'rgba(239, 68, 68, 0.09)';
    ctx.fillRect(padL, yForRank(18), cw, yForRank(20) - yForRank(18));

    // Lưới ngang (Hạng 1, 4, 10, 17, 20)
    ctx.font = '11px system-ui, sans-serif';
    [1, 4, 10, 17, 20].forEach(rk => {
      const y = yForRank(rk);
      ctx.strokeStyle = rk === 4 ? 'rgba(16,185,129,0.4)' : rk === 17 ? 'rgba(239,68,68,0.4)' : '#1e293b';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'right';
      ctx.fillText('#' + rk, padL - 8, y + 4);
    });

    const hist = S.analytics.rankHistory || [];
    if (!hist.length) {
      // Nếu chưa xong vòng 1, lấy thứ hạng hiện tại làm điểm đầu
      const curRank = getSortedTable().findIndex(c => c.id === S.myClubId) + 1;
      hist.push({ round: 1, rank: curRank });
    }

    // Vẽ đường biểu đồ vị trí
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 3;
    ctx.beginPath();
    hist.forEach((pt, idx) => {
      const x = padL + ((Math.max(1, pt.round) - 1) / 37) * cw;
      const y = yForRank(pt.rank);
      if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Các nút tròn trên đường
    hist.forEach(pt => {
      const x = padL + ((Math.max(1, pt.round) - 1) / 37) * cw;
      const y = yForRank(pt.rank);
      ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#fbbf24'; ctx.fill();
      ctx.strokeStyle = '#09111f'; ctx.lineWidth = 1.5; ctx.stroke();
    });

    ctx.fillStyle = '#64748b'; ctx.textAlign = 'center';
    ctx.fillText('Vòng 1', padL + 16, H - 8);
    ctx.fillText('Vòng 19 (Lượt đi)', padL + cw / 2, H - 8);
    ctx.fillText('Vòng 38', W - padR - 18, H - 8);
  }

  function drawFinanceChart(canvasId) {
    const cvs = document.getElementById(canvasId);
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    const W = cvs.width, H = cvs.height;
    ctx.clearRect(0, 0, W, H);

    const hist = S.analytics.financeHistory.length
      ? S.analytics.financeHistory
      : [{ round: 1, budget: S.budget }];

    const vals = hist.map(h => h.budget);
    const minV = Math.min(-30, ...vals) - 10;
    const maxV = Math.max(100, ...vals) + 15;
    const padL = 52, padR = 20, padT = 24, padB = 30;
    const cw = W - padL - padR, ch = H - padT - padB;
    const yOf = v => padT + ((maxV - v) / (maxV - minV)) * ch;

    // Vạch cảnh báo PSR (-£25M)
    const yPSR = yOf(-25);
    ctx.strokeStyle = 'rgba(239,68,68,0.65)';
    ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(padL, yPSR); ctx.lineTo(W - padR, yPSR); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#f87171'; ctx.font = '10px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('Giới hạn phạt PSR (-£25M)', padL + 6, yPSR - 5);

    // Trục giá trị
    [0, Math.round(maxV * 0.5), Math.round(maxV * 0.85)].forEach(v => {
      const y = yOf(v);
      ctx.strokeStyle = '#1e293b';
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
      ctx.fillStyle = '#94a3b8'; ctx.textAlign = 'right';
      ctx.fillText('£' + v + 'M', padL - 6, y + 4);
    });

    // Đổ màu Gradient dưới đường Ngân sách
    ctx.beginPath();
    hist.forEach((h, i) => {
      const x = padL + (i / Math.max(1, hist.length - 1)) * cw;
      const y = yOf(h.budget);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3; ctx.stroke();

    hist.forEach((h, i) => {
      const x = padL + (i / Math.max(1, hist.length - 1)) * cw;
      const y = yOf(h.budget);
      ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = h.budget >= 0 ? '#10b981' : '#ef4444'; ctx.fill();
    });
  }

  function drawScatterMatrixChart(canvasId) {
    const cvs = document.getElementById(canvasId);
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    const W = cvs.width, H = cvs.height;
    ctx.clearRect(0, 0, W, H);

    // Thu thập Top 24 chân sút / kiến tạo toàn giải đấu để vẽ Ma trận phân tán (OVR vs G+A)
    const all = [];
    S.clubs.forEach(c => {
      c.players.forEach(p => {
        const ga = (p.goals || 0) + (p.assists || 0);
        if (ga > 0 || c.id === S.myClubId) {
          all.push({ name: p.name.split(' ').pop(), ovr: p.ovr, ga, mine: c.id === S.myClubId });
        }
      });
    });
    const sample = all.sort((a, b) => b.ga - a.ga || b.ovr - a.ovr).slice(0, 26);
    const maxGA = Math.max(8, ...sample.map(s => s.ga)) + 2;
    const minOvr = 72, maxOvr = 95;

    const padL = 46, padR = 24, padT = 24, padB = 32;
    const cw = W - padL - padR, ch = H - padT - padB;

    // Kẻ trục trung bình chia 4 góc phần tư (Quadrants)
    ctx.strokeStyle = '#1e3352'; ctx.lineWidth = 1;
    ctx.strokeRect(padL, padT, cw, ch);
    ctx.beginPath();
    ctx.moveTo(padL + cw / 2, padT); ctx.lineTo(padL + cw / 2, padT + ch);
    ctx.moveTo(padL, padT + ch / 2); ctx.lineTo(padL + cw, padT + ch / 2);
    ctx.stroke();

    ctx.fillStyle = '#64748b'; ctx.font = '10.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Chỉ số Tổng quát (OVR: 72 ➔ 95)', padL + cw / 2, H - 8);
    ctx.save(); ctx.translate(14, padT + ch / 2); ctx.rotate(-Math.PI / 2);
    ctx.fillText('Đóng góp Bàn thắng (G + A)', 0, 0); ctx.restore();
    ctx.fillStyle = '#34d399'; ctx.textAlign = 'right';
    ctx.fillText('★ Góc Siêu Sao Hiệu Suất Cao', W - padR - 8, padT + 16);

    sample.forEach(pt => {
      const x = padL + ((Math.min(maxOvr, Math.max(minOvr, pt.ovr)) - minOvr) / (maxOvr - minOvr)) * cw;
      const y = padT + ch - (pt.ga / maxGA) * ch;
      ctx.beginPath(); ctx.arc(x, y, pt.mine ? 6 : 4.5, 0, Math.PI * 2);
      ctx.fillStyle = pt.mine ? '#10b981' : '#38bdf8';
      ctx.fill();
      ctx.strokeStyle = pt.mine ? '#fbbf24' : '#ffffff'; ctx.lineWidth = 1.4; ctx.stroke();

      ctx.fillStyle = pt.mine ? '#fde68a' : '#cbd5e1';
      ctx.font = (pt.mine ? 'bold ' : '') + '9.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${pt.name} (${pt.ga})`, x, y - 8);
    });
  }

  /* --------------------------------------------------------------------------
     5. HIỂN THỊ GIAO DIỆN TAB "📊 DATA HUB & BÓNG CHẾT"
     -------------------------------------------------------------------------- */
  function calcSetPieceThreatScore() {
    const mc = myClub();
    const sp = S.setPieces;
    const getP = id => mc.players.find(x => x.id === id) || mc.players[0];
    const taker = getP(sp.leftTakerId);
    const nearP = getP(sp.assignments.near_post);
    const farP = getP(sp.assignments.far_post);
    const gkCrowder = getP(sp.assignments.crowd_gk);

    const pasScore = taker?.attrs?.PAS || taker?.ovr || 78;
    const airScore = (((nearP?.attrs?.PHY || 80) + (farP?.attrs?.PHY || 80) + (gkCrowder?.attrs?.PHY || 78)) / 3);
    const coachBonus = ((S.staff?.setpiece || 1) - 1) * 4;
    const styleBonus = sp.delivery === 'inswing' ? 5 : 3;
    return Math.min(99, Math.round(pasScore * 0.35 + airScore * 0.5 + coachBonus + styleBonus));
  }

  function renderDataHubAndSetPieces(box) {
    ensureDataAndSetPieceState();
    const mc = myClub();
    const sp = S.setPieces;
    const spThreat = calcSetPieceThreatScore();

    const headerTabs = `
      <div class="dh-subtabs">
        <button class="${activeSubView === 'analytics' ? 'btn' : 'btn-dark'}" onclick="switchDataSubView('analytics')">📈 Trung Tâm Phân Tích Dữ Liệu (Data Hub)</button>
        <button class="${activeSubView === 'setpieces' ? 'btn-gold' : 'btn-dark'}" onclick="switchDataSubView('setpieces')">🚩 Bảng Vẽ Chiến Thuật Phạt Góc & Đá Phạt (Độ nguy hiểm: ${spThreat}/99)</button>
      </div>
    `;

    if (activeSubView === 'analytics') {
      const roundsPlayed = Math.max(1, mc.p || 1);
      const gpm = (mc.gf / roundsPlayed).toFixed(2);
      const gapm = (mc.ga / roundsPlayed).toFixed(2);
      const xgList = S.analytics.xgHistory || [];
      const avgMyXG = xgList.length ? (xgList.reduce((s, x) => s + x.myXG, 0) / xgList.length).toFixed(2) : (gpm * 0.95).toFixed(2);
      const xgDiff = +(mc.gf - avgMyXG * roundsPlayed).toFixed(1);

      box.innerHTML = headerTabs + `
        <div class="grid g4" style="margin-bottom:12px;">
          <div class="dh-kpi-mini">
            <div style="font-size:11px;color:var(--muted);">Bàn thắng / Trận</div>
            <div class="stat-num" style="font-size:22px;font-weight:900;color:var(--em);margin-top:3px;">${gpm} <span style="font-size:11px;color:#cbd5e1;">(Tổng ${mc.gf})</span></div>
          </div>
          <div class="dh-kpi-mini">
            <div style="font-size:11px;color:var(--muted);">xG Trung bình / Trận</div>
            <div class="stat-num" style="font-size:22px;font-weight:900;color:var(--gold);margin-top:3px;">${avgMyXG} <span style="font-size:11px;color:${xgDiff >= 0 ? '#34d399' : '#f87171'};">(${xgDiff >= 0 ? '+' : ''}${xgDiff} so với xG)</span></div>
          </div>
          <div class="dh-kpi-mini">
            <div style="font-size:11px;color:var(--muted);">Bàn thua / Trận</div>
            <div class="stat-num" style="font-size:22px;font-weight:900;color:#38bdf8;margin-top:3px;">${gapm} <span style="font-size:11px;color:#cbd5e1;">(Tổng ${mc.ga})</span></div>
          </div>
          <div class="dh-kpi-mini">
            <div style="font-size:11px;color:var(--muted);">Bàn thắng từ Bóng chết</div>
            <div class="stat-num" style="font-size:22px;font-weight:900;color:#c084fc;margin-top:3px;">🚩 ${S.analytics.setPieceGoals || 0} bàn</div>
          </div>
        </div>

        <div class="grid g2" style="margin-bottom:12px;">
          <div class="card">
            <div class="card-title"><span>📈 Biểu Đồ Đường Thứ Hạng Qua 38 Vòng Đấu</span><span style="font-size:10.5px;color:var(--em);">Vùng xanh: Top 4 UCL</span></div>
            <canvas id="dhRankCanvas" class="dh-chart" width="500" height="230"></canvas>
          </div>
          <div class="card">
            <div class="card-title"><span>💰 Biến Động Dòng Tiền & Ngưỡng An Toàn PSR</span></div>
            <canvas id="dhFinCanvas" class="dh-chart" width="500" height="230"></canvas>
          </div>
        </div>

        <div class="card">
          <div class="card-title">
            <span>🎯 Ma Trận Hiệu Suất Cầu Thủ Toàn Giải (OVR vs Đóng Góp Bàn Thắng G+A)</span>
            <span style="font-size:11px;color:var(--gold);">🟢 Chấm xanh lá: Cầu thủ CLB của bạn • 🔵 Xanh dương: Đối thủ EPL</span>
          </div>
          <canvas id="dhScatterCanvas" class="dh-chart" width="960" height="270"></canvas>
        </div>
      `;

      setTimeout(() => {
        drawRankProgressionChart('dhRankCanvas');
        drawFinanceChart('dhFinCanvas');
        drawScatterMatrixChart('dhScatterCanvas');
      }, 40);
      return;
    }

    // GIAO DIỆN BẢNG VẼ CHIẾN THUẬT PHẠT GÓC & ĐÁ PHẠT (SET-PIECE CREATOR)
    const getPlayerName = id => {
      const p = mc.players.find(x => x.id === id);
      return p ? `${p.name.split(' ').pop()} (${p.attrs?.PHY || p.ovr})` : 'Chưa chọn';
    };

    // Đường cong SVG minh họa quỹ đạo quả tạt từ cột cờ góc phải
    const curvePath = sp.delivery === 'inswing'
      ? `<path d="M 96 6 Q 68 42, 46 20" fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="5,4"/>`
      : sp.delivery === 'outswing'
      ? `<path d="M 96 6 Q 82 52, 52 34" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="5,4"/>`
      : `<path d="M 96 6 L 80 22 L 54 34" fill="none" stroke="#34d399" stroke-width="2.5" stroke-dasharray="5,4"/>`;

    box.innerHTML = headerTabs + `
      <div class="grid g2">
        <div class="card" style="border-color:var(--gold);">
          <div class="card-title">
            <span>🚩 Sa Bàn Dàn Xếp Phạt Góc Tấn Công</span>
            <span class="badge" style="background:#10b98125;color:var(--em);">Sát thương Bóng chết: ${spThreat}/99</span>
          </div>

          <div class="sp-half-pitch">
            <div class="sp-goal-net"></div>
            <div class="sp-six-box"></div>
            <div class="sp-pen-box"></div>
            <svg class="sp-curve-svg" viewBox="0 0 100 100" preserveAspectRatio="none">${curvePath}</svg>
            <div style="position:absolute;top:6px;right:8px;background:#fbbf24;color:#000;font-size:10px;font-weight:900;padding:2px 6px;border-radius:5px;">🚩 Người tạt góc</div>

            ${CORNER_ZONES.map(z => `
              <div class="sp-zone-pin" style="left:${z.x}%;top:${z.y}%;">
                <div style="font-size:9.5px;color:#94a3b8;font-weight:700;">${z.label.split('(')[0]}</div>
                <div style="font-size:11px;font-weight:900;color:#fbbf24;margin-top:1px;">🏃 ${getPlayerName(sp.assignments[z.id])}</div>
              </div>
            `).join('')}
          </div>

          <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;">
            <button class="btn-gold" style="flex:1;" onclick="testSetPieceIn3D('corner')">🎥 Chạy thử Bài Phạt Góc trên Sân 3D</button>
            <button class="btn" style="flex:1;" onclick="testSetPieceIn3D('freekick')">🎯 Chạy thử Đá Phạt Hàng Rào 3D</button>
          </div>
        </div>

        <div class="card">
          <div class="card-title"><span>♟️ Phân Công Nhân Sự Bóng Chết Chi Tiết</span><button class="btn-dark" onclick="autoAssignBestSetPieces()">⚡ Tự chọn tối ưu</button></div>

          <div style="margin-bottom:10px;">
            <label style="font-size:11.5px;color:var(--gold);font-weight:800;">🌀 Quỹ đạo quả tạt Phạt góc chủ đạo:</label>
            <select style="width:100%;margin-top:4px;" onchange="S.setPieces.delivery=this.value;saveGame();renderView();">
              ${Object.values(DELIVERY_STYLES).map(d => `<option value="${d.id}" ${sp.delivery === d.id ? 'selected' : ''}>${d.name}</option>`).join('')}
            </select>
          </div>

          <div class="grid g2" style="margin-bottom:10px;">
            <div>
              <label style="font-size:11px;color:var(--muted);">🚩 Đá phạt góc Cánh trái:</label>
              <select style="width:100%;margin-top:3px;" onchange="S.setPieces.leftTakerId=this.value;saveGame();renderView();">
                ${mc.players.filter(p => p.pos !== 'GK').map(p => `<option value="${p.id}" ${sp.leftTakerId === p.id ? 'selected' : ''}>${p.name} (PAS ${p.attrs?.PAS || p.ovr})</option>`).join('')}
              </select>
            </div>
            <div>
              <label style="font-size:11px;color:var(--muted);">🎯 Sút phạt trực tiếp (18m–28m):</label>
              <select style="width:100%;margin-top:3px;" onchange="S.setPieces.fkTakerId=this.value;S.pkId=this.value;saveGame();renderView();">
                ${mc.players.filter(p => p.pos !== 'GK').map(p => `<option value="${p.id}" ${sp.fkTakerId === p.id ? 'selected' : ''}>${p.name} (SHO ${p.attrs?.SHO || p.ovr})</option>`).join('')}
              </select>
            </div>
          </div>

          <div style="border-top:1px solid var(--border);padding-top:10px;">
            <div style="font-size:12px;font-weight:800;color:var(--em);margin-bottom:8px;">📍 Vị trí đứng trong Vòng cấm đối phương (6 vai trò):</div>
            <div style="display:flex;flex-direction:column;gap:7px;">
              ${CORNER_ZONES.map(z => `
                <div style="display:grid;grid-template-columns:1.25fr 1fr;gap:8px;align-items:center;background:#08101d;padding:6px 10px;border-radius:8px;font-size:11.5px;">
                  <span><b>${z.label}</b></span>
                  <select onchange="assignCornerZone('${z.id}', this.value)">
                    ${mc.players.filter(p => p.pos !== 'GK').map(p => `<option value="${p.id}" ${sp.assignments[z.id] === p.id ? 'selected' : ''}>${p.name} (${p.subPos || p.pos} • PHY ${p.attrs?.PHY || p.ovr})</option>`).join('')}
                  </select>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  window.switchDataSubView = function (v) {
    activeSubView = v;
    renderView();
  };

  window.assignCornerZone = function (zoneId, playerId) {
    ensureDataAndSetPieceState();
    S.setPieces.assignments[zoneId] = playerId;
    saveGame();
    renderView();
    toast('🚩 Đã cập nhật vị trí dàn xếp phạt góc!');
  };

  window.autoAssignBestSetPieces = function () {
    S.setPieces.assignments = {};
    S.setPieces.leftTakerId = null;
    ensureDataAndSetPieceState();
    saveGame();
    renderView();
    toast('⚡ Đã tự động giao trung vệ Thể chất cao nhất đánh đầu Cột gần/Cột xa & chân chuyền tốt nhất tạt góc!');
  };

  window.testSetPieceIn3D = function (mode) {
    ensureDataAndSetPieceState();
    const mc = myClub();
    if (mode === 'corner' && typeof window.playMultiScenario3D === 'function') {
      const hdr = mc.players.find(p => p.id === S.setPieces.assignments.near_post) || mc.players[2];
      window.playMultiScenario3D('corner_header', {
        actor: hdr ? hdr.name : 'Trung vệ thép',
        minute: 68,
        attColor: mc.c1,
        defColor: '#2563eb'
      });
    } else if (typeof window.playMultiScenario3D === 'function') {
      const fk = mc.players.find(p => p.id === S.setPieces.fkTakerId) || mc.players[8];
      window.playMultiScenario3D('freekick', {
        actor: fk ? fk.name : 'Chuyên gia đá phạt',
        minute: 79,
        attColor: mc.c1,
        defColor: '#2563eb'
      });
    } else {
      toast('Thư viện 3D đang khởi tạo, vui lòng thử lại sau giây lát!');
    }
  };

  /* --------------------------------------------------------------------------
     6. ĐƯA BÀI ĐÁNH PHẠT GÓC & GHI NHẬN THỐNG KÊ DATA HUB VÀO TRẬN ĐẤU THẬT
     -------------------------------------------------------------------------- */
  const prevStep = window.stepMatchMinute;
  window.stepMatchMinute = function (silentMode = false) {
    if (M && !M.finished && ensureDataAndSetPieceState()) {
      const spThreat = calcSetPieceThreatScore();
      const deliv = DELIVERY_STYLES[S.setPieces.delivery] || DELIVERY_STYLES.inswing;
      // Cơ hội ăn bàn từ bài dàn xếp phạt góc tăng theo chỉ số không chiến của người đứng Cột gần/Cột xa
      if (Math.random() < 0.0038 + (spThreat - 75) * 0.00012) {
        const mc = myClub();
        const taker = mc.players.find(p => p.id === S.setPieces.leftTakerId) || mc.players[6];
        const targetZone = Math.random() < 0.45 ? 'near_post' : Math.random() < 0.8 ? 'far_post' : 'edge_box';
        const finisher = mc.players.find(p => p.id === S.setPieces.assignments[targetZone]) || mc.players[2];

        if (Math.random() < 0.28 + deliv.goalBonus) {
          if (finisher) finisher.goals = (finisher.goals || 0) + 1;
          if (taker && taker.id !== finisher?.id) taker.assists = (taker.assists || 0) + 1;
          if (M.isHome) M.hG++; else M.aG++;
          const scName = finisher ? finisher.name : 'Trung vệ';
          M.scorers.push(`${scName} ${M.min + 1}'`);
          S.analytics.setPieceGoals = (S.analytics.setPieceGoals || 0) + 1;

          addMatchLog(`🚩 <b>BÀI TỦ BÓNG CHẾT! ${M.min + 1}'</b> — ${taker?.name || 'Cầu thủ'} câu bóng (${deliv.name.split('(')[0].trim()}), <b>${scName}</b> băng vào dứt điểm tung lưới!`, true);
          if (!silentMode) {
            if (typeof Sound !== 'undefined') Sound.goal();
            document.getElementById('m-score').textContent = `${M.hG} - ${M.aG}`;
            document.getElementById('m-scorers').textContent = '⚽ ' + M.scorers.join(', ');
            if (S.highlight3DEnabled !== false && typeof window.playMultiScenario3D === 'function') {
              setTimeout(() => window.playMultiScenario3D('corner_header', {
                actor: scName, minute: M.min + 1, attColor: mc.c1, defColor: M.task.opp.c1
              }), 550);
            }
          }
          return;
        }
      }
    }
    prevStep(silentMode);
  };

  // Sau mỗi trận EPL: Lưu lịch sử Thứ hạng, Ngân sách & xG vào Data Hub
  const prevFinish = window.finishMatch;
  window.finishMatch = function () {
    const wasEPL = M && M.task && M.task.type === 'epl';
    const playedRound = S ? S.round : 1;
    prevFinish();

    if (ensureDataAndSetPieceState() && wasEPL) {
      const sorted = getSortedTable();
      const myRank = sorted.findIndex(c => c.id === S.myClubId) + 1;
      const mc = myClub();
      S.analytics.rankHistory.push({ round: playedRound, rank: myRank, pts: mc.pts, gf: mc.gf, ga: mc.ga });
      S.analytics.financeHistory.push({ round: playedRound, budget: S.budget });
      if (M) {
        const myXG = M.isHome ? M.hXG : M.aXG;
        const oppXG = M.isHome ? M.aXG : M.hXG;
        S.analytics.xgHistory.push({ round: playedRound, myXG, oppXG, oppName: M.task.opp.name });
      }
      saveGame();
    }
  };

  // Reset lịch sử biểu đồ vòng đấu khi sang mùa giải mới
  const prevNextSeason = window.advanceToNextSeason;
  window.advanceToNextSeason = function () {
    prevNextSeason();
    if (ensureDataAndSetPieceState()) {
      S.analytics.rankHistory = [];
      S.analytics.financeHistory = [{ round: 1, budget: S.budget }];
      S.analytics.xgHistory = [];
      S.analytics.setPieceGoals = 0;
      saveGame();
    }
  };

  // Gắn render tab Data Hub & Bóng chết vào vòng lặp giao diện
  const prevRender = window.renderView;
  window.renderView = function () {
    ensureDataAndSetPieceState();
    injectDataHubNav();
    if (currentTab === 'datahub') {
      updateHeader();
      renderDataHubAndSetPieces(document.getElementById('view-container'));
      return;
    }
    prevRender();
  };

  setTimeout(() => {
    if (ensureDataAndSetPieceState()) {
      injectDataHubNav();
      renderView();
    }
  }, 380);
})();