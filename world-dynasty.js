/* ============================================================================
   MODULE MỤC 2, 3, 4, 5 & 6 - EUROPEAN SUPER WORLD & DYNASTY STORYLINE:
   2. 5 Giải VĐQG Châu Âu, Nhảy việc xuyên biên giới & Champions League 36 đội (Swiss Model)
   3. Hệ thống Siêu Cò (Super Agents) & Xử lý Scandal / Drama Hậu trường
   4. Phim tài liệu cuối mùa "All or Nothing" & Bàn tròn Pundit TV (Neville / Carragher / Keane)
   5. Thế giới Tương lai: Huyền thoại giải nghệ làm HLV đối thủ & Regen Con trai Huyền thoại
   6. Báo cáo Mổ băng Đối thủ trước giờ bóng lăn (Live Opposition Tactical Counter)
   ============================================================================ */

(function () {
  if (window.__WORLD_DYNASTY_LOADED__) return;
  window.__WORLD_DYNASTY_LOADED__ = true;

  /* --------------------------------------------------------------------------
     1. CƠ SỞ DỮ LIỆU ĐA GIẢI ĐẤU CHÂU ÂU, SIÊU CÒ & HUYỀN THOẠI
     -------------------------------------------------------------------------- */
  const EURO_LEAGUES = {
    EPL: { name: 'Ngoại Hạng Anh 🏴󠁧󠁢󠁥󠁮󠁧󠁿', coef: 104.5 },
    LALIGA: {
      name: 'La Liga (Tây Ban Nha) 🇪🇸', coef: 96.2,
      clubs: [
        { id:'rma', name:'Real Madrid', c1:'#ffffff', c2:'#fbbf24', stadium:'Santiago Bernabeu', budget:145, ovr:90, roster:'Thibaut Courtois|GK|89|32,Andriy Lunin|GK|82|25,Antonio Rudiger|DEF|88|31,Eder Militao|DEF|86|26,Dani Carvajal|DEF|86|32,Ferland Mendy|DEF|83|29,Aurelien Tchouameni|MID|85|24,Federico Valverde|MID|88|26,Jude Bellingham|MID|90|21,Eduardo Camavinga|MID|85|21,Luka Modric|MID|85|39,Arda Guler|MID|81|19,Kylian Mbappe|FWD|91|25,Vinicius Junior|FWD|90|24,Rodrygo|FWD|86|23,Endrick|FWD|79|18' },
        { id:'bar', name:'FC Barcelona', c1:'#a50044', c2:'#004d98', stadium:'Spotify Camp Nou', budget:95, ovr:88, roster:'Marc-Andre ter Stegen|GK|88|32,Inaki Pena|GK|79|25,Ronald Araujo|DEF|86|25,Jules Kounde|DEF|86|25,Pau Cubarsi|DEF|82|17,Alejandro Balde|DEF|83|21,Pedri|MID|88|21,Gavi|MID|84|20,Frenkie de Jong|MID|86|27,Dani Olmo|MID|85|26,Fermin Lopez|MID|80|21,Marc Casado|MID|79|21,Lamine Yamal|FWD|89|17,Robert Lewandowski|FWD|88|36,Raphinha|FWD|86|27,Ferran Torres|FWD|81|24' },
        { id:'atm', name:'Atletico Madrid', c1:'#cb3524', c2:'#ffffff', stadium:'Riyadh Air Metropolitano', budget:85, ovr:85, roster:'Jan Oblak|GK|88|31,Juan Musso|GK|79|30,Jose Maria Gimenez|DEF|84|29,Robin Le Normand|DEF|83|27,Marcos Llorente|DEF|84|29,Nahuel Molina|DEF|81|26,Rodrigo De Paul|MID|84|30,Koke|MID|82|32,Conor Gallagher|MID|83|24,Pablo Barrios|MID|80|21,Samuel Lino|MID|82|24,Antoine Griezmann|FWD|88|33,Julian Alvarez|FWD|86|24,Alexander Sorloth|FWD|83|28,Angel Correa|FWD|81|29' },
        { id:'soc', name:'Real Sociedad', c1:'#0067b1', c2:'#ffffff', stadium:'Reale Arena', budget:62, ovr:82, roster:'Alex Remiro|GK|84|29,Igor Zubeldia|DEF|81|27,Nayef Aguerd|DEF|81|28,Jon Aramburu|DEF|78|22,Javi Lopez|DEF|78|22,Martin Zubimendi|MID|85|25,Brais Mendez|MID|82|27,Luka Sucic|MID|79|22,Sergio Gomez|MID|79|24,Takefusa Kubo|FWD|84|23,Mikel Oyarzabal|FWD|84|27,Orri Oskarsson|FWD|77|20,Sheraldo Becker|FWD|78|29,Ander Barrenetxea|FWD|79|22' }
      ]
    },
    SERIEA: {
      name: 'Serie A (Ý) 🇮🇹', coef: 93.8,
      clubs: [
        { id:'int', name:'Inter Milan', c1:'#010e80', c2:'#000000', stadium:'Giuseppe Meazza', budget:92, ovr:87, roster:'Yann Sommer|GK|87|35,Josep Martinez|GK|79|26,Alessandro Bastoni|DEF|87|25,Benjamin Pavard|DEF|84|28,Federico Dimarco|DEF|86|26,Denzel Dumfries|DEF|83|28,Nicolo Barella|MID|87|27,Hakan Calhanoglu|MID|87|30,Henrikh Mkhitaryan|MID|83|35,Davide Frattesi|MID|82|25,Piotr Zielinski|MID|83|30,Lautaro Martinez|FWD|89|27,Marcus Thuram|FWD|85|27,Mehdi Taremi|FWD|81|32,Marko Arnautovic|FWD|78|35' },
        { id:'mil', name:'AC Milan', c1:'#fb090b', c2:'#000000', stadium:'San Siro', budget:84, ovr:85, roster:'Mike Maignan|GK|87|29,Marco Sportiello|GK|77|32,Theo Hernandez|DEF|87|27,Fikayo Tomori|DEF|83|26,Strahinja Pavlovic|DEF|80|23,Emerson Royal|DEF|79|25,Tijjani Reijnders|MID|85|26,Youssouf Fofana|MID|83|25,Ruben Loftus-Cheek|MID|81|28,Yunus Musah|MID|78|21,Rafael Leao|FWD|86|25,Christian Pulisic|FWD|85|26,Alvaro Morata|FWD|83|32,Tammy Abraham|FWD|80|27,Samuel Chukwueze|FWD|80|25' },
        { id:'juv', name:'Juventus', c1:'#111111', c2:'#ffffff', stadium:'Allianz Stadium', budget:88, ovr:85, roster:'Michele Di Gregorio|GK|82|27,Mattia Perin|GK|79|31,Gleison Bremer|DEF|86|27,Andrea Cambiaso|DEF|83|24,Federico Gatti|DEF|81|26,Pierre Kalulu|DEF|80|24,Teun Koopmeiners|MID|85|26,Douglas Luiz|MID|83|26,Khephren Thuram|MID|81|23,Manuel Locatelli|MID|82|26,Weston McKennie|MID|80|26,Dusan Vlahovic|FWD|85|24,Kenan Yildiz|FWD|81|19,Francisco Conceicao|FWD|81|21,Nicolas Gonzalez|FWD|82|26' }
      ]
    },
    BUNDES: {
      name: 'Bundesliga (Đức) 🇩🇪', coef: 90.4,
      clubs: [
        { id:'bay', name:'Bayern Munich', c1:'#dc052d', c2:'#ffffff', stadium:'Allianz Arena', budget:120, ovr:88, roster:'Manuel Neuer|GK|86|38,Daniel Peretz|GK|75|24,Dayot Upamecano|DEF|84|26,Kim Min-jae|DEF|84|27,Alphonso Davies|DEF|84|24,Raphael Guerreiro|DEF|82|30,Joshua Kimmich|MID|87|29,Jamal Musiala|MID|89|21,Aleksandar Pavlovic|MID|81|20,Joao Palhinha|MID|85|29,Leon Goretzka|MID|83|29,Harry Kane|FWD|90|31,Michael Olise|FWD|85|22,Kingsley Coman|FWD|84|28,Leroy Sane|FWD|84|28,Serge Gnabry|FWD|82|29' },
        { id:'lev', name:'Bayer Leverkusen', c1:'#e32221', c2:'#111111', stadium:'BayArena', budget:86, ovr:86, roster:'Lukas Hradecky|GK|83|34,Matej Kovar|GK|77|24,Jonathan Tah|DEF|86|28,Edmond Tapsoba|DEF|84|25,Piero Hincapie|DEF|83|22,Alejandro Grimaldo|DEF|86|29,Jeremie Frimpong|DEF|85|23,Granit Xhaka|MID|86|32,Exequiel Palacios|MID|84|26,Florian Wirtz|MID|89|21,Aleix Garcia|MID|83|27,Victor Boniface|FWD|85|23,Patrik Schick|FWD|82|28,Martin Terrier|FWD|81|27' },
        { id:'bvb', name:'Borussia Dortmund', c1:'#fde100', c2:'#111111', stadium:'Signal Iduna Park', budget:78, ovr:84, roster:'Gregor Kobel|GK|87|26,Nico Schlotterbeck|DEF|84|24,Waldemar Anton|DEF|82|28,Julian Ryerson|DEF|81|26,Yan Couto|DEF|80|22,Julian Brandt|MID|85|28,Marcel Sabitzer|MID|83|30,Pascal Gross|MID|82|33,Felix Nmecha|MID|80|24,Emre Can|MID|81|30,Serhou Guirassy|FWD|85|28,Karim Adeyemi|FWD|81|22,Donyell Malen|FWD|82|25,Jamie Gittens|FWD|81|20' }
      ]
    },
    LIGUE1: {
      name: 'Ligue 1 (Pháp) 🇫🇷', coef: 85.1,
      clubs: [
        { id:'psg', name:'Paris Saint-Germain', c1:'#004170', c2:'#da291c', stadium:'Parc des Princes', budget:135, ovr:87, roster:'Gianluigi Donnarumma|GK|88|25,Matvey Safonov|GK|80|25,Marquinhos|DEF|87|30,Achraf Hakimi|DEF|86|25,Nuno Mendes|DEF|84|22,Willian Pacho|DEF|82|23,Vitinha|MID|86|24,Joao Neves|MID|84|20,Warren Zaire-Emery|MID|83|18,Fabian Ruiz|MID|84|28,Ousmane Dembele|FWD|86|27,Bradley Barcola|FWD|84|22,Goncalo Ramos|FWD|82|23,Desire Doue|FWD|80|19,Lee Kang-in|FWD|81|23' }
      ]
    }
  };

  const SUPER_AGENTS = [
    { id: 'mendes', name: 'Jorge Mendes (Gestifute)', style: 'Lịch thiệp, chuyên sao Bồ Đào Nha & La Liga', rel: 65, feePct: 10 },
    { id: 'pimienta', name: 'Rafaela Pimenta (One Agency)', style: 'Cứng rắn, đại diện siêu tiền đạo & sao trẻ', rel: 55, feePct: 14 },
    { id: 'zahavi', name: 'Pini Zahavi (Gol International)', style: 'Cáo già thương trường, thích bom tấn lương cao', rel: 60, feePct: 12 },
    { id: 'barnett', name: 'Jonathan Barnett (CAA Stellar)', style: 'Ông trùm cầu thủ bản địa Anh Quốc', rel: 70, feePct: 9 }
  ];

  const SWISS_36_POOL = [
    ['Real Madrid',90],['Manchester City',90],['Bayern Munich',88],['FC Barcelona',88],['Arsenal',88],['Liverpool',88],
    ['Inter Milan',87],['Paris Saint-Germain',87],['Bayer Leverkusen',86],['Atletico Madrid',85],['AC Milan',85],['Juventus',85],
    ['Borussia Dortmund',84],['Chelsea',84],['Aston Villa',83],['Atalanta',84],['Sporting CP',83],['SL Benfica',82],
    ['RB Leipzig',83],['AS Monaco',82],['FC Porto',82],['PSV Eindhoven',81],['Feyenoord',80],['Lille OSC',81],
    ['Napoli',84],['Real Sociedad',82],['Girona FC',80],['VfB Stuttgart',81],['Bologna FC',79],['Celtic FC',78],
    ['Club Brugge',78],['Shakhtar Donetsk',77],['Red Bull Salzburg',77],['Dinamo Zagreb',76],['Sparta Prague',76],['Young Boys',75]
  ];

  const SCANDAL_TEMPLATES = [
    {
      title: '🍾 Lộ ảnh đi hộp đêm tới 3 giờ sáng trước trận đấu!',
      desc: 'Báo chí lá cải The Sun tung ảnh cầu thủ bị bắt gặp tiệc tùng quá giờ giới nghiêm của CLB.',
      fineText: '🔨 Phạt 2 tuần lương & Tập cùng đội trẻ (+5 Uy quyền BLĐ, -12 Tinh thần cầu thủ)',
      shieldText: '🛡️ Đứng ra bảo vệ trước truyền thông (+10 Tinh thần cầu thủ, -5 Uy tín BLĐ)',
      talkText: '⚖️ Cảnh cáo nội bộ kín đáo (Cân bằng, tránh xáo trộn phòng thay đồ)'
    },
    {
      title: '🎙️ Phát ngôn gây sốc trên Podcast đòi tăng lương & đá chính!',
      desc: 'Tay đại diện xúi giục cầu thủ lên sóng truyền hình phàn nàn về vai trò chiến thuật hiện tại.',
      fineText: '🔨 Treo giò nội bộ 1 trận & Cảnh cáo Siêu cò (+6 Kỷ luật đội, -15 Quan hệ đại diện)',
      shieldText: '💸 Nhượng bộ thưởng nóng £1.5M để dập tắt tin đồn (-£1.5M, +12 Tinh thần)',
      talkText: '🤝 Họp riêng cam kết xoay tua hợp lý (+4 Tinh thần)'
    },
    {
      title: '🚗 Đi tập muộn do mải quay quảng cáo thương hiệu riêng!',
      desc: 'Toàn đội phải chờ 30 phút ngoài sân tập dưới trời mưa vì ngôi sao đến trễ.',
      fineText: '🔨 Phạt tiền sung quỹ từ thiện đội bóng (+4 Đoàn kết phòng thay đồ, -6 Tinh thần cá nhân)',
      shieldText: '🙈 Bỏ qua vì đây là công thần (Trụ cột khác hơi phật ý -3 Đoàn kết)',
      talkText: '⏱️ Yêu cầu xin lỗi trước toàn đội (+3 Đoàn kết)'
    }
  ];

  /* --------------------------------------------------------------------------
     2. ĐỒNG BỘ DỮ LIỆU THẾ GIỚI ĐỘNG VÀO GAME STATE (S)
     -------------------------------------------------------------------------- */
  function ensureDynastyState() {
    if (typeof S === 'undefined' || !S || !S.clubs) return false;

    S.currentLeagueKey ??= 'EPL';
    S.agents ??= JSON.parse(JSON.stringify(SUPER_AGENTS));
    S.activeScandal ??= null;
    S.jobOffers ??= [];
    S.punditDebate ??= [];
    S.retiredLegendsManagers ??= []; // [{ name, formerClub, managingClub, style, ovr }]
    S.lastDocumentary ??= null;
    S.scoutCounterApplied ??= -1; // Vòng đấu đã bấm khắc chế

    // Gán đại diện (Agent) cho cầu thủ trên thị trường & đội nhà
    const assignAgent = (p, i) => {
      if (!p.agentId) p.agentId = S.agents[i % S.agents.length].id;
    };
    S.clubs.forEach(c => c.players.forEach((p, i) => assignAgent(p, i)));
    (S.market || []).forEach((p, i) => assignAgent(p, i));

    // Bảng phân hạng 36 đội Champions League Swiss Model (8 lượt trận)
    if (!S.uclSwiss || !S.uclSwiss.table || S.uclSwiss.season !== S.season) {
      initUCLSwissTable();
    }
    return true;
  }

  function initUCLSwissTable() {
    const mc = myClub();
    const rows = SWISS_36_POOL.map(([name, ovr]) => ({
      name, ovr, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0, isMe: name.toLowerCase() === mc.name.toLowerCase()
    }));
    if (!rows.some(r => r.isMe)) {
      rows[rows.length - 1] = { name: mc.name, ovr: 84, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0, isMe: true };
    }
    S.uclSwiss = { season: S.season, matchday: 0, table: rows };
  }

  /* --------------------------------------------------------------------------
     3. CSS CHO STUDIO PUNDIT, PHIM ALL OR NOTHING & CHÂU ÂU
     -------------------------------------------------------------------------- */
  const st = document.createElement('style');
  st.textContent = `
    .scout-opp-box {
      background: linear-gradient(135deg, rgba(6, 78, 59, 0.45), rgba(15, 23, 42, 0.92));
      border: 1.5px solid #10b981; border-radius: 14px; padding: 12px 14px; margin-bottom: 12px;
    }
    .scandal-card {
      background: linear-gradient(135deg, #450a0a, #171024);
      border: 2px solid #ef4444; border-radius: 14px; padding: 14px; margin-bottom: 12px;
      box-shadow: 0 10px 28px rgba(239, 68, 68, 0.3);
    }
    .pundit-bubble {
      background: #08111f; border-left: 3px solid #f59e0b; border-radius: 10px;
      padding: 10px 12px; margin-bottom: 8px; font-size: 12px;
    }
    .docu-slide {
      background: radial-gradient(circle at 20% 20%, #1e1b4b, #050a14);
      border: 2px solid #fbbf24; border-radius: 16px; padding: 18px;
      box-shadow: 0 20px 50px rgba(0,0,0,0.85);
    }
    .swiss-top8 td:first-child { border-left: 3px solid #10b981; }
    .swiss-playoff td:first-child { border-left: 3px solid #fbbf24; }
    .swiss-out td:first-child { border-left: 3px solid #ef4444; }
  `;
  document.head.appendChild(st);

  /* --------------------------------------------------------------------------
     4. MỤC 6: BÁO CÁO MỔ BĂNG ĐỐI THỦ TRƯỚC GIỜ BÓNG LĂN (OPPOSITION REPORT)
     -------------------------------------------------------------------------- */
  function analyzeUpcomingOpponent() {
    const task = getNextTask();
    if (!task || task.type === 'end_season' || !task.opp) return null;
    const opp = task.opp;
    const oppR = getTeamRatings(opp, false);

    // Phân tích điểm yếu đặc trưng dựa trên chỉ số & tên đội
    const seed = (opp.name.charCodeAt(0) + S.round) % 3;
    const blueprints = [
      {
        weakness: `Hậu vệ biên của <b>${opp.name}</b> thường xuyên dâng quá cao, để lộ khoảng trống mênh mông sau lưng hai cánh.`,
        recFormation: '4-3-3',
        recStyle: 'counter',
        recLabel: 'Chuyển sang 4-3-3 + Phòng ngự phản công khoét nách biên'
      },
      {
        weakness: `Tuyến tiền vệ trụ của <b>${opp.name}</b> xoay sở chậm khi bị vây ráp tầm cao ngay trước vòng 16m50.`,
        recFormation: '4-2-3-1',
        recStyle: 'attack',
        recLabel: 'Chuyển sang 4-2-3-1 + Tấn công tổng lực Pressing tầm cao'
      },
      {
        weakness: `Cặp trung vệ của <b>${opp.name}</b> dễ bị kéo giãn khi đối mặt sơ đồ dày đặc quân số ở trung lộ.`,
        recFormation: '3-5-2',
        recStyle: 'control',
        recLabel: 'Chuyển sang 3-5-2 + Kiểm soát bóng áp đảo tuyến giữa'
      }
    ];
    const plan = blueprints[seed];
    const starThreat = (opp.players && opp.players.length)
      ? opp.players.slice().sort((a, b) => b.ovr - a.ovr)[0]
      : { name: (opp.stars && opp.stars[0]) || 'Tiền đạo chủ lực', ovr: oppR.att };

    return { oppName: opp.name, oppOvr: oppR.ovr, starThreat, ...plan };
  }

  window.applyScoutCounterTactics = function (fm, stKey, starName) {
    ensureDynastyState();
    S.formation = fm;
    S.style = stKey;
    S.manMarkTarget = starName || 'auto';
    S.scoutCounterApplied = S.round;
    autoPickLineup(true);
    saveGame();
    renderView();
    toast(`🎯 Đã áp dụng bài khắc chế đối thủ (${fm} • Khóa chặt ${starName})! +18% Sắc bén chiến thuật trận tới!`);
  };

  // Cộng thưởng thực chiến nếu HLV đã áp dụng đúng bài mổ băng đối thủ
  const prevGetRatings = window.getTeamRatings;
  window.getTeamRatings = function (clubObj, isMyTeam = false) {
    const r = prevGetRatings(clubObj, isMyTeam);
    if (isMyTeam && S && S.scoutCounterApplied === S.round) {
      r.att += 3; r.mid += 3; r.def += 3;
      r.ovr = Math.round((r.att + r.mid + r.def) / 3);
    }
    return r;
  };

  /* --------------------------------------------------------------------------
     5. MỤC 3: HỆ THỐNG SIÊU CÒ (SUPER AGENTS) & SCANDAL HẬU TRƯỜNG
     -------------------------------------------------------------------------- */
  function getPlayerAgent(p) {
    ensureDynastyState();
    return S.agents.find(a => a.id === p?.agentId) || S.agents[0];
  }

  // Can thiệp vào Bàn đàm phán để hiển thị Siêu Cò & Phí lót tay đại diện
  const prevOpenNeg = window.openNegotiation;
  window.openNegotiation = function (pid) {
    ensureDynastyState();
    prevOpenNeg(pid);
    const p = S.market.find(x => x.id === pid);
    const body = document.getElementById('generic-modal-body');
    if (!p || !body) return;

    const ag = getPlayerAgent(p);
    // Quan hệ càng thấp, Siêu cò hét phí lót tay càng cắt cổ!
    const mult = ag.rel >= 75 ? 0.65 : ag.rel >= 50 ? 1.0 : 1.65;
    const agentFee = +(p.value * (ag.feePct / 100) * mult).toFixed(1);
    const moodColor = ag.rel >= 70 ? '#10b981' : ag.rel >= 45 ? '#fbbf24' : '#ef4444';

    const agBanner = document.createElement('div');
    agBanner.style.cssText = `background:#091324;border:1px solid ${moodColor};border-radius:10px;padding:10px;margin-bottom:10px;font-size:12px;`;
    agBanner.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
        <div>
          <span style="font-weight:900;color:${moodColor};">🕴️ Siêu Cò Đại Diện: ${ag.name}</span>
          <div style="font-size:11px;color:var(--muted);">${ag.style} • Độ thiện cảm với bạn: <b style="color:${moodColor}">${ag.rel}/100</b></div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:11.5px;">Phí lót tay đại diện: <b style="color:var(--gold)">£${agentFee}M</b></div>
          <button class="btn-dark" style="padding:3px 8px;font-size:10.5px;margin-top:3px;" onclick="wineAndDineAgent('${ag.id}','${p.id}')">🍷 Mời ăn tối lấy lòng (-£1.0M, +15 Thiện cảm)</button>
        </div>
      </div>
    `;
    body.insertBefore(agBanner, body.children[1] || body.firstChild);
  };

  window.wineAndDineAgent = function (agId, pid) {
    if (S.budget < 1.0) return toast('Không đủ £1.0M chi phí tiếp đón đại diện!');
    const ag = S.agents.find(a => a.id === agId);
    if (!ag) return;
    S.budget = +(S.budget - 1.0).toFixed(1);
    ag.rel = Math.min(100, ag.rel + 15);
    saveGame();
    updateHeader();
    window.openNegotiation(pid);
    toast(`🍷 Mối quan hệ với ${ag.name} tăng lên ${ag.rel}/100! Phí lót tay đã giảm xuống!`);
  };

  window.resolvePlayerScandal = function (action) {
    ensureDynastyState();
    const sc = S.activeScandal;
    if (!sc) return;
    const p = myClub().players.find(x => x.id === sc.playerId);
    const ag = p ? getPlayerAgent(p) : S.agents[0];

    if (action === 'fine') {
      S.boardConfidence = Math.min(100, S.boardConfidence + 5);
      S.lockerHarmony = Math.min(100, (S.lockerHarmony || 80) + 4);
      if (p) p.morale = Math.max(45, p.morale - 12);
      if (ag) ag.rel = Math.max(15, ag.rel - 12);
      toast(`🔨 Đã phạt nghiêm khắc ${sc.playerName}! Kỷ luật đội tăng cao, nhưng Siêu cò ${ag.name.split('(')[0]} phật ý!`);
    } else if (action === 'shield') {
      if (sc.idx === 1 && S.budget >= 1.5) S.budget = +(S.budget - 1.5).toFixed(1);
      S.boardConfidence = Math.max(20, S.boardConfidence - 4);
      if (p) p.morale = Math.min(100, p.morale + 10);
      if (ag) ag.rel = Math.min(100, ag.rel + 8);
      toast(`🛡️ Bạn đã đứng ra bảo vệ ${sc.playerName} trước truyền thông! Cầu thủ rất cảm kích!`);
    } else {
      S.lockerHarmony = Math.min(100, (S.lockerHarmony || 80) + 3);
      if (p) p.morale = Math.min(100, p.morale + 3);
      toast(`⚖️ Đã giải quyết êm thấm vụ việc của ${sc.playerName} trong phòng họp kín!`);
    }
    S.activeScandal = null;
    saveGame();
    renderView();
  };

  /* --------------------------------------------------------------------------
     6. MỤC 2: CHƠI 5 GIẢI CHÂU ÂU, NHẢY VIỆC XUYÊN BIÊN GIỚI & UCL 36 ĐỘI SWISS
     -------------------------------------------------------------------------- */
  window.simulateSwissMatchday = function () {
    ensureDynastyState();
    const sw = S.uclSwiss;
    if (sw.matchday >= 8) return toast('Đã hoàn tất đủ 8 lượt trận Vòng phân hạng 36 đội!');
    sw.matchday++;

    const mc = myClub();
    const myR = getTeamRatings(mc, true).ovr;
    const shuffled = sw.table.slice().sort(() => Math.random() - 0.5);

    for (let i = 0; i < shuffled.length; i += 2) {
      const a = shuffled[i], b = shuffled[i + 1];
      if (!a || !b) continue;
      const aOvr = a.isMe ? myR : a.ovr;
      const bOvr = b.isMe ? myR : b.ovr;
      const diff = (aOvr - bOvr) * 0.08;
      const ag = Math.max(0, Math.round(1.35 + diff + (Math.random() * 2.2 - 0.95)));
      const bg = Math.max(0, Math.round(1.2 - diff + (Math.random() * 2.1 - 0.95)));

      a.p++; b.p++; a.gf += ag; a.ga += bg; b.gf += bg; b.ga += ag;
      if (ag > bg) { a.w++; a.pts += 3; b.l++; }
      else if (ag < bg) { b.w++; b.pts += 3; a.l++; }
      else { a.d++; b.d++; a.pts += 1; b.pts += 1; }

      if (a.isMe || b.isMe) {
        const me = a.isMe ? a : b, op = a.isMe ? b : a;
        const mg = a.isMe ? ag : bg, og = a.isMe ? bg : ag;
        const winPrize = mg > og ? 2.8 : mg === og ? 1.0 : 0;
        S.budget = +(S.budget + winPrize).toFixed(1);
        toast(`⭐ Lượt ${sw.matchday}/8 C1 Swiss: ${me.name} ${mg} - ${og} ${op.name} (+£${winPrize}M thưởng UEFA)`);
      }
    }
    sw.table.sort((x, y) => y.pts - x.pts || (y.gf - y.ga) - (x.gf - x.ga) || y.gf - x.gf);
    saveGame();
    renderView();
  };

  window.switchEuropeanLeagueJob = function (leagueKey, clubId) {
    ensureDynastyState();
    const lg = EURO_LEAGUES[leagueKey];
    if (!lg || !lg.clubs) return;
    const target = lg.clubs.find(c => c.id === clubId);
    if (!target) return;

    // Tạo giải VĐQG 20 đội xoay quanh giải đấu mới (Kết hợp các CLB lớn của giải đó + các đội khách mời Châu Âu để giữ trọn hệ thống 38 vòng)
    const otherEuro = [];
    Object.entries(EURO_LEAGUES).forEach(([k, v]) => {
      if (v.clubs) v.clubs.forEach(cl => { if (cl.id !== clubId) otherEuro.push(cl); });
    });
    const fillerFromExisting = S.clubs.filter(c => c.id !== S.myClubId).slice(0, Math.max(0, 19 - otherEuro.length));
    const combinedRaw = [target, ...otherEuro, ...fillerFromExisting].slice(0, 20);

    S.clubs = combinedRaw.map(c => {
      const pls = c.players ? c.players : c.roster.split(',').map(s => parsePlayer(s, c.name));
      const baseOvr = c.baseOvr || c.ovr || Math.round(pls.slice(0, 11).reduce((a, b) => a + b.ovr, 0) / 11);
      return {
        id: c.id, name: c.name, c1: c.c1 || '#1d4ed8', c2: c.c2 || '#ffffff',
        stadium: c.stadium || 'Arena', budget: c.budget || 90, baseOvr, players: pls,
        pts: 0, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, form: []
      };
    });

    S.currentLeagueKey = leagueKey;
    S.myClubId = target.id;
    S.budget = target.budget;
    S.round = 1;
    S.boardConfidence = 85;
    S.fixtures = generateRoundRobin(S.clubs.map(c => c.id));
    S.cups = initCupsForSeason(S.clubs, S.myClubId, true);
    initUCLSwissTable();
    autoPickLineup(true);
    saveGame();
    switchTab('overview');
    toast(`✈️ BOM TẤN BĂNG GHẾ CHỈ ĐẠO: Bạn đã bay sang ${lg.name} dẫn dắt ${target.name} (£${target.budget}M)!`);
  };

  /* --------------------------------------------------------------------------
     7. MỤC 4 & 5: STUDIO PUNDIT TV, PHIM "ALL OR NOTHING" & THẾ GIỚI 2030–2040
     -------------------------------------------------------------------------- */
  function generatePunditTVReaction(myG, opG, oppName, myXG, opXG) {
    const won = myG > opG, lost = myG < opG;
    const neville = won
      ? `"Tôi phải ngả mũ trước cách vận hành cự ly đội hình của ${myClub().name} hôm nay. Họ bóp nghẹt ${oppName} hoàn toàn!"`
      : lost
      ? `"Không thể chấp nhận được! Hàng phòng ngự ${myClub().name} đứng sai vị trí liên tục ở thời điểm nhạy cảm."`
      : `"Một trận hòa phản ánh đúng cục diện, nhưng muốn vô địch thì phải biết kết liễu những trận cầu như thế này."`;

    const carragher = myXG > opXG + 0.5 && !won
      ? `"Nhìn vào chỉ số xG (${myXG.toFixed(2)} so với ${opXG.toFixed(2)}) mà xem! Chiến thuật của HLV quá tốt, chỉ là các tiền đạo dứt điểm quá tệ!"`
      : won && myXG < opXG
      ? `"Thắng lợi mang đậm dấu ấn thực dụng và sự xuất sắc của thủ môn dù xG thấp hơn đối thủ!"`
      : `"Cách chuyển đổi trạng thái ở khu trung tuyến hôm nay của ${myClub().name} thực sự rất đáng xem trên bảng phân tích MNF."`;

    const keane = won
      ? `"Thắng một trận thôi mà, đừng ăn mừng quá sớm! Giữ đôi chân trên mặt đất cho vòng đấu tới!"`
      : `"Thiếu tinh thần chiến binh! Nếu tôi còn ở trong phòng thay đồ đó, vài cầu thủ sẽ không dám nhìn mặt HLV!"`;

    S.punditDebate = [
      { pundit: '🎙️ Gary Neville (Monday Night Football)', quote: neville, rating: won ? '8.5/10' : lost ? '5.0/10' : '6.5/10' },
      { pundit: '🖥️ Jamie Carragher (Tactics Board)', quote: carragher, rating: myXG >= opXG ? '8.0/10' : '6.0/10' },
      { pundit: '🔥 Roy Keane (ITV / Sky Studio)', quote: keane, rating: won ? '7.5/10' : '4.5/10' }
    ];
  }

  function buildSeasonDocumentaryData() {
    const mc = myClub();
    const sorted = getSortedTable();
    const rank = sorted.findIndex(c => c.id === S.myClubId) + 1;
    const pls = mc.players.slice().sort((a, b) => ((b.goals || 0) * 2 + (b.assists || 0)) - ((a.goals || 0) * 2 + (a.assists || 0)));
    const mvp = pls[0] || mc.players[0];
    const youngStar = mc.players.filter(p => p.age <= 22).sort((a, b) => b.ovr - a.ovr)[0] || mvp;
    const lowPerformer = mc.players.filter(p => p.pos === 'FWD' || p.pos === 'MID').sort((a, b) => (a.goals || 0) - (b.goals || 0))[0] || mc.players[mc.players.length - 1];

    S.lastDocumentary = {
      season: S.season,
      year: 2025 + S.season,
      club: mc.name,
      rank,
      pts: mc.pts,
      gf: mc.gf,
      mvp: `${mvp.name} (${mvp.goals || 0} bàn, ${mvp.assists || 0} kiến tạo - OVR ${mvp.ovr})`,
      youngHero: `${youngStar.name} (${youngStar.age} tuổi • OVR ${youngStar.ovr})`,
      flopNote: `${lowPerformer.name} (Cần nỗ lực hơn ở mùa giải kế tiếp)`,
      headline: rank === 1 ? 'ĐỈNH VINH QUANG BẤT TỬ' : rank <= 4 ? 'HÀNH TRÌNH TRỞ LẠI TRỜI ÂU' : 'VƯỢT QUA GIÔNG BÃO'
    };
  }

  window.openAllOrNothingModal = function () {
    ensureDynastyState();
    if (!S.lastDocumentary) buildSeasonDocumentaryData();
    const d = S.lastDocumentary;
    const gm = document.getElementById('generic-modal');
    document.getElementById('generic-modal-body').innerHTML = `
      <div class="docu-slide">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span class="badge" style="background:#fbbf24;color:#000;font-size:11px;">🎬 AMAZON ORIGINAL DOCUMENTARY</span>
          <button class="btn-dark" onclick="closeGenericModal()">✕ Đóng</button>
        </div>
        <h2 style="font-size:22px;color:#fbbf24;letter-spacing:1px;margin-bottom:4px;">ALL OR NOTHING: ${d.club.toUpperCase()} (${d.year})</h2>
        <div style="font-size:13px;color:#34d399;font-weight:800;margin-bottom:14px;">Tập Cuối Mùa ${d.season}: "${d.headline}"</div>

        <div class="grid g2" style="margin-bottom:12px;">
          <div class="card" style="background:#08101e;">
            <div style="font-size:11px;color:var(--muted);">Thành tích Chung cuộc</div>
            <div style="font-size:18px;font-weight:900;color:#fff;margin-top:3px;">Hạng #${d.rank} • ${d.pts} Điểm (${d.gf} bàn thắng)</div>
          </div>
          <div class="card" style="background:#08101e;">
            <div style="font-size:11px;color:var(--muted);">🌟 Nhân vật Chính (Cầu thủ Xuất sắc nhất năm)</div>
            <div style="font-size:14px;font-weight:900;color:var(--gold);margin-top:4px;">${d.mvp}</div>
          </div>
          <div class="card" style="background:#08101e;">
            <div style="font-size:11px;color:var(--muted);">💎 Phát hiện Trẻ Đắt giá nhất</div>
            <div style="font-size:14px;font-weight:800;color:var(--em);margin-top:4px;">${d.youngHero}</div>
          </div>
          <div class="card" style="background:#08101e;">
            <div style="font-size:11px;color:var(--muted);">🎥 Góc khuất Phòng thay đồ</div>
            <div style="font-size:12.5px;color:#cbd5e1;margin-top:4px;">Áp lực kỳ vọng đè nặng lên ${d.flopNote}</div>
          </div>
        </div>
        <div style="font-size:12px;color:#94a3b8;font-style:italic;text-align:center;">
          "Dưới bàn tay nhào nặn của HLV ${S.manager}, ${d.club} đã viết nên một chương sử không thể nào quên trước ống kính hậu trường."
        </div>
      </div>
    `;
    gm.style.display = 'flex';
  };

  // MỤC 5: Xử lý Huyền thoại Giải nghệ thành HLV Đối thủ & Sinh "Con trai Huyền thoại" / Thần đồng Quốc tế
  function processFutureWorldEvolution() {
    ensureDynastyState();
    const rivalClubs = S.clubs.filter(c => c.id !== S.myClubId);

    // 1. Các siêu sao >= 35 tuổi giải nghệ lấy bằng UEFA Pro trở thành HLV trưởng các CLB đối thủ!
    S.clubs.forEach(c => {
      const retiring = c.players.filter(p => p.age >= 36 && p.ovr >= 78);
      retiring.forEach(leg => {
        if (c.players.length > 15 && rivalClubs.length) {
          c.players = c.players.filter(x => x.id !== leg.id);
          const hostClub = rivalClubs[Math.floor(Math.random() * rivalClubs.length)];
          const styles = ['Tiki-Taka Kiểm soát', 'Gegenpressing Tầm cao', 'Phòng ngự Thực dụng', 'Tấn công Tổng lực'];
          S.retiredLegendsManagers.unshift({
            name: leg.name,
            formerClub: c.name,
            managingClub: hostClub.name,
            style: styles[Math.floor(Math.random() * styles.length)],
            year: 2025 + S.season
          });
        }
      });
    });

    // Luôn có ít nhất các huyền thoại đương đại bước vào nghiệp cầm quân ở các mùa tương lai
    if (S.season >= 2 && S.retiredLegendsManagers.length === 0 && rivalClubs.length >= 2) {
      S.retiredLegendsManagers.push(
        { name: 'Kevin De Bruyne', formerClub: 'Man City', managingClub: rivalClubs[0].name, style: 'Kiến tạo Sơ đồ Kép 3-2-4-1', year: 2025 + S.season },
        { name: 'Cristiano Ronaldo', formerClub: 'Man Utd / Real', managingClub: rivalClubs[1].name, style: 'Tấn công Tốc độ 4-3-3', year: 2025 + S.season }
      );
    }

    // 2. Bổ sung "Con trai Huyền thoại CLB" hoặc "Thần đồng Việt Nam du học" vào Học viện mùa mới!
    const mc = myClub();
    const clubLegendSurname = (mc.players.slice().sort((a, b) => b.ovr - a.ovr)[0]?.name || 'Henry').split(' ').pop();
    const isSonOfLegend = Math.random() < 0.55;
    const specialYouth = isSonOfLegend
      ? {
          id: 'son_' + Date.now(),
          name: `Leo ${clubLegendSurname} Jr.`,
          pos: 'FWD', subPos: 'ST', prefRole: 'AF', age: 16,
          ovr: 68 + S.facilities.academy * 2, pot: 95,
          origin: '🧬 Con trai Huyền thoại CLB',
          value: 14.5, wage: 0.02, fitness: 100, morale: 98,
          goals: 0, assists: 0, yellow: 0, suspended: 0, injured: 0, contract: 5, isLoan: false
        }
      : {
          id: 'vn_' + Date.now(),
          name: 'Nguyễn Hoàng Minh',
          pos: 'MID', subPos: 'CAM', prefRole: 'AP', age: 17,
          ovr: 67 + S.facilities.academy * 2, pot: 93,
          origin: '🇻🇳 Thần đồng Việt Nam tuyển thẳng',
          value: 12.0, wage: 0.02, fitness: 100, morale: 96,
          goals: 0, assists: 0, yellow: 0, suspended: 0, injured: 0, contract: 5, isLoan: false
        };

    S.youth ??= [];
    S.youth.unshift(specialYouth);
  }

  /* --------------------------------------------------------------------------
     8. TAB MỚI "🌐 CHÂU ÂU & HẬU TRƯỜNG" TRÊN SIDEBAR
     -------------------------------------------------------------------------- */
  let euroSubTab = 'leagues'; // 'leagues' | 'agents' | 'future'

  function injectDynastyNav() {
    const nav = document.querySelector('.bottom-nav');
    if (!nav || nav.querySelector('[data-tab="dynasty"]')) return;
    const editorBtn = nav.querySelector('[data-tab="editor"]');
    const btn = document.createElement('button');
    btn.className = 'nav-btn';
    btn.dataset.tab = 'dynasty';
    btn.innerHTML = '<span>🌐</span><span>Châu Âu & Drama</span>';
    btn.onclick = () => switchTab('dynasty');
    nav.insertBefore(btn, editorBtn);
  }

  function renderDynastyHub(box) {
    ensureDynastyState();
    const curLg = EURO_LEAGUES[S.currentLeagueKey] || EURO_LEAGUES.EPL;

    const topMenu = `
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
        <button class="${euroSubTab==='leagues'?'btn':'btn-dark'}" onclick="switchEuroSub('leagues')">🌍 5 Giải Châu Âu & C1 36 Đội (Swiss)</button>
        <button class="${euroSubTab==='agents'?'btn-gold':'btn-dark'}" onclick="switchEuroSub('agents')">🕴️ Siêu Cò, Pundit TV & Phim All or Nothing</button>
        <button class="${euroSubTab==='future'?'btn':'btn-dark'}" onclick="switchEuroSub('future')">⏳ Thế Giới Tương Lai (${2025 + S.season}) & HLV Huyền Thoại</button>
      </div>
    `;

    if (euroSubTab === 'leagues') {
      const sw = S.uclSwiss;
      box.innerHTML = topMenu + `
        <div class="card" style="margin-bottom:12px;border-color:var(--gold);">
          <div class="card-title">
            <span>✈️ Nhảy Việc Xuyên Biên Giới — Chinh Phục 5 Giải VĐQG Hàng Đầu Châu Âu</span>
            <span class="badge" style="background:#10b98125;color:var(--em);">Đang cầm quân tại: ${curLg.name}</span>
          </div>
          <p style="font-size:12px;color:var(--muted);margin-bottom:10px;">Chủ tịch các gã khổng lồ Châu Âu luôn sẵn sàng trải thảm đỏ mời HLV <b>${S.manager}</b> sang tiếp quản ghế nóng với toàn bộ đội hình tên thật:</p>
          <div class="grid g2">
            ${Object.entries(EURO_LEAGUES).filter(([k, v]) => v.clubs).map(([lKey, lg]) => `
              <div style="background:#08101d;border:1px solid #1e3352;border-radius:12px;padding:10px;">
                <div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:800;color:var(--gold);margin-bottom:8px;">
                  <span>${lg.name}</span>
                  <span style="font-size:11px;color:#38bdf8;">Hệ số UEFA: ${lg.coef}</span>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  ${lg.clubs.map(cl => `
                    <button class="btn-dark" style="font-size:11px;padding:6px 10px;" onclick="switchEuropeanLeagueJob('${lKey}','${cl.id}')">
                      ✍️ Cầm ${cl.name} (OVR ${cl.ovr} • £${cl.budget}M)
                    </button>
                  `).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-title">
            <span>⭐ UEFA Champions League Thể Thức Mới — Bảng Phân Hạng 36 Đội (Lượt ${sw.matchday}/8)</span>
            <button class="btn-gold" onclick="simulateSwissMatchday()">⚽ Đá Lượt trận C1 Swiss tiếp theo</button>
          </div>
          <div style="font-size:11px;color:var(--muted);margin-bottom:8px;">🟢 Hạng 1–8: Vào thẳng Vòng 1/8 • 🟡 Hạng 9–24: Đá Play-off Knock-out • 🔴 Hạng 25–36: Bị loại khỏi Cúp Châu Âu</div>
          <div style="max-height:360px;overflow-y:auto;">
            <table>
              <thead><tr><th>#</th><th>Câu lạc bộ (36 đội)</th><th>Tr</th><th>T</th><th>H</th><th>B</th><th>HS</th><th>Điểm</th></tr></thead>
              <tbody>
                ${sw.table.map((r, i) => {
                  const zCls = i < 8 ? 'swiss-top8' : i < 24 ? 'swiss-playoff' : 'swiss-out';
                  return `<tr class="${r.isMe ? 'my-row' : ''} ${zCls}">
                    <td>${i + 1}</td>
                    <td><b>${r.name}</b> ${r.isMe ? '<span class="badge" style="background:#10b981;color:#000">Bạn</span>' : ''}</td>
                    <td>${r.p}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td>
                    <td>${r.gf - r.ga >= 0 ? '+' + (r.gf - r.ga) : (r.gf - r.ga)}</td>
                    <td style="color:var(--gold);font-weight:900;">${r.pts}</td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
      return;
    }

    if (euroSubTab === 'agents') {
      box.innerHTML = topMenu + `
        <div class="card" style="margin-bottom:12px;border-color:var(--gold);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div>
            <div style="font-size:15px;font-weight:900;color:var(--gold);">🎬 Phim Tài Liệu Hậu Trường: "ALL OR NOTHING: ${myClub().name.toUpperCase()}"</div>
            <div style="font-size:12px;color:var(--muted);">Xem tập phim điện ảnh tổng kết toàn bộ thăng trầm, MVP và góc khuất phòng thay đồ của CLB!</div>
          </div>
          <button class="btn-gold" onclick="buildModeDocAndOpen()">🍿 Công chiếu Tập Phim Hiện Tại</button>
        </div>

        <div class="grid g2">
          <div class="card">
            <div class="card-title"><span>🕴️ Mạng Lưới Quyền Lực Các "Siêu Cò" Bóng Đá</span></div>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${S.agents.map(ag => {
                const col = ag.rel >= 70 ? '#10b981' : ag.rel >= 45 ? '#fbbf24' : '#ef4444';
                return `<div style="background:#08101d;border:1px solid #1e3352;border-radius:10px;padding:10px;">
                  <div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:800;">
                    <span style="color:${col}">${ag.name}</span>
                    <span>Hoa hồng gốc: <b>${ag.feePct}%</b></span>
                  </div>
                  <div style="font-size:11px;color:var(--muted);margin:4px 0;">${ag.style}</div>
                  <div class="bar-bg"><div class="bar-fill" style="width:${ag.rel}%;background:${col};"></div></div>
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;font-size:11px;">
                    <span>Quan hệ: <b>${ag.rel}/100</b></span>
                    <button class="btn-dark" style="padding:3px 8px;font-size:10.5px;" onclick="lobbySuperAgent('${ag.id}')">🤝 Quà cáp ngoại giao (-£1.5M)</button>
                  </div>
                </div>`;
              }).join('')}
            </div>
          </div>

          <div class="card">
            <div class="card-title"><span>📺 Trường Quay Pundit TV — Chuyên Gia Mổ Xẻ Trận Gần Nhất</span></div>
            ${S.punditDebate.length ? S.punditDebate.map(pd => `
              <div class="pundit-bubble">
                <div style="display:flex;justify-content:space-between;font-weight:800;color:var(--gold);margin-bottom:4px;">
                  <span>${pd.pundit}</span>
                  <span class="badge" style="background:#10b98122;color:var(--em);">Chấm HLV: ${pd.rating}</span>
                </div>
                <div style="color:#e2e8f0;font-style:italic;">${pd.quote}</div>
              </div>
            `).join('') : `<div style="font-size:12px;color:var(--muted);">Hãy hoàn thành 1 trận đấu trực tiếp để nghe Gary Neville, Jamie Carragher & Roy Keane tranh luận trên sóng truyền hình!</div>`}
          </div>
        </div>
      `;
      return;
    }

    // SUBTAB 3: THẾ GIỚI TƯƠNG LAI 2030-2040 & HUYỀN THOẠI LÀM HLV
    box.innerHTML = topMenu + `
      <div class="grid g2">
        <div class="card" style="border-color:var(--em);">
          <div class="card-title">
            <span>👔 Các Siêu Sao Giải Nghệ Trở Thành HLV Đối Thủ (Năm ${2025 + S.season})</span>
            <button class="btn-dark" style="font-size:10.5px;" onclick="spawnLegendManagerNow()">⚡ Cấp bằng UEFA Pro cho 1 Huyền thoại</button>
          </div>
          <p style="font-size:12px;color:var(--muted);margin-bottom:10px;">Khi thời gian trôi qua các mùa giải, những tượng đài sân cỏ treo giày sẽ trực tiếp ngồi ghế nóng đối đầu chiến thuật với bạn:</p>
          ${S.retiredLegendsManagers.length ? S.retiredLegendsManagers.map(lm => `
            <div style="background:#08101d;border:1px solid #1e3352;border-radius:10px;padding:10px;margin-bottom:8px;font-size:12px;">
              <div style="display:flex;justify-content:space-between;">
                <b style="color:var(--gold);font-size:13px;">👔 HLV ${lm.name}</b>
                <span class="badge" style="background:#38bdf822;color:#38bdf8;">Năm ${lm.year}</span>
              </div>
              <div style="margin-top:4px;color:#cbd5e1;">Đang dẫn dắt: <b style="color:var(--em)">${lm.managingClub}</b> (Cựu sao ${lm.formerClub})</div>
              <div style="font-size:11px;color:var(--muted);margin-top:2px;">Triết lý ưa thích: ${lm.style}</div>
            </div>
          `).join('') : `<div style="font-size:12px;color:var(--muted);">Các siêu sao trên 35 tuổi sẽ bắt đầu giải nghệ chuyển sang làm HLV từ cuối mùa giải này (hoặc bấm nút phía trên để mời ngay 1 huyền thoại vào giải).</div>`}
        </div>

        <div class="card">
          <div class="card-title"><span>🧬 Học Viện Thế Hệ Mới (Con Trai Huyền Thoại & Wonderkid Quốc Tế)</span></div>
          <p style="font-size:12px;color:var(--muted);margin-bottom:10px;">Mạng lưới tuyển trạch thế hệ mới cho phép phát hiện hậu duệ của các huyền thoại CLB hoặc thần đồng Việt Nam sang Châu Âu thử việc:</p>
          <button class="btn-gold" style="width:100%;margin-bottom:10px;" onclick="scoutSpecialNewgenNow()">🌟 Tìm kiếm Hậu duệ Huyền thoại / Thần đồng Quốc tế (-£3.0M)</button>
          <div style="font-size:12px;color:#cbd5e1;">
            ${(S.youth || []).map(y => `
              <div style="background:#08101d;padding:8px 10px;border-radius:8px;margin-bottom:6px;display:flex;justify-content:space-between;align-items:center;">
                <div><b>${y.name}</b> (${y.age}t • ${y.subPos || y.pos}) <div style="font-size:10.5px;color:var(--gold);">${y.origin || 'Học viện Trẻ'}</div></div>
                <div>OVR <b>${y.ovr}</b> / <b style="color:var(--em)">POT ${y.pot}</b></div>
              </div>
            `).join('') || 'Vào Tab Học viện & Sân để đôn các thần đồng lên Đội 1!'}
          </div>
        </div>
      </div>
    `;
  }

  window.switchEuroSub = function (sub) { euroSubTab = sub; renderView(); };

  window.buildModeDocAndOpen = function () {
    buildSeasonDocumentaryData();
    saveGame();
    window.openAllOrNothingModal();
  };

  window.lobbySuperAgent = function (agId) {
    if (S.budget < 1.5) return toast('Cần £1.5M ngân sách đối ngoại!');
    const ag = S.agents.find(a => a.id === agId);
    if (!ag) return;
    S.budget = +(S.budget - 1.5).toFixed(1);
    ag.rel = Math.min(100, ag.rel + 18);
    saveGame(); renderView();
    toast(`🤝 Quan hệ với Siêu cò ${ag.name} đã tăng lên ${ag.rel}/100!`);
  };

  window.spawnLegendManagerNow = function () {
    ensureDynastyState();
    const legends = [
      ['Zinedine Zidane', 'Real Madrid', 'Kiểm soát Hào hoa 4-3-3'],
      ['Thierry Henry', 'Arsenal', 'Tấn công Tốc độ 3-2-4-1'],
      ['Wayne Rooney', 'Man Utd', 'Trực diện Nhiệt huyết 4-2-3-1'],
      ['Xabi Alonso', 'Liverpool / Real', 'Bất bại Sơ đồ Kép 3-4-2-1'],
      ['Luka Modric', 'Real Madrid', 'Nhạc trưởng Trung lộ 4-3-3']
    ];
    const pick = legends[S.retiredLegendsManagers.length % legends.length];
    const rivals = S.clubs.filter(c => c.id !== S.myClubId);
    const club = rivals[Math.floor(Math.random() * rivals.length)];
    S.retiredLegendsManagers.unshift({
      name: pick[0], formerClub: pick[1], managingClub: club.name, style: pick[2], year: 2025 + S.season
    });
    saveGame(); renderView();
    toast(`👔 Huyền thoại ${pick[0]} vừa chính thức tiếp quản ghế nóng tại ${club.name}!`);
  };

  window.scoutSpecialNewgenNow = function () {
    if (S.budget < 3.0) return toast('Cần £3.0M chi phí tuyển trạch đặc biệt!');
    S.budget = +(S.budget - 3.0).toFixed(1);
    processFutureWorldEvolution();
    saveGame(); renderView();
    toast('🧬 Đã phát hiện 1 tài năng đặc biệt bổ sung vào Học viện Đào tạo trẻ!');
  };

  /* --------------------------------------------------------------------------
     9. GẮN BÁO CÁO MỔ BĂNG & DRAMA VÀO TỔNG QUAN + PUNDIT SAU TRẬN + CUỐI MÙA
     -------------------------------------------------------------------------- */
  const prevFinishMatch = window.finishMatch;
  window.finishMatch = function () {
    const myG = M ? (M.isHome ? M.hG : M.aG) : 1;
    const opG = M ? (M.isHome ? M.aG : M.hG) : 0;
    const myXG = M ? (M.isHome ? M.hXG : M.aXG) : 1.4;
    const opXG = M ? (M.isHome ? M.aXG : M.hXG) : 0.9;
    const oppName = M?.task?.opp?.name || 'Đối thủ';

    prevFinishMatch();
    if (!ensureDynastyState()) return;

    generatePunditTVReaction(myG, opG, oppName, myXG, opXG);

    // 20% xác suất phát sinh Drama hậu trường / Scandal đời tư sau vòng đấu
    if (!S.activeScandal && Math.random() < 0.20) {
      const mc = myClub();
      const target = mc.players[Math.floor(Math.random() * Math.min(12, mc.players.length))];
      const tplIdx = Math.floor(Math.random() * SCANDAL_TEMPLATES.length);
      if (target) {
        S.activeScandal = {
          idx: tplIdx,
          playerId: target.id,
          playerName: target.name,
          ...SCANDAL_TEMPLATES[tplIdx]
        };
      }
    }
    saveGame();
  };

  const prevAdvanceSeason = window.advanceToNextSeason;
  window.advanceToNextSeason = function () {
    buildSeasonDocumentaryData();
    prevAdvanceSeason();
    processFutureWorldEvolution();
    initUCLSwissTable();
    saveGame();
    setTimeout(() => window.openAllOrNothingModal(), 450);
  };

  const prevRenderView = window.renderView;
  window.renderView = function () {
    ensureDynastyState();
    injectDynastyNav();

    if (currentTab === 'dynasty') {
      updateHeader();
      renderDynastyHub(document.getElementById('view-container'));
      return;
    }

    prevRenderView();

    // Chèn Báo cáo Mổ băng Đối thủ (Mục 6) & Cảnh báo Scandal Hậu trường (Mục 3) ngay trên màn hình Tổng quan
    if (currentTab === 'overview' && S.round <= 38) {
      const box = document.getElementById('view-container');
      if (!box) return;

      // 1. Khung xử lý Scandal nóng nếu có
      if (S.activeScandal && !document.getElementById('scandal-live-box')) {
        const sc = S.activeScandal;
        const sDiv = document.createElement('div');
        sDiv.id = 'scandal-live-box';
        sDiv.className = 'scandal-card';
        sDiv.innerHTML = `
          <div style="font-weight:900;color:#fca5a5;font-size:13.5px;margin-bottom:4px;">📸 SCANDAL HẬU TRƯỜNG NÓNG: ${sc.playerName.toUpperCase()} — ${sc.title}</div>
          <div style="font-size:12px;color:#e2e8f0;margin-bottom:10px;">${sc.desc}</div>
          <div class="grid g3">
            <button class="btn-red" onclick="resolvePlayerScandal('fine')">${sc.fineText}</button>
            <button class="btn-gold" onclick="resolvePlayerScandal('shield')">${sc.shieldText}</button>
            <button class="btn-dark" onclick="resolvePlayerScandal('talk')">${sc.talkText}</button>
          </div>
        `;
        box.prepend(sDiv);
      }

      // 2. Báo cáo Mổ băng Chiến thuật Đối thủ (Mục 6)
      const rep = analyzeUpcomingOpponent();
      if (rep && !document.getElementById('opp-scout-report')) {
        const applied = S.scoutCounterApplied === S.round;
        const rDiv = document.createElement('div');
        rDiv.id = 'opp-scout-report';
        rDiv.className = 'scout-opp-box';
        rDiv.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div style="flex:1;min-width:260px;">
              <div style="font-size:12.5px;font-weight:900;color:#34d399;">🎥 BÁO CÁO MỔ BĂNG ĐỐI THỦ: ${rep.oppName.toUpperCase()} (OVR ${rep.oppOvr})</div>
              <div style="font-size:12px;color:#e2e8f0;margin-top:4px;">• Điểm yếu phát hiện: ${rep.weakness}</div>
              <div style="font-size:11.5px;color:#fbbf24;margin-top:2px;">• Ngòi nổ nguy hiểm nhất: <b>${rep.starThreat.name}</b> — Đề xuất của Trợ lý: <b>${rep.recLabel}</b></div>
            </div>
            <div>
              ${applied
                ? `<span class="badge" style="background:#10b981;color:#022c22;padding:8px 12px;font-size:12px;">✅ Đã Khắc Chế Chiến Thuật (+3 OVR Toàn Đội)</span>`
                : `<button class="btn-gold" onclick="applyScoutCounterTactics('${rep.recFormation}','${rep.recStyle}','${rep.starThreat.name.replace(/'/g, "\\'")}')">⚡ Áp dụng Khắc chế 1 Chạm</button>`}
            </div>
          </div>
        `;
        // Đặt ngay dưới thanh KPI
        const kpi = document.getElementById('kpi-strip');
        if (kpi && kpi.nextSibling) box.insertBefore(rDiv, kpi.nextSibling);
        else box.prepend(rDiv);
      }
    }
  };

  setTimeout(() => {
    if (ensureDynastyState()) {
      injectDynastyNav();
      renderView();
    }
  }, 420);
})();