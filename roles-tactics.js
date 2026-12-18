/* ============================================================================
   MODULE VỊ TRÍ CHI TIẾT (LB, CB, RB, CDM, CM, CAM, LW, RW, ST...)
   & VAI TRÒ CHIẾN THUẬT (PLAYER ROLES - CHUẨN FOOTBALL MANAGER)
   ============================================================================ */
(function () {
  if (window.__ROLES_TACTICS_LOADED__) return;
  window.__ROLES_TACTICS_LOADED__ = true;

  // 1. DANH MỤC ROLE CHIẾN THUẬT THEO TỪNG NHÓM VỊ TRÍ
  const ROLES_DB = {
    GK: [
      { id: 'GK', short: 'GK', name: 'Goalkeeper (Thủ môn cổ điển)', att: 0, mid: 0, def: 2, dx: 0, dy: 0 },
      { id: 'SK', short: 'SK', name: 'Sweeper Keeper (Thủ môn quét)', att: 0, mid: 2, def: 1, dx: 18, dy: 0 }
    ],
    CB: [
      { id: 'CD', short: 'CD', name: 'Central Defender (Trung vệ dập)', att: 0, mid: 0, def: 3, dx: -5, dy: 0 },
      { id: 'BPD', short: 'BPD', name: 'Ball-Playing Defender (Trung vệ phát triển bóng)', att: 0, mid: 3, def: 1, dx: 12, dy: 0 },
      { id: 'NCB', short: 'NCB', name: 'No-Nonsense CB (Trung vệ phá bóng an toàn)', att: -1, mid: -1, def: 4, dx: -10, dy: 0 },
      { id: 'WCB', short: 'WCB', name: 'Wide Centre-Back (Trung vệ lệch dâng cao)', att: 1, mid: 2, def: 1, dx: 16, dy: 0 }
    ],
    FB: [ // Áp dụng cho LB, RB, LWB, RWB
      { id: 'FB', short: 'FB', name: 'Full-Back (Hậu vệ biên cân bằng)', att: 0, mid: 1, def: 2, dx: 5, dy: 0 },
      { id: 'WB', short: 'WB', name: 'Wing-Back (Hậu vệ biên tấn công)', att: 3, mid: 1, def: -1, dx: 38, dy: 0 },
      { id: 'IWB', short: 'IWB', name: 'Inverted Wing-Back (Hậu vệ biên bó vào giữa)', att: 0, mid: 4, def: 0, dx: 26, dy: 28 },
      { id: 'IFB', short: 'IFB', name: 'Inverted Full-Back (Hậu vệ biên bó thành CB thứ 3)', att: -1, mid: 1, def: 3, dx: -8, dy: 20 }
    ],
    CDM: [
      { id: 'DM', short: 'DM', name: 'Defensive Midfielder (Tiền vệ phòng ngự)', att: 0, mid: 1, def: 3, dx: -8, dy: 0 },
      { id: 'A', short: 'ANC', name: 'Anchor (Mỏ neo đánh chặn)', att: -1, mid: 0, def: 4, dx: -16, dy: 0 },
      { id: 'DLP', short: 'DLP', name: 'Deep-Lying Playmaker (Kiến thiết lùi sâu)', att: 1, mid: 4, def: 0, dx: 4, dy: 0 },
      { id: 'BWM', short: 'BWM', name: 'Ball-Winning Midfielder (Máy quét thu hồi bóng)', att: 0, mid: 2, def: 2, dx: 6, dy: 0 }
    ],
    CM: [
      { id: 'CM', short: 'CM', name: 'Central Midfielder (Tiền vệ trung tâm)', att: 1, mid: 2, def: 1, dx: 0, dy: 0 },
      { id: 'BBM', short: 'B2B', name: 'Box-to-Box Midfielder (Tiền vệ con thoi)', att: 2, mid: 2, def: 1, dx: 22, dy: 0 },
      { id: 'MEZ', short: 'MEZ', name: 'Mezzala (Tiền vệ lệch nách trung lộ)', att: 3, mid: 2, def: -1, dx: 28, dy: -18 },
      { id: 'CAR', short: 'CAR', name: 'Carrilero (Tiền vệ bọc lót hành lang trong)', att: 0, mid: 2, def: 2, dx: 4, dy: -12 }
    ],
    CAM: [
      { id: 'AP', short: 'AP', name: 'Advanced Playmaker (Nhạc trưởng hộ công)', att: 2, mid: 4, def: -1, dx: 12, dy: 0 },
      { id: 'SS', short: 'SS', name: 'Shadow Striker (Tiền đạo ẩn xâm nhập vòng cấm)', att: 4, mid: 1, def: -1, dx: 34, dy: 0 },
      { id: 'AM', short: 'AM', name: 'Attacking Midfielder (Tiền vệ công đa năng)', att: 3, mid: 2, def: 0, dx: 18, dy: 0 }
    ],
    WING: [ // Áp dụng cho LW, RW, LM, RM
      { id: 'W', short: 'W', name: 'Winger (Chạy cánh bám biên tạt bóng)', att: 3, mid: 2, def: -1, dx: 24, dy: -12 },
      { id: 'IF', short: 'IF', name: 'Inside Forward (Tiền đạo cánh cắt vào sút)', att: 4, mid: 1, def: -1, dx: 32, dy: 24 },
      { id: 'IW', short: 'IW', name: 'Inverted Winger (Chạy cánh nghịch chân kiến tạo)', att: 2, mid: 3, def: 0, dx: 20, dy: 20 },
      { id: 'WM', short: 'WM', name: 'Wide Midfielder (Tiền vệ biên lên công về thủ)', att: 1, mid: 2, def: 2, dx: 0, dy: 0 }
    ],
    ST: [
      { id: 'AF', short: 'AF', name: 'Advanced Forward (Tiền đạo cắm phá bẫy việt vị)', att: 4, mid: 0, def: -1, dx: 22, dy: 0 },
      { id: 'P', short: 'POA', name: 'Poacher (Sát thủ săn bàn trong vòng cấm)', att: 5, mid: -1, def: -1, dx: 28, dy: 0 },
      { id: 'F9', short: 'F9', name: 'False Nine (Số 9 ảo lùi sâu kéo bóng)', att: 2, mid: 4, def: 0, dx: -24, dy: 0 },
      { id: 'TF', short: 'TF', name: 'Target Forward (Tiền đạo mục tiêu làm tường)', att: 3, mid: 2, def: 0, dx: 10, dy: 0 },
      { id: 'PF', short: 'PF', name: 'Pressing Forward (Tiền đạo pressing tầm cao)', att: 2, mid: 2, def: 2, dx: 14, dy: 0 }
    ]
  };

  // 2. SƠ ĐỒ 11 VỊ TRÍ CHI TIẾT CHUẨN ĐỜI THỰC CHO 4 FORMATION
  const DETAILED_SLOTS = {
    '4-4-2': [
      { subPos: 'GK', group: 'GK', defaultRole: 'SK' },
      { subPos: 'LB', group: 'FB', defaultRole: 'FB' },
      { subPos: 'CB', group: 'CB', defaultRole: 'CD' },
      { subPos: 'CB', group: 'CB', defaultRole: 'BPD' },
      { subPos: 'RB', group: 'FB', defaultRole: 'FB' },
      { subPos: 'LM', group: 'WING', defaultRole: 'WM' },
      { subPos: 'CM', group: 'CM', defaultRole: 'BBM' },
      { subPos: 'CM', group: 'CDM', defaultRole: 'DLP' },
      { subPos: 'RM', group: 'WING', defaultRole: 'W' },
      { subPos: 'ST', group: 'ST', defaultRole: 'TF' },
      { subPos: 'ST', group: 'ST', defaultRole: 'AF' }
    ],
    '4-3-3': [
      { subPos: 'GK', group: 'GK', defaultRole: 'SK' },
      { subPos: 'LB', group: 'FB', defaultRole: 'IWB' },
      { subPos: 'CB', group: 'CB', defaultRole: 'BPD' },
      { subPos: 'CB', group: 'CB', defaultRole: 'CD' },
      { subPos: 'RB', group: 'FB', defaultRole: 'WB' },
      { subPos: 'CM', group: 'CM', defaultRole: 'BBM' },
      { subPos: 'CDM', group: 'CDM', defaultRole: 'A' },
      { subPos: 'CM', group: 'CM', defaultRole: 'MEZ' },
      { subPos: 'LW', group: 'WING', defaultRole: 'IF' },
      { subPos: 'ST', group: 'ST', defaultRole: 'AF' },
      { subPos: 'RW', group: 'WING', defaultRole: 'IF' }
    ],
    '3-5-2': [
      { subPos: 'GK', group: 'GK', defaultRole: 'SK' },
      { subPos: 'CB', group: 'CB', defaultRole: 'WCB' },
      { subPos: 'CB', group: 'CB', defaultRole: 'CD' },
      { subPos: 'CB', group: 'CB', defaultRole: 'BPD' },
      { subPos: 'LWB', group: 'FB', defaultRole: 'WB' },
      { subPos: 'CDM', group: 'CDM', defaultRole: 'BWM' },
      { subPos: 'CAM', group: 'CAM', defaultRole: 'AP' },
      { subPos: 'CM', group: 'CM', defaultRole: 'BBM' },
      { subPos: 'RWB', group: 'FB', defaultRole: 'WB' },
      { subPos: 'ST', group: 'ST', defaultRole: 'TF' },
      { subPos: 'ST', group: 'ST', defaultRole: 'AF' }
    ],
    '4-2-3-1': [
      { subPos: 'GK', group: 'GK', defaultRole: 'SK' },
      { subPos: 'LB', group: 'FB', defaultRole: 'WB' },
      { subPos: 'CB', group: 'CB', defaultRole: 'BPD' },
      { subPos: 'CB', group: 'CB', defaultRole: 'CD' },
      { subPos: 'RB', group: 'FB', defaultRole: 'IWB' },
      { subPos: 'CDM', group: 'CDM', defaultRole: 'A' },
      { subPos: 'CDM', group: 'CDM', defaultRole: 'DLP' },
      { subPos: 'LW', group: 'WING', defaultRole: 'IW' },
      { subPos: 'CAM', group: 'CAM', defaultRole: 'AP' },
      { subPos: 'RW', group: 'WING', defaultRole: 'IF' },
      { subPos: 'ST', group: 'ST', defaultRole: 'AF' }
    ]
  };

  // 3. BẢN ĐỒ ÁNH XẠ ĐÚNG VỊ TRÍ ĐỜI THỰC CHO CÁC NGÔI SAO
  const EXACT_POS_MAP = {
    // Arsenal
    'William Saliba': 'CB,BPD', 'Gabriel Magalhaes': 'CB,CD', 'Ben White': 'RB,FB', 'Jurrien Timber': 'RB,IWB',
    'Riccardo Calafiori': 'LB,IWB', 'Oleksandr Zinchenko': 'LB,IWB', 'Declan Rice': 'CDM,BBM', 'Martin Odegaard': 'CAM,AP',
    'Mikel Merino': 'CM,BBM', 'Thomas Partey': 'CDM,A', 'Jorginho': 'CDM,DLP', 'Ethan Nwaneri': 'CAM,AP',
    'Bukayo Saka': 'RW,IF', 'Kai Havertz': 'ST,F9', 'Gabriel Martinelli': 'LW,IF', 'Leandro Trossard': 'LW,IW',
    // Man City
    'Ruben Dias': 'CB,CD', 'Josko Gvardiol': 'LB,IWB', 'Manuel Akanji': 'CB,BPD', 'John Stones': 'CB,BPD',
    'Kyle Walker': 'RB,FB', 'Rico Lewis': 'RB,IWB', 'Rodri': 'CDM,DLP', 'Kevin De Bruyne': 'CAM,AP',
    'Bernardo Silva': 'CAM,AP', 'Phil Foden': 'CAM,SS', 'Mateo Kovacic': 'CM,DLP', 'Ilkay Gundogan': 'CM,BBM',
    'Erling Haaland': 'ST,P', 'Jeremy Doku': 'LW,W', 'Savinho': 'RW,W', 'Jack Grealish': 'LW,IW',
    // Liverpool
    'Virgil van Dijk': 'CB,BPD', 'Trent Alexander-Arnold': 'RB,IWB', 'Ibrahima Konate': 'CB,CD', 'Andrew Robertson': 'LB,WB',
    'Joe Gomez': 'CB,CD', 'Kostas Tsimikas': 'LB,WB', 'Alexis Mac Allister': 'CM,DLP', 'Dominik Szoboszlai': 'CAM,MEZ',
    'Ryan Gravenberch': 'CDM,DLP', 'Curtis Jones': 'CM,BBM', 'Wataru Endo': 'CDM,A', 'Harvey Elliott': 'CAM,AP',
    'Mohamed Salah': 'RW,IF', 'Luis Diaz': 'LW,IF', 'Cody Gakpo': 'LW,IF', 'Darwin Nunez': 'ST,AF',
    // Chelsea
    'Levi Colwill': 'CB,BPD', 'Reece James': 'RB,WB', 'Marc Cucurella': 'LB,IWB', 'Wesley Fofana': 'CB,CD',
    'Malo Gusto': 'RB,WB', 'Tosin Adarabioyo': 'CB,CD', 'Cole Palmer': 'CAM,AP', 'Moises Caicedo': 'CDM,BWM',
    'Enzo Fernandez': 'CM,DLP', 'Romeo Lavia': 'CDM,A', 'Christopher Nkunku': 'CAM,SS', 'Nicolas Jackson': 'ST,AF',
    'Pedro Neto': 'RW,W', 'Jadon Sancho': 'LW,IW', 'Noni Madueke': 'RW,IF',
    // Man Utd
    'Lisandro Martinez': 'CB,BPD', 'Matthijs de Ligt': 'CB,CD', 'Noussair Mazraoui': 'RB,IWB', 'Diogo Dalot': 'RB,WB',
    'Leny Yoro': 'CB,BPD', 'Luke Shaw': 'LB,WB', 'Bruno Fernandes': 'CAM,AP', 'Kobbie Mainoo': 'CM,BBM',
    'Manuel Ugarte': 'CDM,BWM', 'Casemiro': 'CDM,A', 'Mason Mount': 'CAM,AM', 'Christian Eriksen': 'CM,DLP',
    'Marcus Rashford': 'LW,IF', 'Alejandro Garnacho': 'LW,W', 'Amad Diallo': 'RW,IW', 'Rasmus Hojlund': 'ST,AF',
    // Tottenham, Newcastle, Villa & Stars
    'Cristian Romero': 'CB,BPD', 'Micky van de Ven': 'CB,CD', 'Pedro Porro': 'RB,WB', 'Destiny Udogie': 'LB,IWB',
    'James Maddison': 'CAM,AP', 'Dejan Kulusevski': 'RW,IW', 'Rodrigo Bentancur': 'CDM,DLP', 'Yves Bissouma': 'CDM,BWM',
    'Son Heung-min': 'LW,IF', 'Dominic Solanke': 'ST,PF', 'Brennan Johnson': 'RW,W', 'Timo Werner': 'LW,W',
    'Sven Botman': 'CB,BPD', 'Fabian Schar': 'CB,BPD', 'Kieran Trippier': 'RB,WB', 'Tino Livramento': 'RB,WB',
    'Dan Burn': 'CB,CD', 'Lewis Hall': 'LB,FB', 'Bruno Guimaraes': 'CDM,DLP', 'Sandro Tonali': 'CM,BBM',
    'Joelinton': 'CM,BWM', 'Alexander Isak': 'ST,AF', 'Anthony Gordon': 'LW,IF', 'Harvey Barnes': 'LW,IF',
    'Pau Torres': 'CB,BPD', 'Ezri Konsa': 'CB,CD', 'Lucas Digne': 'LB,WB', 'Matty Cash': 'RB,WB',
    'Ian Maatsen': 'LB,WB', 'Youri Tielemans': 'CM,DLP', 'Amadou Onana': 'CDM,BWM', 'John McGinn': 'CM,BBM',
    'Morgan Rogers': 'CAM,SS', 'Boubacar Kamara': 'CDM,A', 'Ollie Watkins': 'ST,AF', 'Leon Bailey': 'RW,W', 'Jhon Duran': 'ST,P',
    'Kaoru Mitoma': 'LW,IW', 'Joao Pedro': 'ST,F9', 'Pervis Estupinan': 'LB,WB', 'Lewis Dunk': 'CB,BPD',
    'Lucas Paqueta': 'CAM,AP', 'Mohammed Kudus': 'RW,IF', 'Edson Alvarez': 'CDM,A', 'Jarrod Bowen': 'RW,IF',
    'Aaron Wan-Bissaka': 'RB,FB', 'Emerson Palmieri': 'LB,WB', 'Marc Guehi': 'CB,BPD', 'Daniel Munoz': 'RWB,WB',
    'Tyrick Mitchell': 'LB,FB', 'Adam Wharton': 'CDM,DLP', 'Eberechi Eze': 'CAM,AP', 'Jean-Philippe Mateta': 'ST,TF',
    'Antonee Robinson': 'LB,WB', 'Joachim Andersen': 'CB,BPD', 'Emile Smith Rowe': 'CAM,AM', 'Bryan Mbeumo': 'RW,IF',
    'Yoane Wissa': 'ST,AF', 'Illia Zabarnyi': 'CB,BPD', 'Milos Kerkez': 'LB,WB', 'Antoine Semenyo': 'RW,W',
    'Jarrad Branthwaite': 'CB,CD', 'Murillo': 'CB,BPD', 'Morgan Gibbs-White': 'CAM,AP', 'Chris Wood': 'ST,TF',
    'Callum Hudson-Odoi': 'LW,IW', 'Anthony Elanga': 'RW,W', 'Rayan Ait-Nouri': 'LB,WB', 'Matheus Cunha': 'CAM,SS',
    'Jamie Vardy': 'ST,P', 'Liam Delap': 'ST,AF', 'Leif Davis': 'LB,WB', 'Kyle Walker-Peters': 'RB,WB',
    // Chuyển nhượng Quốc tế
    'Victor Osimhen': 'ST,AF', 'Viktor Gyokeres': 'ST,PF', 'Nico Williams': 'LW,W', 'Florian Wirtz': 'CAM,AP',
    'Jamal Musiala': 'CAM,AP', 'Xavi Simons': 'CAM,IW', 'Benjamin Sesko': 'ST,AF', 'Khvicha Kvaratskhelia': 'LW,IF',
    'Ademola Lookman': 'LW,IF', 'Joao Neves': 'CDM,DLP', 'Eduardo Camavinga': 'CDM,BBM', 'Federico Valverde': 'CM,BBM',
    'Alessandro Bastoni': 'CB,WCB', 'Ronald Araujo': 'CB,CD', 'Theo Hernandez': 'LB,WB', 'Achraf Hakimi': 'RB,WB',
    'Martin Zubimendi': 'CDM,DLP', 'Jeremie Frimpong': 'RWB,WB', 'Lamine Yamal': 'RW,IW'
  };

  function inferSubPosAndRole(p, idxInSquad = 0) {
    if (!p) return;
    if (p.subPos && p.prefRole) return;
    if (EXACT_POS_MAP[p.name]) {
      const [sp, rl] = EXACT_POS_MAP[p.name].split(',');
      p.subPos = sp;
      p.prefRole = rl;
      return;
    }
    if (p.pos === 'GK') {
      p.subPos = 'GK'; p.prefRole = p.ovr >= 83 ? 'SK' : 'GK';
    } else if (p.pos === 'DEF') {
      const cycle = ['CB', 'CB', 'LB', 'RB', 'CB', 'LB'];
      p.subPos = cycle[idxInSquad % cycle.length];
      p.prefRole = p.subPos === 'CB' ? (p.ovr >= 82 ? 'BPD' : 'CD') : (p.ovr >= 81 ? 'WB' : 'FB');
    } else if (p.pos === 'MID') {
      const cycle = ['CDM', 'CM', 'CAM', 'CM', 'CDM', 'CAM'];
      p.subPos = cycle[idxInSquad % cycle.length];
      p.prefRole = p.subPos === 'CDM' ? 'DLP' : p.subPos === 'CAM' ? 'AP' : 'BBM';
    } else {
      const cycle = ['ST', 'LW', 'RW', 'ST', 'LW'];
      p.subPos = cycle[idxInSquad % cycle.length];
      p.prefRole = p.subPos === 'ST' ? 'AF' : 'IF';
    }
  }

  // 4. ĐỘ TƯƠNG THÍCH VỊ TRÍ CHI TIẾT (SỞ TRƯỜNG / TRÁI KÈO / TRÁI VỊ TRÍ)
  function calcSlotCompatibility(playerSubPos, slotSubPos) {
    if (playerSubPos === slotSubPos) return { mult: 1.00, color: '#10b981', label: 'Sở trường (100%)' };
    const closePairs = {
      LB: ['LWB'], LWB: ['LB', 'LM'], RB: ['RWB'], RWB: ['RB', 'RM'],
      CB: ['CDM'], CDM: ['CM', 'CB'], CM: ['CDM', 'CAM'], CAM: ['CM', 'LW', 'RW', 'ST'],
      LW: ['LM', 'RW', 'CAM'], LM: ['LW', 'LWB'], RW: ['RM', 'LW', 'CAM'], RM: ['RW', 'RWB'],
      ST: ['CAM', 'LW', 'RW']
    };
    if ((closePairs[playerSubPos] || []).includes(slotSubPos)) {
      return { mult: 0.96, color: '#34d399', label: 'Thích nghi tốt (96%)' };
    }
    const sameLine = {
      LB: ['RB', 'CB'], RB: ['LB', 'CB'], CB: ['LB', 'RB'],
      CDM: ['CAM', 'LM', 'RM'], CM: ['LM', 'RM'], CAM: ['LM', 'RM'],
      LW: ['ST', 'RM'], RW: ['ST', 'LM'], ST: ['LM', 'RM']
    };
    if ((sameLine[playerSubPos] || []).includes(slotSubPos)) {
      return { mult: 0.90, color: '#fbbf24', label: 'Trái cánh / Trái kèo (90%)' };
    }
    return { mult: 0.78, color: '#ef4444', label: 'Trái sở trường (78%)' };
  }

  function findRoleObj(roleId) {
    for (const grp of Object.values(ROLES_DB)) {
      const found = grp.find(r => r.id === roleId);
      if (found) return found;
    }
    return { id: 'CM', short: 'CM', name: 'Vai trò tiêu chuẩn', att: 1, mid: 1, def: 1, dx: 0, dy: 0 };
  }

  function syncAllDetailedPositions() {
    if (typeof S === 'undefined' || !S || !S.clubs) return false;
    S.clubs.forEach(c => {
      let d=0, m=0, f=0;
      c.players.forEach(p => {
        const idx = p.pos === 'DEF' ? d++ : p.pos === 'MID' ? m++ : p.pos === 'FWD' ? f++ : 0;
        inferSubPosAndRole(p, idx);
      });
    });
    (S.market || []).forEach((p, i) => inferSubPosAndRole(p, i));
    (S.youth || []).forEach((p, i) => inferSubPosAndRole(p, i));

    // Khởi tạo mảng 11 Role cho từng sơ đồ
    S.slotRoles ??= {};
    Object.keys(DETAILED_SLOTS).forEach(fm => {
      if (!Array.isArray(S.slotRoles[fm]) || S.slotRoles[fm].length !== 11) {
        S.slotRoles[fm] = DETAILED_SLOTS[fm].map(sl => sl.defaultRole);
      }
    });
    return true;
  }

  // 5. CSS BỔ TRỢ CHO NHÃN SUB-POS & ROLE TRÊN SÂN
  const st = document.createElement('style');
  st.textContent = `
    .subpos-badge {
      display:inline-block; padding:1px 5px; border-radius:4px; font-size:9.5px; font-weight:900;
      letter-spacing:.3px; border:1px solid rgba(255,255,255,.22);
    }
    .sub-GK { background:#78350f; color:#fde68a; }
    .sub-CB, .sub-LB, .sub-RB, .sub-LWB, .sub-RWB { background:#1e3a8a; color:#93c5fd; }
    .sub-CDM, .sub-CM, .sub-CAM, .sub-LM, .sub-RM { background:#064e3b; color:#6ee7b7; }
    .sub-LW, .sub-RW, .sub-ST { background:#7f1d1d; color:#fca5a5; }
    .role-pill-onpitch {
      display:inline-block; margin-top:1px; padding:1px 5px; border-radius:4px;
      background:#09111f; border:1px solid #fbbf2488; color:#fbbf24; font-size:9px; font-weight:800;
    }
    .role-grid-box {
      display:grid; grid-template-columns:repeat(auto-fit, minmax(215px, 1fr)); gap:7px; margin-top:8px;
    }
  `;
  document.head.appendChild(st);

  // 6. TỐI ƯU NÚT "TỰ CHỌN MẠNH NHẤT" ĐÚNG THEO LB / CB / RB / CDM / CAM / LW / RW / ST
  window.autoPickLineup = function (silent = false) {
    syncAllDetailedPositions();
    const dSlots = DETAILED_SLOTS[S.formation] || DETAILED_SLOTS['4-3-3'];
    const avail = myClub().players.filter(p => p.injured <= 0 && p.suspended <= 0);
    const used = new Set();
    const chosen = [];

    dSlots.forEach((sl, idx) => {
      const scored = avail.filter(p => !used.has(p.id)).map(p => {
        const comp = calcSlotCompatibility(p.subPos, sl.subPos);
        const fitFactor = 0.78 + (p.fitness / 100) * 0.22;
        return { p, score: p.ovr * comp.mult * fitFactor };
      }).sort((a, b) => b.score - a.score);

      const best = scored[0]?.p || myClub().players.find(p => !used.has(p.id));
      if (best) {
        used.add(best.id);
        chosen.push(best.id);
        // Nếu cầu thủ có Role sở trường nằm trong nhóm của vị trí đó, tự gán Role sở trường luôn
        const allowed = ROLES_DB[sl.group] || [];
        if (allowed.some(r => r.id === best.prefRole)) {
          S.slotRoles[S.formation][idx] = best.prefRole;
        }
      }
    });

    S.lineupIds = chosen;
    if (!S.captainId || !S.lineupIds.includes(S.captainId)) S.captainId = S.lineupIds[0];
    if (!S.pkId || !S.lineupIds.includes(S.pkId)) S.pkId = S.lineupIds[S.lineupIds.length - 1];
    saveGame();
    if (!silent) { renderView(); toast('⚡ Đã xếp đội hình chuẩn từng vị trí (LB/CB/RB/CDM/CAM/LW/RW/ST) & Role sở trường!'); }
  };

  // 7. CẬP NHẬT SỨC MẠNH ĐỘI HÌNH DỰA TRÊN ĐỘ HỢP VỊ TRÍ & ROLE CHIẾN THUẬT
  const prevGetTeamRatings = window.getTeamRatings;
  window.getTeamRatings = function (clubObj, isMyTeam = false) {
    const base = prevGetTeamRatings(clubObj, isMyTeam);
    if (!isMyTeam || !S || !S.slotRoles) return base;
    syncAllDetailedPositions();
    const dSlots = DETAILED_SLOTS[S.formation] || DETAILED_SLOTS['4-3-3'];
    const roles = S.slotRoles[S.formation] || [];

    let attAdd = 0, midAdd = 0, defAdd = 0, mismatchPenalty = 0;
    S.lineupIds.forEach((pid, idx) => {
      const p = myClub().players.find(x => x.id === pid);
      const sl = dSlots[idx];
      if (!p || !sl) return;
      const comp = calcSlotCompatibility(p.subPos, sl.subPos);
      if (comp.mult < 1) mismatchPenalty += (1 - comp.mult) * 18;
      const rObj = findRoleObj(roles[idx] || sl.defaultRole);
      attAdd += rObj.att; midAdd += rObj.mid; defAdd += rObj.def;
    });

    base.att = Math.max(50, Math.round(base.att + attAdd * 0.45 - mismatchPenalty * 0.35));
    base.mid = Math.max(50, Math.round(base.mid + midAdd * 0.45 - mismatchPenalty * 0.35));
    base.def = Math.max(50, Math.round(base.def + defAdd * 0.45 - mismatchPenalty * 0.35));
    base.ovr = Math.round((base.att + base.mid + base.def) / 3);
    return base;
  };

  // 8. GẮN NHÃN VỊ TRÍ CHI TIẾT + BẢNG CHỈNH PLAYER ROLES VÀO GIAO DIỆN
  const prevRenderView = window.renderView;
  window.renderView = function () {
    syncAllDetailedPositions();
    prevRenderView();

    const mc = myClub();
    if (!mc) return;

    // A. Mở rộng Màn hình Đội hình (Sân 2D + Bảng cấu hình 11 Vai trò chiến thuật)
    if (currentTab === 'squad') {
      const dSlots = DETAILED_SLOTS[S.formation] || DETAILED_SLOTS['4-3-3'];
      const curRoles = S.slotRoles[S.formation];

      // Gắn nhãn [LB • IWB], [CB • BPD]... ngay dưới chân từng cầu thủ trên Sân 2D
      document.querySelectorAll('.p-node').forEach((node, idx) => {
        const pid = S.lineupIds[idx];
        const p = mc.players.find(x => x.id === pid);
        const sl = dSlots[idx];
        if (!p || !sl) return;
        const comp = calcSlotCompatibility(p.subPos, sl.subPos);
        const rObj = findRoleObj(curRoles[idx]);
        const roleTag = document.createElement('div');
        roleTag.innerHTML = `<span class="role-pill-onpitch" style="border-color:${comp.color};color:${comp.color};" title="Sở trường cầu thủ: ${p.subPos} (${comp.label})">${sl.subPos} • ${rObj.short}</span>`;
        node.appendChild(roleTag);
      });

      // Cập nhật cột Vị trí của danh sách Dự bị từ DEF/MID/FWD sang LB/CB/RB/CDM/CAM/LW/RW/ST
      const benchPlayers = mc.players.filter(p => !S.lineupIds.includes(p.id));
      const benchRows = document.querySelectorAll('#view-container table tbody tr');
      benchRows.forEach((tr, i) => {
        const bp = benchPlayers[i];
        if (!bp || !tr.cells[0]) return;
        tr.cells[0].innerHTML = `<span class="subpos-badge sub-${bp.subPos}">${bp.subPos}</span><div style="font-size:9px;color:var(--gold);margin-top:2px;">${bp.prefRole}</div>`;
      });

      // Thêm Bảng Tinh Chỉnh 11 Vai Trò Chiến Thuật (Player Roles) ngay bên dưới Sân 2D
      const container = document.getElementById('view-container');
      const rolePanel = document.createElement('div');
      rolePanel.className = 'card';
      rolePanel.style.marginTop = '12px';
      rolePanel.style.borderColor = 'var(--gold)';
      rolePanel.innerHTML = `
        <div class="card-title">
          <span>♟️ Tinh Chỉnh Vai Trò Chiến Thuật (Player Roles — Chuẩn Football Manager)</span>
          <span style="font-size:11px;color:var(--muted);">Mỗi Role điều chỉnh hướng di chuyển trên sân 2D & chỉ số ATT/MID/DEF</span>
        </div>
        <div class="role-grid-box">
          ${dSlots.map((sl, idx) => {
            const p = mc.players.find(x => x.id === S.lineupIds[idx]);
            if (!p) return '';
            const comp = calcSlotCompatibility(p.subPos, sl.subPos);
            const roleList = ROLES_DB[sl.group] || [];
            return `<div style="background:#08101d;border:1px solid #1e293b;border-left:3px solid ${comp.color};border-radius:9px;padding:8px 10px;">
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;margin-bottom:5px;">
                <span><span class="subpos-badge sub-${sl.subPos}">${sl.subPos}</span> <b>${p.name}</b></span>
                <span style="font-size:10px;color:${comp.color};font-weight:700;" title="${comp.label}">Gốc: ${p.subPos}</span>
              </div>
              <select style="width:100%;font-size:11.5px;padding:5px 7px;" onchange="changeSlotRole(${idx}, this.value)">
                ${roleList.map(r => `<option value="${r.id}" ${curRoles[idx] === r.id ? 'selected' : ''}>[${r.short}] ${r.name}${p.prefRole === r.id ? ' ★' : ''}</option>`).join('')}
              </select>
            </div>`;
          }).join('')}
        </div>
      `;
      container.appendChild(rolePanel);
    }

    // B. Mở rộng Tab Chuyển nhượng: Hiển thị LB/CB/RB/CDM/CAM/LW/RW/ST + Bộ lọc chi tiết
    if (currentTab === 'transfer') {
      const tables = document.querySelectorAll('#view-container table');
      // Bảng thị trường (trái)
      if (tables[0]) {
        const shownMarket = S.market.filter(p => (typeof tfPosFilter === 'undefined' || tfPosFilter === 'ALL') || p.pos === tfPosFilter || p.subPos === tfPosFilter);
        tables[0].querySelectorAll('tbody tr').forEach((tr, i) => {
          const mp = shownMarket[i];
          if (mp && tr.cells[0]) {
            tr.cells[0].innerHTML = `<span class="subpos-badge sub-${mp.subPos}">${mp.subPos}</span><div style="font-size:9px;color:var(--gold);margin-top:2px;">${mp.prefRole}</div>`;
          }
        });
      }
      // Bảng bán cầu thủ đội nhà (phải)
      if (tables[1]) {
        tables[1].querySelectorAll('tbody tr').forEach((tr, i) => {
          const mp = mc.players[i];
          if (mp && tr.cells[0]) {
            tr.cells[0].innerHTML = `<span class="subpos-badge sub-${mp.subPos}">${mp.subPos}</span>`;
          }
        });
      }
    }

    // C. Mở rộng Tab Quản trị (Sandbox Editor): Cho phép đổi trực tiếp Vị trí chi tiết (LB/CB/RB...) & Role gốc
    if (currentTab === 'editor') {
      const allSubPos = ['GK','LB','CB','RB','LWB','RWB','CDM','CM','CAM','LM','RM','LW','RW','ST'];
      const edCard = document.createElement('div');
      edCard.className = 'card';
      edCard.style.marginTop = '12px';
      edCard.innerHTML = `
        <div class="card-title"><span>🎯 Đổi Vị Trí Sở Trường Chi Tiết (LB, CB, RB, CDM, CAM, LW, RW, ST...)</span></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:6px;max-height:260px;overflow-y:auto;">
          ${mc.players.map(p => `<div style="background:#08101d;padding:6px 9px;border-radius:8px;display:flex;justify-content:space-between;align-items:center;font-size:11.5px;">
            <span><b>${p.name}</b></span>
            <select style="padding:3px 6px;font-size:11px;" onchange="changePlayerNaturalSubPos('${p.id}', this.value)">
              ${allSubPos.map(sp => `<option value="${sp}" ${p.subPos === sp ? 'selected' : ''}>${sp}</option>`).join('')}
            </select>
          </div>`).join('')}
        </div>
      `;
      document.getElementById('view-container').appendChild(edCard);
    }
  };

  window.changeSlotRole = function (slotIdx, roleId) {
    S.slotRoles[S.formation][slotIdx] = roleId;
    const rObj = findRoleObj(roleId);
    saveGame(); renderView();
    toast(`♟️ Đã gán vai trò [${rObj.short}] ${rObj.name}!`);
  };

  window.changePlayerNaturalSubPos = function (pid, newSubPos) {
    const p = myClub().players.find(x => x.id === pid);
    if (!p) return;
    p.subPos = newSubPos;
    p.pos = newSubPos === 'GK' ? 'GK' : ['LB','CB','RB','LWB','RWB'].includes(newSubPos) ? 'DEF' : ['CDM','CM','CAM','LM','RM'].includes(newSubPos) ? 'MID' : 'FWD';
    saveGame(); renderView();
    toast(`Đã chuyển vị trí sở trường của ${p.name} thành ${newSubPos}!`);
  };

  // 9. ĐƯA CHUYỂN ĐỘNG ROLE (INVERTED WING-BACK, FALSE 9, WING-BACK, ANCHOR...) VÀO TRẬN ĐẤU 2D CANVAS
  const prevOpenMatch = window.openMatchModal;
  window.openMatchModal = function () {
    syncAllDetailedPositions();
    prevOpenMatch();
    if (!M || !M.dots || M.dots.length < 22) return;

    const slots = FORMATIONS[S.formation]?.slots || FORMATIONS['4-3-3'].slots;
    const curRoles = S.slotRoles[S.formation] || [];
    const myDotsOffset = M.isHome ? 0 : 11;

    slots.forEach((sl, i) => {
      const d = M.dots[myDotsOffset + i];
      if (!d) return;
      const rObj = findRoleObj(curRoles[i]);
      // Quy đổi từ sân dọc (x: trái->phải 0..100, y: trên->dưới 88->15) sang Canvas ngang (640x400)
      let cx = 42 + ((100 - sl.y) / 90) * 350 + rObj.dx;
      let cy = 35 + (sl.x / 100) * 330;
      // Nếu bó vào trung lộ (Inverted Wing-Back / Inside Forward), kéo y về trục giữa 200
      if (rObj.dy !== 0) {
        cy += (cy < 200 ? 1 : -1) * rObj.dy;
      }
      cx = Math.min(460, Math.max(36, cx));
      cy = Math.min(365, Math.max(35, cy));
      d.baseX = M.isHome ? cx : (640 - cx);
      d.baseY = cy;
      d.x = d.baseX; d.y = d.baseY;
      d.roleShort = rObj.short;
    });
  };

  // Khởi tạo ngay khi mở game
  setTimeout(() => {
    if (syncAllDetailedPositions()) renderView();
  }, 180);
})();