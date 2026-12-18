/* ============================================================================
   BẢN NÂNG CẤP TOÀN DIỆN PRO MANAGER:
   1. Áo đấu SVG + Biểu đồ Radar 6 chỉ số + Kỹ năng đặc biệt (Traits)
   2. Engine Sân 2D Thực tế: Chuyền bóng phối hợp, Sút xa, Phạt góc & Thời tiết (Nắng/Mưa/Tuyết)
   3. Chuyển nhượng Sống động: AI hỏi mua trụ cột, Deadline Day 12h & Luật Công bằng Tài chính PSR
   4. Chiến thuật & Nhân sự: Kèm người 1-1 (Man-Marking) & Đội ngũ Trợ lý HLV (Staff)
   5. Thế giới Bóng đá: News Feed Sky Sports/BBC, Gala Quả Bóng Vàng & Dẫn dắt ĐTQG tại World Cup
   ============================================================================ */

(function () {
  if (window.__PRO_UPGRADE_LOADED__) return;
  window.__PRO_UPGRADE_LOADED__ = true;

  const TRAITS_BY_POS = {
    GK: ['Chuyên gia cản 11m', 'Phản xạ xuất thần', 'Thủ môn quét (Sweeper)', 'Chỉ huy hàng thủ'],
    DEF: ['Không chiến dũng mãnh', 'Xoạc bóng chuẩn xác', 'Chuyền dài vượt tuyến', 'Đánh chặn từ xa'],
    MID: ['Nhạc trưởng điều tiết', 'Sút phạt thần sầu', 'Chuyền khe sắc lẹm', 'Người không phổi'],
    FWD: ['Cứa lòng góc chữ A', 'Sát thủ vòng cấm', 'Tốc độ xé gió', 'Vua đánh đầu']
  };

  const STAFF_CATALOG = [
    { key: 'assistant', role: 'Trợ lý Chiến thuật', name: 'Carlos Cuesta', maxLv: 5, baseCost: 6, desc: '+1.5 chỉ số MID toàn đội mỗi cấp & tự nhắc thay người' },
    { key: 'setpiece', role: 'HLV Bóng chết (Phạt góc)', name: 'Nicolas Jover', maxLv: 5, baseCost: 7, desc: '+20%/cấp tỷ lệ ghi bàn từ Phạt góc & Đá phạt' },
    { key: 'fitness', role: 'HLV Thể lực Trưởng', name: 'shad Forsythe', maxLv: 5, baseCost: 5, desc: 'Giảm 12%/cấp hao hụt thể lực ngay trong trận' }
  ];

  const NATIONAL_TEAMS = [
    { id: 'eng', name: 'ĐT Anh 🏴󠁧󠁢󠁥󠁮󠁧󠁿', ovr: 88, stars: ['Harry Kane', 'Jude Bellingham', 'Bukayo Saka', 'Cole Palmer'] },
    { id: 'fra', name: 'ĐT Pháp 🇫🇷', ovr: 89, stars: ['Kylian Mbappe', 'William Saliba', 'Eduardo Camavinga', 'Mike Maignan'] },
    { id: 'esp', name: 'ĐT Tây Ban Nha 🇪🇸', ovr: 89, stars: ['Lamine Yamal', 'Rodri', 'Pedri', 'Nico Williams'] },
    { id: 'bra', name: 'ĐT Brazil 🇧🇷', ovr: 87, stars: ['Vinicius Jr', 'Raphinha', 'Gabriel Magalhaes', 'Alisson'] },
    { id: 'arg', name: 'ĐT Argentina 🇦🇷', ovr: 88, stars: ['Lionel Messi', 'Julian Alvarez', 'Alexis Mac Allister', 'Emi Martinez'] },
    { id: 'vie', name: 'ĐT Việt Nam 🇻🇳', ovr: 74, stars: ['Nguyễn Xuân Son', 'Nguyễn Quang Hải', 'Nguyễn Hoàng Đức', 'Đặng Văn Lâm'] }
  ];

  const WC_OPPONENTS = [
    { name: 'ĐT Đức 🇩🇪', ovr: 87 }, { name: 'ĐT Bồ Đào Nha 🇵🇹', ovr: 87 },
    { name: 'ĐT Hà Lan 🇳🇱', ovr: 85 }, { name: 'ĐT Ý 🇮🇹', ovr: 85 },
    { name: 'ĐT Nhật Bản 🇯🇵', ovr: 82 }, { name: 'ĐT Uruguay 🇺🇾', ovr: 84 }
  ];

  /* --------------------------------------------------------------------------
     1. ĐỒNG BỘ DỮ LIỆU MỞ RỘNG VÀO TRẠNG THÁI GAME (S)
     -------------------------------------------------------------------------- */
  function ensureExtendedState() {
    if (typeof S === 'undefined' || !S || !S.clubs) return false;

    S.staff ??= { assistant: 1, setpiece: 1, fitness: 1 };
    S.manMarkTarget ??= 'auto';
    S.manMarkDefenderId ??= null;
    S.psrLoss ??= 0;
    S.psrDeductedSeason ??= 0;
    S.deadlineHours ??= 12;
    S.incomingBid ??= null;
    S.ballonDorHistory ??= [];
    S.nationalJob ??= null; // { id, name, ovr, stars, wcStep, wcWon, wcDone, opps }
    S.newsFeed ??= [
      { type: 'breaking', src: 'Sky Sports News', title: `HLV ${S.manager} chính thức bắt đầu kỷ nguyên mới tại ${myClub().name}!`, fan: '@EPL_Fanatic: "Chờ xem lối đá mùa này ra sao, hy vọng ăn cúp lớn!"', round: S.round }
    ];

    // Sinh 6 chỉ số con + số áo + Traits cho mọi cầu thủ
    S.clubs.forEach(club => {
      club.players.forEach((p, idx) => enrichPlayerAttributes(p, idx + 1));
    });
    (S.market || []).forEach((p, idx) => enrichPlayerAttributes(p, idx + 10));
    (S.youth || []).forEach((p, idx) => enrichPlayerAttributes(p, idx + 30));
    return true;
  }

  function enrichPlayerAttributes(p, defaultNum = 10) {
    if (!p) return;
    p.shirt ??= defaultNum <= 99 ? defaultNum : (Math.floor(Math.random() * 40) + 2);
    if (!p.attrs) {
      const o = p.ovr || 78;
      const jitter = () => Math.floor(Math.random() * 7) - 3;
      if (p.pos === 'FWD') {
        p.attrs = { PAC: cap(o+4+jitter()), SHO: cap(o+5+jitter()), PAS: cap(o-3+jitter()), DRI: cap(o+3+jitter()), DEF: cap(o-28+jitter()), PHY: cap(o-1+jitter()) };
      } else if (p.pos === 'MID') {
        p.attrs = { PAC: cap(o+jitter()), SHO: cap(o-2+jitter()), PAS: cap(o+5+jitter()), DRI: cap(o+3+jitter()), DEF: cap(o-6+jitter()), PHY: cap(o+jitter()) };
      } else if (p.pos === 'DEF') {
        p.attrs = { PAC: cap(o-2+jitter()), SHO: cap(o-22+jitter()), PAS: cap(o-4+jitter()), DRI: cap(o-6+jitter()), DEF: cap(o+5+jitter()), PHY: cap(o+4+jitter()) };
      } else {
        // GK ánh xạ 6 cạnh: Đổ người, Bắt bóng, Phát bóng, Phản xạ, Tốc độ, Chọn vị trí
        p.attrs = { PAC: cap(o-15+jitter()), SHO: cap(o+2+jitter()), PAS: cap(o-4+jitter()), DRI: cap(o+4+jitter()), DEF: cap(o+5+jitter()), PHY: cap(o+3+jitter()) };
      }
    }
    if (!p.traits) {
      const pool = TRAITS_BY_POS[p.pos] || TRAITS_BY_POS.MID;
      p.traits = p.ovr >= 85 ? [pool[0], pool[1]] : p.ovr >= 79 ? [pool[Math.floor(Math.random() * pool.length)]] : [];
    }
  }

  function cap(v) { return Math.min(99, Math.max(35, Math.round(v))); }

  /* --------------------------------------------------------------------------
     2. ÁO ĐẤU SVG & BIỂU ĐỒ RADAR 6 CẠNH
     -------------------------------------------------------------------------- */
  function jerseySVG(c1, c2, number, ovr) {
    return `<svg width="40" height="40" viewBox="0 0 44 44">
      <path d="M12 6 L17 4 L27 4 L32 6 L40 14 L35 20 L31 17 L31 38 L13 38 L13 17 L9 20 L4 14 Z" fill="${c1}" stroke="${c2}" stroke-width="2"/>
      <text x="22" y="24" fill="${c2}" font-size="11" font-weight="900" text-anchor="middle">${number}</text>
      <rect x="12" y="29" width="20" height="9" rx="3" fill="#060c17"/>
      <text x="22" y="36" fill="#fbbf24" font-size="8.5" font-weight="900" text-anchor="middle">${ovr}</text>
    </svg>`;
  }

  function radarSVG(attrs) {
    const keys = ['PAC', 'SHO', 'PAS', 'DRI', 'DEF', 'PHY'];
    const labels = ['Tốc độ', 'Dứt điểm', 'Chuyền', 'Rê bóng', 'Phòng ngự', 'Thể chất'];
    const cx = 115, cy = 110, R = 72;
    const pt = (i, val) => {
      const ang = -Math.PI / 2 + (i * 2 * Math.PI) / 6;
      const r = (val / 100) * R;
      return [+(cx + r * Math.cos(ang)).toFixed(1), +(cy + r * Math.sin(ang)).toFixed(1)];
    };
    const rings = [0.35, 0.7, 1].map(scale => {
      const pts = keys.map((_, i) => pt(i, scale * 100).join(',')).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="#1e293b" stroke-width="1"/>`;
    }).join('');
    const polyPts = keys.map((k, i) => pt(k ? i : 0, attrs[k] || 75).join(',')).join(' ');
    const lblNodes = keys.map((k, i) => {
      const [lx, ly] = pt(i, 122);
      return `<text x="${lx}" y="${ly}" fill="#cbd5e1" font-size="9.5" font-weight="700" text-anchor="middle">${labels[i]} (${attrs[k]})</text>`;
    }).join('');
    return `<svg width="230" height="220" viewBox="0 0 230 220">
      ${rings}
      <polygon points="${polyPts}" fill="rgba(16,185,129,0.32)" stroke="#10b981" stroke-width="2.2"/>
      ${lblNodes}
    </svg>`;
  }

  window.openPlayerRadarModal = function (playerId) {
    ensureExtendedState();
    let p = myClub().players.find(x => x.id === playerId) || (S.market || []).find(x => x.id === playerId);
    if (!p) return;
    enrichPlayerAttributes(p, 9);
    const gm = document.getElementById('generic-modal');
    document.getElementById('generic-modal-body').innerHTML = `
      <div class="card-title">
        <span>🧬 Hồ Sơ Chuyên Sâu: #${p.shirt} ${p.name} (${p.pos} • OVR ${p.ovr})</span>
        <button class="btn-dark" onclick="closeGenericModal()">✕</button>
      </div>
      <div class="grid g2" style="align-items:center;">
        <div class="radar-wrap">${radarSVG(p.attrs)}</div>
        <div>
          <div style="font-size:12.5px;line-height:1.8;margin-bottom:10px;">
            <div>• Tuổi: <b>${p.age}</b> | Tiềm năng: <b style="color:var(--em)">POT ${p.pot}</b></div>
            <div>• Định giá: <b style="color:var(--gold)">£${p.value}M</b> | Lương: <b>£${p.wage}M/vòng</b></div>
            <div>• Thống kê mùa này: <b>${p.goals || 0} bàn</b>, <b>${p.assists || 0} kiến tạo</b></div>
          </div>
          <div style="font-size:12px;font-weight:800;color:var(--gold);margin-bottom:5px;">⚡ Kỹ năng Đặc biệt (PlayStyles / Traits):</div>
          <div style="margin-bottom:12px;">
            ${(p.traits && p.traits.length) ? p.traits.map(t => `<span class="trait-chip">★ ${t}</span>`).join('') : '<span style="font-size:11.5px;color:var(--muted)">Chưa mở khóa kỹ năng đặc biệt</span>'}
          </div>
          ${myClub().players.some(x => x.id === p.id) ? `
            <div style="border-top:1px solid var(--border);padding-top:10px;">
              <div style="font-size:11.5px;color:var(--muted);margin-bottom:6px;">🎯 Huấn luyện Cá nhân (-£3.0M):</div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button class="btn" onclick="trainIndividual('${p.id}','SHO')">+3 Dứt điểm</button>
                <button class="btn" onclick="trainIndividual('${p.id}','PAS')">+3 Chuyền bóng</button>
                <button class="btn" onclick="trainIndividual('${p.id}','PAC')">+3 Tốc độ</button>
                <button class="btn-gold" onclick="unlockTrait('${p.id}')">🌟 Học Kỹ năng mới (-£6M)</button>
              </div>
            </div>` : ''}
        </div>
      </div>
    `;
    gm.style.display = 'flex';
  };

  window.trainIndividual = function (pid, statKey) {
    if (S.budget < 3) return toast('Cần £3.0M chi phí giáo án cá nhân!');
    const p = myClub().players.find(x => x.id === pid);
    if (!p) return;
    S.budget = +(S.budget - 3).toFixed(1);
    p.attrs[statKey] = cap(p.attrs[statKey] + 3);
    if (Math.random() < 0.45 && p.ovr < p.pot) p.ovr++;
    saveGame(); openPlayerRadarModal(pid); updateHeader();
    toast(`Đã nâng cấp chỉ số ${statKey} cho ${p.name}!`);
  };

  window.unlockTrait = function (pid) {
    if (S.budget < 6) return toast('Cần £6.0M để rèn Kỹ năng đặc biệt!');
    const p = myClub().players.find(x => x.id === pid);
    const pool = (TRAITS_BY_POS[p.pos] || TRAITS_BY_POS.MID).filter(t => !(p.traits || []).includes(t));
    if (!pool.length) return toast('Cầu thủ này đã sở hữu tối đa kỹ năng vị trí!');
    S.budget = +(S.budget - 6).toFixed(1);
    p.traits.push(pool[0]);
    saveGame(); openPlayerRadarModal(pid); updateHeader();
    toast(`🌟 ${p.name} đã lĩnh hội kỹ năng "${pool[0]}"!`);
  };

  /* --------------------------------------------------------------------------
     3. THÊM 2 TAB MỚI VÀO THANH ĐIỀU HƯỚNG & NÂNG CẤP CÁC TAB CŨ
     -------------------------------------------------------------------------- */
  function injectNavButtons() {
    const nav = document.querySelector('.bottom-nav');
    if (!nav || nav.querySelector('[data-tab="staff"]')) return;
    const editorBtn = nav.querySelector('[data-tab="editor"]');
    const b1 = document.createElement('button');
    b1.className = 'nav-btn'; b1.dataset.tab = 'staff';
    b1.innerHTML = '<span>🧠</span><span>Trợ lý & Kèm</span>';
    b1.onclick = () => switchTab('staff');

    const b2 = document.createElement('button');
    b2.className = 'nav-btn'; b2.dataset.tab = 'world';
    b2.innerHTML = '<span>🌍</span><span>Báo chí & ĐTQG</span>';
    b2.onclick = () => switchTab('world');

    nav.insertBefore(b1, editorBtn);
    nav.insertBefore(b2, editorBtn);
  }

  // Ghi đè mở rộng getTeamRatings để tính thêm Trợ lý HLV & Kèm người
  const origGetRatings = window.getTeamRatings;
  window.getTeamRatings = function (clubObj, isMyTeam = false) {
    const base = origGetRatings(clubObj, isMyTeam);
    if (isMyTeam && S && S.staff) {
      base.mid += Math.round((S.staff.assistant - 1) * 1.5);
      base.att += Math.round((S.staff.setpiece - 1) * 1.0);
      if (S.manMarkTarget !== 'auto') base.def += 2;
      base.ovr = Math.round((base.att + base.mid + base.def) / 3);
    }
    return base;
  };

  // Mở rộng renderView để hiển thị Áo đấu SVG, Deadline Day, PSR & 2 Tab mới
  const origRenderView = window.renderView;
  window.renderView = function () {
    ensureExtendedState();
    injectNavButtons();
    const box = document.getElementById('view-container');

    if (currentTab === 'staff') { updateHeader(); return renderStaffAndMarking(box); }
    if (currentTab === 'world') { updateHeader(); return renderWorldAndMedia(box); }

    origRenderView();

    // Hậu xử lý Tab Tổng quan: cảnh báo PSR & đề nghị hỏi mua của AI
    if (currentTab === 'overview') {
      if (S.budget < -15) {
        const alert = document.createElement('div');
        alert.className = 'psr-alert';
        alert.innerHTML = `⚠️ <b>CẢNH BÁO LUẬT CÔNG BẰNG TÀI CHÍNH (PSR):</b> Quỹ CLB đang âm <b>£${Math.abs(S.budget).toFixed(1)}M</b>! Nếu để âm dưới -£25M khi qua vòng, Ban tổ chức Ngoại Hạng Anh sẽ <b>trừ 8 điểm trực tiếp</b>!`;
        box.prepend(alert);
      }
      if (S.incomingBid) {
        const bid = S.incomingBid;
        const bidCard = document.createElement('div');
        bidCard.className = 'deadline-banner';
        bidCard.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <div style="font-weight:900;color:var(--gold);font-size:13.5px;">📨 ĐỀ NGHỊ CHUYỂN NHƯỢNG ĐỘT XUẤT TỪ ${bid.buyer.toUpperCase()}!</div>
              <div style="font-size:12px;margin-top:3px;">Họ đặt lên bàn đàm phán <b style="color:var(--em)">£${bid.amount}M</b> để hỏi mua trụ cột <b>${bid.playerName}</b> (giá gốc £${bid.baseVal}M). Từ chối có thể làm giảm nhẹ tinh thần cầu thủ.</div>
            </div>
            <div style="display:flex;gap:6px;">
              <button class="btn" onclick="respondIncomingBid(true)">✅ Đồng ý bán (+£${bid.amount}M)</button>
              <button class="btn-red" onclick="respondIncomingBid(false)">❌ Từ chối thẳng</button>
            </div>
          </div>`;
        box.prepend(bidCard);
      }
    }

    // Hậu xử lý Tab Đội hình: Thay chấm tròn bằng Áo đấu SVG + nút mở Radar 6 cạnh
    if (currentTab === 'squad') {
      const mc = myClub();
      document.querySelectorAll('.p-node').forEach((node, idx) => {
        const pid = S.lineupIds[idx];
        const p = mc.players.find(x => x.id === pid);
        const av = node.querySelector('.p-avatar');
        if (p && av) {
          av.classList.add('kit-mode');
          av.innerHTML = jerseySVG(mc.c1, mc.c2, p.shirt || (idx + 1), p.ovr);
          node.ondblclick = (e) => { e.stopPropagation(); openPlayerRadarModal(p.id); };
        }
      });
      const hint = document.createElement('div');
      hint.className = 'card';
      hint.style.marginTop = '10px';
      hint.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;font-size:12px;">
        <span>🧬 <b>Xem Biểu đồ Radar 6 cạnh & Kỹ năng (Traits):</b> Chọn cầu thủ bên dưới để huấn luyện cá nhân:</span>
        <select onchange="if(this.value)openPlayerRadarModal(this.value)">
          <option value="">-- Chọn cầu thủ xem Radar 6 chỉ số --</option>
          ${mc.players.map(p => `<option value="${p.id}">#${p.shirt} ${p.name} (${p.pos} - OVR ${p.ovr})</option>`).join('')}
        </select>
      </div>`;
      box.appendChild(hint);
    }

    // Hậu xử lý Tab Chuyển nhượng: Gắn sự kiện Deadline Day vào Vòng 4 & Vòng 20
    if (currentTab === 'transfer') {
      const isDeadline = (S.round === 4 || S.round === 20) && S.deadlineHours > 0;
      const topBanner = document.createElement('div');
      topBanner.className = isDeadline ? 'deadline-banner' : 'card';
      topBanner.style.marginBottom = '12px';
      topBanner.innerHTML = isDeadline ? `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div>
            <div style="font-weight:900;color:var(--gold);font-size:15px;">⏰ TRANSFER DEADLINE DAY — CÒN ${S.deadlineHours} GIỜ CUỐI!</div>
            <div style="font-size:12px;color:#fde68a;">Thị trường đang điên đảo! Bạn có thể săn thương vụ giảm giá 30% giờ chót hoặc đẩy giờ tiếp theo.</div>
          </div>
          <div style="display:flex;gap:6px;">
            <button class="btn-gold" onclick="advanceDeadlineHour()">⏳ Qua 2 giờ tiếp theo (Săn Flash Deal -30%)</button>
          </div>
        </div>`
      : `<div style="font-size:12px;color:var(--muted);">📅 <b>Lịch Phiên chợ Deadline Day (12h đếm ngược):</b> Diễn ra vào <b>Vòng 4</b> (Hè) và <b>Vòng 20</b> (Đông) • Luật PSR giới hạn nợ tối đa: <b>-£25.0M</b>.</div>`;
      box.prepend(topBanner);
    }
  };

  /* --------------------------------------------------------------------------
     4. LOGIC CHUYỂN NHƯỢNG AI, DEADLINE DAY & LUẬT CÔNG BẰNG TÀI CHÍNH PSR
     -------------------------------------------------------------------------- */
  window.advanceDeadlineHour = function () {
    if (S.deadlineHours <= 0) return;
    S.deadlineHours = Math.max(0, S.deadlineHours - 2);

    // Giảm giá 25% một ngôi sao trên chợ và AI mua bán chéo
    if (S.market.length) {
      const deal = S.market[Math.floor(Math.random() * S.market.length)];
      deal.value = Math.max(2, +(deal.value * 0.78).toFixed(1));
      pushNews('transfer', 'Sky Sports Deadline', `⚡ GIỜ CHÓT: Người đại diện hạ giá giải phóng ${deal.name} (OVR ${deal.ovr}) xuống chỉ còn £${deal.value}M!`, '@TransferInsider: "Món hời thực sự nếu chốt ngay!"');
      toast(`⚡ Flash Deal! ${deal.name} giảm giá còn £${deal.value}M!`);
    }
    triggerAITransferActivity();
    saveGame(); renderView();
  };

  function triggerAITransferActivity() {
    // CLB AI mua bán cầu thủ với nhau
    const buyers = S.clubs.filter(c => c.id !== S.myClubId && c.baseOvr >= 81);
    if (buyers.length && S.market.length && Math.random() < 0.55) {
      const buyer = buyers[Math.floor(Math.random() * buyers.length)];
      const starIdx = Math.floor(Math.random() * S.market.length);
      const star = S.market.splice(starIdx, 1)[0];
      buyer.players.push(star);
      S.market.push(parsePlayer(TRANSFER_STARS[Math.floor(Math.random() * TRANSFER_STARS.length)]));
      pushNews('transfer', 'BBC Sport', `🚨 CHÍNH THỨC: ${buyer.name} kích nổ bom tấn ${star.name} (OVR ${star.ovr}) với mức phí £${star.value}M!`, `@${buyer.id}_Fans: "Bổ sung quá chất lượng cho cuộc đua Top 4!"`);
    }

    // 28% cơ hội đại gia hỏi mua trụ cột của người chơi
    const mc = myClub();
    if (!S.incomingBid && mc.players.length > 15 && Math.random() < 0.28) {
      const stars = mc.players.slice().sort((a, b) => b.ovr - a.ovr).slice(0, 5);
      const target = stars[Math.floor(Math.random() * stars.length)];
      const giantNames = ['Real Madrid', 'Paris Saint-Germain', 'Bayern Munich', 'Manchester City', 'Barcelona'];
      const buyer = giantNames[Math.floor(Math.random() * giantNames.length)];
      const premium = +(target.value * (1.22 + Math.random() * 0.25)).toFixed(1);
      S.incomingBid = { playerId: target.id, playerName: target.name, buyer, amount: premium, baseVal: target.value };
      pushNews('breaking', 'Fabrizio Romano', `Here we go soon? ${buyer} chính thức gửi đề nghị £${premium}M hỏi mua ${target.name} của ${mc.name}!`, '@Fans: "Đừng bán trụ cột lúc này HLV ơi!"');
    }
  }

  window.respondIncomingBid = function (accept) {
    const bid = S.incomingBid;
    if (!bid) return;
    const mc = myClub();
    const idx = mc.players.findIndex(p => p.id === bid.playerId);
    if (accept && idx !== -1) {
      const p = mc.players.splice(idx, 1)[0];
      S.budget = +(S.budget + bid.amount).toFixed(1);
      S.lineupIds = S.lineupIds.filter(id => id !== p.id);
      ensureValidLineup();
      pushNews('transfer', 'Sky Sports', `💰 THƯƠNG VỤ HOÀN TẤT: ${mc.name} thu về £${bid.amount}M sau khi nhượng lại ${p.name} cho ${bid.buyer}.`, '@FinanceWatch: "Ngân sách CLB dư dả để tái đầu tư!"');
      toast(`Đã bán ${p.name} cho ${bid.buyer} thu về +£${bid.amount}M!`);
    } else if (idx !== -1) {
      mc.players[idx].morale = Math.max(55, mc.players[idx].morale - 9);
      toast(`Đã từ chối ${bid.buyer}! Tinh thần ${mc.players[idx].name} giảm nhẹ vì lỡ cơ hội.`);
    }
    S.incomingBid = null;
    saveGame(); renderView();
  };

  function checkPSRCompliance() {
    if (S.budget < -25 && S.psrDeductedSeason !== S.season) {
      S.psrDeductedSeason = S.season;
      myClub().pts -= 8;
      S.boardConfidence = Math.max(15, S.boardConfidence - 15);
      pushNews('breaking', 'Premier League Official', `⚖️ ÁN PHẠT PSR: ${myClub().name} bị trừ 8 điểm trực tiếp trên BXH Ngoại Hạng Anh do vi phạm quy tắc lợi nhuận & bền vững (âm quỹ quá £25M)!`, '@SkyKaveh: "Cú sốc lớn làm đảo lộn hoàn toàn cục diện giải đấu!"');
      toast('⚖️ ÁN PHẠT PSR: CLB bị trừ 8 điểm vì âm ngân sách vượt mức -£25M!');
    }
  }

  /* --------------------------------------------------------------------------
     5. TAB TRỢ LÝ HLV (STAFF) & KÈM NGƯỜI 1-KÈM-1 (MAN-MARKING)
     -------------------------------------------------------------------------- */
  function renderStaffAndMarking(box) {
    const mc = myClub();
    const task = getNextTask();
    const oppStars = (task.opp && task.opp.players)
      ? task.opp.players.slice().sort((a, b) => b.ovr - a.ovr).slice(0, 4)
      : (task.opp && task.opp.stars ? task.opp.stars.map(n => ({ name: n, ovr: 87, pos: 'FWD' })) : []);
    const myDefs = mc.players.filter(p => S.lineupIds.includes(p.id) && (p.pos === 'DEF' || p.pos === 'MID'));

    box.innerHTML = `
      <div class="card" style="margin-bottom:12px;border-color:var(--em);">
        <div class="card-title"><span>🔒 Chiến Thuật Kèm Người 1-Kèm-1 (Man-Marking) & Phạt Góc</span></div>
        <p style="font-size:12px;color:var(--muted);margin-bottom:10px;">Giao trung vệ/tiền vệ trụ khóa chặt ngòi nổ nguy hiểm nhất bên phía <b>${task.opp ? task.opp.name : 'đối thủ'}</b> (giảm 35% sát thương ngôi sao đó, người kèm tốn thêm +5% thể lực).</p>
        <div class="grid g2">
          <div>
            <label style="font-size:11.5px;color:var(--muted);">Cầu thủ của bạn làm nhiệm vụ đeo bám:</label>
            <select style="width:100%;margin-top:4px;" onchange="S.manMarkDefenderId=this.value;saveGame();toast('Đã giao nhiệm vụ kèm người!');">
              <option value="">-- Tự động phân công --</option>
              ${myDefs.map(d => `<option value="${d.id}" ${S.manMarkDefenderId === d.id ? 'selected' : ''}>${d.name} (${d.pos} - DEF ${d.attrs?.DEF || d.ovr})</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="font-size:11.5px;color:var(--muted);">Ngòi nổ đối phương cần phong tỏa:</label>
            <select style="width:100%;margin-top:4px;" onchange="S.manMarkTarget=this.value;saveGame();renderView();toast('Đã khóa mục tiêu kèm chặt!');">
              <option value="auto" ${S.manMarkTarget === 'auto' ? 'selected' : ''}>Không kèm riêng (Phòng ngự khu vực)</option>
              ${oppStars.map(op => `<option value="${op.name}" ${S.manMarkTarget === op.name ? 'selected' : ''}>🎯 Khóa chặt ${op.name} (OVR ${op.ovr})</option>`).join('')}
            </select>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-title"><span>🧠 Ban Huấn Luyện & Đội Ngũ Trợ Lý Chuyên Môn</span></div>
        <div class="grid g3">
          ${STAFF_CATALOG.map(st => {
            const lv = S.staff[st.key] || 1;
            const cost = lv * st.baseCost;
            return `<div class="staff-card">
              <div style="font-size:11px;color:var(--em);font-weight:800;">${st.role}</div>
              <div style="font-size:14px;font-weight:900;color:var(--gold);">${st.name} (${'⭐'.repeat(lv)})</div>
              <div style="font-size:11.5px;color:var(--muted);flex:1;">${st.desc}</div>
              ${lv >= st.maxLv
                ? '<span style="color:var(--em);font-size:12px;font-weight:800;">✅ Đẳng cấp 5 Sao Tối đa</span>'
                : `<button class="btn-gold" onclick="upgradeStaff('${st.key}',${cost})">⬆️ Nâng cấp lên ${lv + 1} Sao (£${cost}M)</button>`}
            </div>`;
          }).join('')}
        </div>
      </div>
    `;
  }

  window.upgradeStaff = function (key, cost) {
    if (S.budget < cost) return toast(`Cần £${cost}M để nâng cấp hợp đồng trợ lý!`);
    S.budget = +(S.budget - cost).toFixed(1);
    S.staff[key] = (S.staff[key] || 1) + 1;
    saveGame(); renderView(); toast('🧠 Đã nâng cấp đội ngũ Ban huấn luyện!');
  };

  /* --------------------------------------------------------------------------
     6. TAB TRUYỀN THÔNG MẠNG XÃ HỘI, QUẢ BÓNG VÀNG & ĐỘI TUYỂN QUỐC GIA
     -------------------------------------------------------------------------- */
  function pushNews(type, src, title, fan) {
    S.newsFeed ??= [];
    S.newsFeed.unshift({ type, src, title, fan, round: S.round });
    if (S.newsFeed.length > 18) S.newsFeed.length = 18;
  }

  function renderWorldAndMedia(box) {
    const nj = S.nationalJob;
    box.innerHTML = `
      <div class="grid g2">
        <div class="card" style="border-color:var(--gold);">
          <div class="card-title"><span>🌍 Kiêm Nhiệm Đội Tuyển Quốc Gia (World Cup)</span></div>
          ${!nj ? `
            <p style="font-size:12px;color:var(--muted);margin-bottom:10px;">Liên đoàn bóng đá các nước gửi lời mời HLV <b>${S.manager}</b> dẫn dắt ĐTQG chinh phục Cúp Vàng Thế Giới song song với công việc tại CLB:</p>
            <div class="grid g2">
              ${NATIONAL_TEAMS.map(nt => `<button class="btn-dark" style="text-align:left;padding:9px;" onclick="acceptNationalTeam('${nt.id}')">
                <div style="font-weight:800;color:var(--gold);">${nt.name}</div>
                <div style="font-size:10.5px;color:var(--muted);">OVR ${nt.ovr} • ${nt.stars[0]}, ${nt.stars[1]}</div>
              </button>`).join('')}
            </div>
          ` : `
            <div style="background:#08101d;padding:12px;border-radius:10px;margin-bottom:10px;">
              <div style="font-size:15px;font-weight:900;color:var(--gold);">${nj.name} (OVR ${nj.ovr})</div>
              <div style="font-size:11.5px;color:var(--muted);margin:4px 0 8px;">Trụ cột: ${nj.stars.join(', ')}</div>
              ${nj.wcWon ? `<div style="color:var(--em);font-weight:900;font-size:13.5px;margin-bottom:8px;">🏆 NHÀ VÔ ĐỊCH WORLD CUP THẾ GIỚI!</div>`
                : nj.wcDone ? `<div style="color:#f87171;margin-bottom:8px;">Đã dừng bước tại kỳ World Cup này.</div>`
                : `<div style="font-size:12.5px;margin-bottom:8px;">Lịch đấu: <b>${['Tứ kết World Cup','Bán kết World Cup','Chung kết World Cup'][nj.wcStep]}</b> gặp <b>${nj.opps[nj.wcStep].name}</b> (OVR ${nj.opps[nj.wcStep].ovr})</div>
                   <button class="btn-gold" onclick="playWorldCupMatch()">⚽ Thi đấu trận World Cup ngay</button>`}
              <button class="btn-dark" style="margin-left:6px;" onclick="resetWorldCupCampaign()">🔄 Kỳ World Cup mới / Đổi ĐTQG</button>
            </div>
          `}

          <div class="card-title" style="margin-top:12px;"><span>🌕 Lịch Sử Gala Quả Bóng Vàng (Ballon d'Or)</span></div>
          ${S.ballonDorHistory.length ? S.ballonDorHistory.map(b => `
            <div style="background:#08101d;padding:8px 10px;border-radius:8px;margin-bottom:6px;font-size:12px;">
              <b style="color:var(--gold)">Mùa ${b.season}:</b> 🏆 <b>${b.winner}</b> (${b.club}) — ${b.stats}
              <div style="font-size:11px;color:var(--muted)">👦 Golden Boy (Cậu Bé Vàng): <b>${b.goldenBoy}</b></div>
            </div>`).join('')
          : `<div style="font-size:11.5px;color:var(--muted);">Lễ trao giải Quả Bóng Vàng & Golden Boy diễn ra tự động vào cuối mỗi mùa giải (hoặc bấm tổ chức thử bên dưới).</div>
             <button class="btn-dark" style="margin-top:8px;" onclick="runBallonDorCeremony(true)">✨ Xem Bảng Đề Cử Quả Bóng Vàng Hiện Tại</button>`}
        </div>

        <div class="card">
          <div class="card-title"><span>📰 Tin Nóng Sky Sports / BBC & Phản Ứng CĐV</span></div>
          <div style="max-height:440px;overflow-y:auto;">
            ${(S.newsFeed || []).map(n => `
              <div class="news-item ${n.type}">
                <div class="news-source">${n.src} • Vòng ${n.round}</div>
                <div style="font-size:12.5px;font-weight:700;margin-top:3px;">${n.title}</div>
                <div class="fan-reply">💬 ${n.fan}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  window.acceptNationalTeam = function (id) {
    const nt = NATIONAL_TEAMS.find(x => x.id === id);
    if (!nt) return;
    const opps = WC_OPPONENTS.slice().sort(() => Math.random() - 0.5).slice(0, 3);
    S.nationalJob = { ...nt, wcStep: 0, wcWon: false, wcDone: false, opps };
    pushNews('breaking', 'FIFA Official', `🌍 Liên đoàn bóng đá bổ nhiệm HLV ${S.manager} dẫn dắt ${nt.name} tham dự VCK World Cup!`, '@WorldCupHub: "Sự kết hợp cực kỳ đáng chờ đợi!"');
    saveGame(); renderView(); toast(`Đã nhậm chức HLV trưởng ${nt.name}!`);
  };

  window.resetWorldCupCampaign = function () { S.nationalJob = null; saveGame(); renderView(); };

  window.playWorldCupMatch = function () {
    const nj = S.nationalJob;
    if (!nj || nj.wcDone) return;
    const opp = nj.opps[nj.wcStep];
    const diff = (nj.ovr - opp.ovr) * 0.09;
    const myG = Math.max(0, Math.round(1.4 + diff + (Math.random() * 2.2 - 0.9)));
    const opG = Math.max(0, Math.round(1.1 - diff + (Math.random() * 2.1 - 0.9)));
    const won = myG > opG || (myG === opG && Math.random() < 0.55);
    const pen = myG === opG ? (won ? ' (Pen 5-4)' : ' (Pen 3-4)') : '';
    const scorer = nj.stars[Math.floor(Math.random() * nj.stars.length)];

    if (won) {
      nj.wcStep++;
      if (nj.wcStep >= 3) {
        nj.wcWon = true; nj.wcDone = true;
        S.budget = +(S.budget + 20).toFixed(1);
        S.boardConfidence = 100;
        pushNews('breaking', 'FIFA World Cup', `🏆 ĐỈNH CAO THẾ GIỚI! ${nj.name} của HLV ${S.manager} đánh bại ${opp.name} ${myG}-${opG}${pen} (${scorer} tỏa sáng) để VÔ ĐỊCH WORLD CUP! Thưởng uy tín +£20M cho CLB!`, '@GlobalFootball: "Huyền thoại sống trên băng ghế chỉ đạo!"');
        toast(`🏆 VÔ ĐỊCH WORLD CUP CÙNG ${nj.name}! (+£20M thưởng uy tín)`);
      } else {
        pushNews('breaking', 'FIFA World Cup', `✅ ${nj.name} vượt qua ${opp.name} với tỷ số ${myG}-${opG}${pen} nhờ công ${scorer}!`, '@Fans: "Tiến thẳng tới cúp vàng!"');
        toast(`Thắng ${myG}-${opG}${pen}! Đi tiếp vào vòng trong World Cup!`);
      }
    } else {
      nj.wcDone = true;
      pushNews('breaking', 'FIFA World Cup', `💔 ${nj.name} dừng bước trước ${opp.name} (${myG}-${opG}${pen}) sau trận cầu quả cảm.`, '@Fans: "Ngẩng cao đầu hướng tới giải lần sau!"');
      toast(`Thua ${myG}-${opG}${pen} trước ${opp.name}.`);
    }
    saveGame(); renderView();
  };

  window.runBallonDorCeremony = function (previewOnly = false) {
    const candidates = [];
    S.clubs.forEach(c => c.players.forEach(p => {
      const score = p.ovr * 1.2 + (p.goals || 0) * 2.6 + (p.assists || 0) * 1.7 + (c.pts || 0) * 0.25;
      candidates.push({ p, club: c.name, score });
    }));
    candidates.sort((a, b) => b.score - a.score);
    const winner = candidates[0];
    const u21 = candidates.filter(x => x.p.age <= 21)[0] || candidates[1];

    if (!previewOnly) {
      S.ballonDorHistory.unshift({
        season: S.season,
        winner: winner.p.name,
        club: winner.club,
        stats: `${winner.p.goals} bàn, ${winner.p.assists} kiến tạo (OVR ${winner.p.ovr})`,
        goldenBoy: `${u21.p.name} (${u21.club}, ${u21.p.age}t)`
      });
      pushNews('breaking', 'France Football', `🌕 QUẢ BÓNG VÀNG MÙA ${S.season}: ${winner.p.name} (${winner.club}) chính thức đăng quang! Giải Golden Boy thuộc về ${u21.p.name}.`, '@BallonDor: "Hoàn toàn xứng đáng với phong độ hủy diệt!"');
    } else {
      toast(`Đẫn đầu cuộc đua QBV hiện tại: 1. ${winner.p.name} (${winner.club}) • Golden Boy: ${u21.p.name}`);
    }
  };

  /* --------------------------------------------------------------------------
     7. ENGINE SÂN 2D THỰC TẾ: CHUYỀN BÓNG PHỐI HỢP, SÚT BÓNG & THỜI TIẾT
     -------------------------------------------------------------------------- */
  constWEATHERS = [
    { id: 'sun', label: '☀️ Nắng đẹp (Mặt sân khô chuẩn)', passAcc: 1.0, drainMod: 1.0, rain: 0, snow: 0 },
    { id: 'rain', label: '🌧️ Mưa lớn Anh Quốc (Sân trơn, bóng ướt)', passAcc: 0.90, drainMod: 1.15, rain: 65, snow: 0 },
    { id: 'snow', label: '❄️ Tuyết rơi lạnh giá (Bóng cam, giảm tốc)', passAcc: 0.86, drainMod: 1.22, rain: 0, snow: 50 }
  ];

  // Ghi đè openMatchModal để gắn Thời tiết, hạt mưa/tuyết & AI chuyền bóng thật
  const origOpenMatch = window.openMatchModal;
  window.openMatchModal = function () {
    ensureExtendedState();
    origOpenMatch();
    if (!M) return;

    const wRand = Math.random();
    M.weather = wRand < 0.55 ? constWEATHERS[0] : wRand < 0.85 ? constWEATHERS[1] : constWEATHERS[2];
    M.particles = Array.from({ length: M.weather.rain || M.weather.snow || 0 }, () => ({
      x: Math.random() * 640, y: Math.random() * 400, sp: 3 + Math.random() * 4
    }));

    // Thiết lập tọa độ đội hình thực tế cho 22 cầu thủ trên Canvas (GK -> DEF -> MID -> FWD)
    const homeCoords = [
      [42,200], [125,75],[118,155],[118,245],[125,325],
      [235,90],[225,200],[235,310], [345,95],[365,200],[345,305]
    ];
    const awayCoords = homeCoords.map(([x, y]) => [640 - x, y]);
    M.dots = [...homeCoords.map((c, i) => ({ home: true, idx: i, baseX: c[0], baseY: c[1], x: c[0], y: c[1] })),
              ...awayCoords.map((c, i) => ({ home: false, idx: i, baseX: c[0], baseY: c[1], x: c[0], y: c[1] }))];
    M.carrierIdx = 6; // Tiền vệ trung tâm giữ bóng giao bóng
    M.passTarget = null;
    M.shotAnim = 0;

    const compEl = document.getElementById('m-comp-label');
    compEl.innerHTML = `${M.task.compName} &nbsp;|&nbsp; <span class="weather-pill">${M.weather.label}</span>`;
    if (S.manMarkTarget && S.manMarkTarget !== 'auto') {
      addMatchLog(`🔒 Chiến thuật: Hàng thủ nhận lệnh theo kèm sát từng bước chân của <b>${S.manMarkTarget}</b>!`, true);
    }
    addMatchLog(`🌦️ Thời tiết tại sân: <b>${M.weather.label}</b>.`);
  };

  // Ghi đè animateCanvas bằng mô phỏng chuyền bóng phối hợp -> dốc biên -> dứt điểm + vẽ áo số + mưa/tuyết
  window.animateCanvas = function () {
    const cvs = document.getElementById('matchCanvas');
    if (!cvs || !M) return;
    const ctx = cvs.getContext('2d');
    ctx.clearRect(0, 0, 640, 400);

    // 1. Mặt sân cỏ (phủ ánh trắng nhẹ nếu có tuyết)
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = M.weather?.id === 'snow'
        ? (i % 2 === 0 ? '#2b6e57' : '#24614c')
        : (i % 2 === 0 ? '#0d6b43' : '#0b5d3a');
      ctx.fillRect(i * 80, 0, 80, 400);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.62)'; ctx.lineWidth = 2;
    ctx.strokeRect(16, 16, 608, 368);
    ctx.beginPath(); ctx.moveTo(320, 16); ctx.lineTo(320, 384); ctx.stroke();
    ctx.beginPath(); ctx.arc(320, 200, 50, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeRect(16, 115, 82, 170); ctx.strokeRect(542, 115, 82, 170);
    // Khung thành 2 bên
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(6, 165, 10, 70); ctx.fillRect(624, 165, 10, 70);

    // 2. AI Di chuyển đội hình & Chuyền/Sút bóng thực tế
    if (!M.finished && M.dots && M.dots.length === 22) {
      const carrier = M.dots[M.carrierIdx] || M.dots[0];
      const attDir = carrier.home ? 1 : -1;

      M.dots.forEach((d, i) => {
        const push = (M.ball.x - 320) * 0.24 + (d.home === carrier.home ? attDir * 22 : 0);
        const tx = Math.min(608, Math.max(30, d.baseX + push + Math.sin(Date.now() / 420 + i) * 8));
        const ty = Math.min(372, Math.max(28, d.baseY + (M.ball.y - 200) * 0.18 + Math.cos(Date.now() / 480 + i) * 7));
        d.x += (tx - d.x) * 0.055 * M.speed;
        d.y += (ty - d.y) * 0.055 * M.speed;
      });

      if (M.passTarget) {
        const dx = M.passTarget.x - M.ball.x, dy = M.passTarget.y - M.ball.y;
        const dist = Math.hypot(dx, dy);
        const bSpeed = (M.passTarget.isShot ? 9.5 : 6.2) * Math.min(2.5, M.speed);
        // Vẽ tia quỹ đạo đường chuyền/cú sút
        ctx.beginPath(); ctx.setLineDash([4, 4]);
        ctx.strokeStyle = M.passTarget.isShot ? 'rgba(251,191,36,0.7)' : 'rgba(255,255,255,0.28)';
        ctx.moveTo(M.ball.x, M.ball.y); ctx.lineTo(M.passTarget.x, M.passTarget.y); ctx.stroke(); ctx.setLineDash([]);

        if (dist <= bSpeed + 2) {
          if (M.passTarget.isShot) {
            // Thủ môn đối phương cản phá và phát bóng lên
            M.carrierIdx = carrier.home ? 11 : 0;
          } else {
            M.carrierIdx = M.passTarget.nextIdx;
          }
          M.passTarget = null;
        } else {
          M.ball.x += (dx / dist) * bSpeed;
          M.ball.y += (dy / dist) * bSpeed;
        }
      } else {
        M.ball.x = carrier.x + attDir * 7;
        M.ball.y = carrier.y + 3;
        if (Math.random() < 0.06 * M.speed) {
          const sameSide = M.dots.map((d, idx) => ({ d, idx })).filter(o => o.d.home === carrier.home && o.idx !== M.carrierIdx);
          // Nếu tiền đạo ở gần vòng cấm -> Tung cú dứt điểm về khung thành!
          const nearBox = (carrier.home && carrier.x > 425) || (!carrier.home && carrier.x < 215);
          if (nearBox && Math.random() < 0.42) {
            M.passTarget = { x: carrier.home ? 620 : 20, y: 175 + Math.random() * 50, isShot: true };
          } else if (Math.random() < 0.82 * (M.weather?.passAcc || 1)) {
            // Ưu tiên chuyền lên tuyến trên
            const forwardOpts = sameSide.filter(o => carrier.home ? o.d.x > carrier.x - 20 : o.d.x < carrier.x + 20);
            const pick = (forwardOpts.length ? forwardOpts : sameSide)[Math.floor(Math.random() * (forwardOpts.length || sameSide.length))];
            M.passTarget = { x: pick.d.x, y: pick.d.y, nextIdx: pick.idx, isShot: false };
          } else {
            // Bị đối phương cắt đường chuyền
            const oppIndices = M.dots.map((d, idx) => ({ d, idx })).filter(o => o.d.home !== carrier.home);
            const inter = oppIndices[Math.floor(Math.random() * oppIndices.length)];
            M.passTarget = { x: inter.d.x, y: inter.d.y, nextIdx: inter.idx, isShot: false };
          }
        }
      }
    }

    // 3. Vẽ 22 cầu thủ kèm số áo
    M.dots.forEach((d, idx) => {
      ctx.beginPath(); ctx.arc(d.x, d.y, 9, 0, Math.PI * 2);
      ctx.fillStyle = d.home ? (M.homeTeam.c1 || '#ef4444') : (M.awayTeam.c1 || '#3b82f6');
      ctx.fill();
      ctx.lineWidth = idx === M.carrierIdx ? 2.5 : 1.5;
      ctx.strokeStyle = idx === M.carrierIdx ? '#fbbf24' : '#ffffff';
      ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText((idx % 11) + 1, d.x, d.y + 3);
    });

    // 4. Vẽ quả bóng (bóng cam khi trời tuyết)
    ctx.beginPath(); ctx.arc(M.ball.x, M.ball.y, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = M.weather?.id === 'snow' ? '#f97316' : '#fbbf24';
    ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 1.2; ctx.stroke();

    // 5. Hiệu ứng Thời tiết Mưa / Tuyết rơi trên sân
    if (M.particles && M.particles.length) {
      ctx.strokeStyle = 'rgba(186,230,253,0.55)';
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      M.particles.forEach(pt => {
        if (M.weather.id === 'rain') {
          ctx.beginPath(); ctx.moveTo(pt.x, pt.y); ctx.lineTo(pt.x - 2, pt.y + 9); ctx.stroke();
          pt.y += pt.sp * 2.2; pt.x -= 0.8;
        } else {
          ctx.beginPath(); ctx.arc(pt.x, pt.y, 2.2, 0, Math.PI * 2); ctx.fill();
          pt.y += pt.sp * 0.45; pt.x += Math.sin(pt.y / 15) * 0.6;
        }
        if (pt.y > 400) { pt.y = -5; pt.x = Math.random() * 640; }
        if (pt.x < 0) pt.x = 640;
      });
    }

    if (document.getElementById('match-modal').style.display === 'flex') {
      M.animId = requestAnimationFrame(window.animateCanvas);
    }
  };

  // Mở rộng từng phút thi đấu: thêm Phạt góc (HLV Set-Piece) & Trợ lý nhắc thay người
  const origStepMinute = window.stepMatchMinute;
  window.stepMatchMinute = function (silentMode = false) {
    if (!M || M.finished) return;
    // Tình huống cố định Phạt góc do HLV Bóng chết chỉ đạo
    const cornerChance = 0.0045 + ((S.staff?.setpiece || 1) - 1) * 0.0018;
    if (Math.random() < cornerChance) {
      // Đẩy các trung vệ lên vòng cấm trên Canvas
      M.dots.forEach((d, i) => { if ((M.isHome && d.home && i <= 4) || (!M.isHome && !d.home && i >= 12 && i <= 15)) d.x = M.isHome ? 565 : 75; });
      if (Math.random() < 0.35 + (S.staff?.setpiece || 1) * 0.05) {
        addMatchLog(`🚩 ${M.min + 1}': Bài đánh phạt góc sở trường của Ban huấn luyện phát huy tác dụng!`, true);
        scoreGoal(true, silentMode, false);
      } else if (!silentMode) {
        addMatchLog(`🚩 ${M.min + 1}': Pha dàn xếp đá phạt góc nguy hiểm khiến khung thành đối phương chao đảo!`);
      }
    }

    // Trợ lý chiến thuật cảnh báo cầu thủ xuống sức ở phút 65
    if (!silentMode && M.min === 64 && (S.staff?.assistant || 1) >= 2 && M.subsLeft > 0) {
      addMatchLog(`🧠 Trợ lý HLV nhắc nhở: "Phút 65 rồi, hãy bấm nút Thay người nhanh để làm mới đôi chân tuyến giữa!"`, true);
    }

    origStepMinute(silentMode);
  };

  // Sau khi kết thúc trận đấu: Sinh tin tức báo chí, kiểm tra PSR, AI chuyển nhượng & Reset Deadline Day
  const origFinishMatch = window.finishMatch;
  window.finishMatch = function () {
    const prevRound = S.round;
    origFinishMatch();

    // Giảm hao thể lực nhờ HLV Thể lực & trừ thêm chút thể lực người kèm 1-1
    const fitBonus = ((S.staff?.fitness || 1) - 1) * 2;
    myClub().players.forEach(p => {
      if (S.lineupIds.includes(p.id)) p.fitness = Math.min(100, p.fitness + fitBonus);
      if (p.id === S.manMarkDefenderId && S.manMarkTarget !== 'auto') p.fitness = Math.max(40, p.fitness - 5);
    });

    const myG = M.isHome ? M.hG : M.aG;
    const opG = M.isHome ? M.aG : M.hG;
    const oppName = M.task.opp.name;
    if (myG > opG) {
      pushNews('breaking', 'Sky Sports', `🔥 CHIẾN THẮNG THUYẾT PHỤC: ${myClub().name} hạ gục ${oppName} với tỷ số ${myG}-${opG}!`, '@PremierLeagueFans: "Thứ bóng đá tấn công mãn nhãn của HLV trưởng!"');
    } else if (myG < opG) {
      pushNews('normal', 'BBC Sport', `📉 Cú sảy chân: ${myClub().name} để thua ${myG}-${opG} trước ${oppName}.`, '@Punditry: "Hàng phòng ngự cần tập trung hơn ở những phút cuối."');
    } else {
      pushNews('normal', 'The Athletic', `⚖️ Chia điểm kịch tính: ${myClub().name} hòa ${myG}-${opG} trước ${oppName} (xG: ${M.hXG.toFixed(2)} - ${M.aXG.toFixed(2)}).`, '@xG_Philosophy: "Thế trận giằng co đến tận phút bù giờ!"');
    }

    if (S.round === 4 || S.round === 20) S.deadlineHours = 12;
    if (prevRound !== S.round) {
      triggerAITransferActivity();
      checkPSRCompliance();
    }
    saveGame();
  };

  // Cuối mùa tự động trao giải Quả Bóng Vàng trước khi sang mùa mới
  const origAdvanceSeason = window.advanceToNextSeason;
  window.advanceToNextSeason = function () {
    runBallonDorCeremony(false);
    origAdvanceSeason();
    ensureExtendedState();
    saveGame();
  };

  // Khởi chạy ngay khi tải trang
  setTimeout(() => {
    if (ensureExtendedState()) {
      injectNavButtons();
      renderView();
    }
  }, 120);
})();