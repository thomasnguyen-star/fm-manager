/* ============================================================================
   MODULE MỤC 1, 2 & 3 - ULTIMATE EXPANSION:
   1. Sơ đồ Chiến thuật Kép (In Possession / Out of Possession) + Tactical Visualizer + Bẫy Pressing
   2. Highlight 3D Đa kịch bản (Đá phạt hàng rào 3D, Penalty góc nhìn thứ 1, Đánh đầu phạt góc, Cứu thua 1v1)
      kèm Khán đài đông khán giả, Đèn pha Champions League & Pháo sáng Ultras
   3. Tuyển trạch Thông minh (Đăng tin tìm cầu thủ / Chào bán) & Điều khoản phụ (Buy-back, Loan-to-buy, Bonus)
   ============================================================================ */

(function () {
  if (window.__TACTICS3D_CLAUSES_LOADED__) return;
  window.__TACTICS3D_CLAUSES_LOADED__ = true;

  /* --------------------------------------------------------------------------
     0. KHỞI TẠO DỮ LIỆU MỞ RỘNG AN TOÀN TRONG TRẠNG THÁI GAME (S)
     -------------------------------------------------------------------------- */
  const IN_POSS_SHAPES = {
    '3-2-4-1': {
      name: '3-2-4-1 (Pep / Arteta Box Midfield)', attMod: 5, midMod: 4, defMod: -2,
      slots: [
        {x:50,y:88}, {x:24,y:70},{x:50,y:72},{x:76,y:70},
        {x:38,y:54},{x:62,y:54},
        {x:14,y:30},{x:36,y:33},{x:64,y:33},{x:86,y:30},
        {x:50,y:14}
      ]
    },
    '2-3-5': {
      name: '2-3-5 (Tấn công Dồn dập 5 Mũi nhọn)', attMod: 8, midMod: 2, defMod: -4,
      slots: [
        {x:50,y:88}, {x:35,y:68},{x:65,y:68},
        {x:25,y:50},{x:50,y:52},{x:75,y:50},
        {x:12,y:22},{x:31,y:24},{x:50,y:14},{x:69,y:24},{x:88,y:22}
      ]
    },
    '4-2-4': {
      name: '4-2-4 (Đánh biên Tốc độ cao)', attMod: 6, midMod: 0, defMod: -2,
      slots: [
        {x:50,y:88}, {x:15,y:64},{x:38,y:70},{x:62,y:70},{x:85,y:64},
        {x:38,y:48},{x:62,y:48},
        {x:15,y:20},{x:38,y:17},{x:62,y:17},{x:85,y:20}
      ]
    }
  };

  const OUT_POSS_SHAPES = {
    '4-4-2-low': {
      name: '4-4-2 Low Block (Khối phòng ngự thấp)', attMod: -2, midMod: 2, defMod: 6,
      slots: [
        {x:50,y:90}, {x:16,y:76},{x:38,y:78},{x:62,y:78},{x:84,y:76},
        {x:16,y:58},{x:38,y:60},{x:62,y:60},{x:84,y:58},
        {x:38,y:38},{x:62,y:38}
      ]
    },
    '5-4-1-bus': {
      name: '5-4-1 Park The Bus (Đổ bê tông 2 tầng)', attMod: -4, midMod: 1, defMod: 9,
      slots: [
        {x:50,y:91}, {x:12,y:77},{x:31,y:80},{x:50,y:81},{x:69,y:80},{x:88,y:77},
        {x:18,y:60},{x:39,y:62},{x:61,y:62},{x:82,y:60},
        {x:50,y:40}
      ]
    },
    '4-1-4-1-mid': {
      name: '4-1-4-1 Mid-Block (Khóa trung lộ)', attMod: 0, midMod: 4, defMod: 4,
      slots: [
        {x:50,y:89}, {x:15,y:73},{x:38,y:75},{x:62,y:75},{x:85,y:73},
        {x:50,y:61},
        {x:16,y:47},{x:38,y:49},{x:62,y:49},{x:84,y:47},
        {x:50,y:27}
      ]
    }
  };

  const PRESS_TRAPS = {
    balanced: { id: 'balanced', name: '⚖️ Cân bằng tiêu chuẩn', counterBonus: 0, offsideTrap: 0 },
    wide_trap: { id: 'wide_trap', name: '🪤 Bẫy Pressing Biên (Ép ra cánh cướp bóng)', counterBonus: 0.012, offsideTrap: 0.05 },
    high_line: { id: 'high_line', name: '🚩 Bẫy Việt vị Dâng cao (High Line Gegenpress)', counterBonus: 0.008, offsideTrap: 0.28 }
  };

  function ensureAdvancedState() {
    if (typeof S === 'undefined' || !S || !S.clubs) return false;
    S.dualTactics ??= {
      enabled: true,
      inShape: '3-2-4-1',
      outShape: '4-4-2-low',
      pressTrap: 'wide_trap',
      previewPhase: 'base' // 'base' | 'in' | 'out'
    };
    S.buybackList ??= [];     // [{ player, clausePrice, soldTo, seasonSold }]
    S.loanOptionDeals ??= []; // [{ playerId, playerName, optionFee }]
    S.goalBonusClauses ??= [];// [{ playerId, playerName, targetGoals, bonusFee, paid }]
    S.scoutAdsResults ??= []; // Danh sách CLB chào hàng theo yêu cầu
    return true;
  }

  /* --------------------------------------------------------------------------
     CSS BỔ TRỢ GIAO DIỆN CHO SƠ ĐỒ KÉP & HỢP ĐỒNG CHUYÊN SÂU
     -------------------------------------------------------------------------- */
  const st = document.createElement('style');
  st.textContent = `
    .dual-tac-bar {
      background: linear-gradient(90deg, #071324, #0d2137, #071324);
      border: 1px solid rgba(56, 189, 248, 0.4); border-radius: 14px;
      padding: 12px; margin-bottom: 12px;
    }
    .phase-pill {
      padding: 6px 12px; border-radius: 99px; font-size: 11.5px; font-weight: 800;
      border: 1px solid #334155; background: #0b1526; color: #cbd5e1; cursor: pointer;
    }
    .phase-pill.active-in { background: #10b981; color: #022c22; border-color: #34d399; }
    .phase-pill.active-out { background: #38bdf8; color: #082f49; border-color: #7dd3fc; }
    .phase-pill.active-base { background: #fbbf24; color: #1e1b4b; border-color: #fde68a; }
    .clause-box {
      background: #07101d; border: 1px dashed #38bdf866; border-radius: 10px;
      padding: 10px; margin-top: 8px; font-size: 12px;
    }
    .sc3d-toolbar {
      display: flex; gap: 6px; flex-wrap: wrap; margin-top: 8px; justify-content: center;
    }
  `;
  document.head.appendChild(st);

  /* ==========================================================================
     MỤC 1: SƠ ĐỒ KÉP (IN / OUT OF POSSESSION), VISUALIZER & BẪY PRESSING
     ========================================================================== */
  const prevGetRatings = window.getTeamRatings;
  window.getTeamRatings = function (clubObj, isMyTeam = false) {
    const base = prevGetRatings(clubObj, isMyTeam);
    if (!isMyTeam || !ensureAdvancedState() || !S.dualTactics.enabled) return base;
    const inS = IN_POSS_SHAPES[S.dualTactics.inShape] || IN_POSS_SHAPES['3-2-4-1'];
    const outS = OUT_POSS_SHAPES[S.dualTactics.outShape] || OUT_POSS_SHAPES['4-4-2-low'];
    base.att = Math.max(50, Math.round(base.att + inS.attMod * 0.55 + outS.attMod * 0.25));
    base.mid = Math.max(50, Math.round(base.mid + (inS.midMod + outS.midMod) * 0.45));
    base.def = Math.max(50, Math.round(base.def + outS.defMod * 0.55 + inS.defMod * 0.25));
    base.ovr = Math.round((base.att + base.mid + base.def) / 3);
    return base;
  };

  window.setTacticalVisualizerPhase = function (phase) {
    ensureAdvancedState();
    S.dualTactics.previewPhase = phase;
    saveGame();
    applyPitchVisualizerCoordinates();
    document.querySelectorAll('[data-vis-phase]').forEach(btn => {
      const p = btn.dataset.visPhase;
      btn.className = 'phase-pill ' + (p === phase ? (p === 'in' ? 'active-in' : p === 'out' ? 'active-out' : 'active-base') : '');
    });
  };

  function applyPitchVisualizerCoordinates() {
    if (currentTab !== 'squad' || !ensureAdvancedState()) return;
    const phase = S.dualTactics.previewPhase || 'base';
    let targetSlots = FORMATIONS[S.formation]?.slots;
    if (phase === 'in') targetSlots = IN_POSS_SHAPES[S.dualTactics.inShape]?.slots || targetSlots;
    if (phase === 'out') targetSlots = OUT_POSS_SHAPES[S.dualTactics.outShape]?.slots || targetSlots;
    if (!targetSlots) return;

    document.querySelectorAll('.pitch-2d .p-node').forEach((node, idx) => {
      const sl = targetSlots[idx];
      if (sl) {
        node.style.transition = 'left 0.48s cubic-bezier(0.22,1,0.36,1), top 0.48s cubic-bezier(0.22,1,0.36,1)';
        node.style.left = sl.x + '%';
        node.style.top = sl.y + '%';
      }
    });
  }

  /* ==========================================================================
     MỤC 2: NÂNG CẤP SÂN VẬN ĐỘNG 3D KHÁN ĐÀI, ĐÈN PHA & 4 KỊCH BẢN MỚI
     (freekick: Đá phạt hàng rào | penalty_fpv: Pen góc nhìn thứ 1 |
      corner_header: Đánh đầu phạt góc | gk_save: Thủ môn cứu thua 1-đối-1)
     ========================================================================== */
  function createHumanoid3D(THREE, jerseyHex, shortsHex, skinHex = 0xf1c27d, isGK = false) {
    const root = new THREE.Group();
    const jMat = new THREE.MeshLambertMaterial({ color: jerseyHex });
    const sMat = new THREE.MeshLambertMaterial({ color: shortsHex });
    const skMat = new THREE.MeshLambertMaterial({ color: skinHex });
    const bMat = new THREE.MeshLambertMaterial({ color: 0x111111 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.95, 0.4), jMat);
    torso.position.y = 1.55; root.add(torso);
    const hips = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.35, 0.38), sMat);
    hips.position.y = 0.95; root.add(hips);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 14), skMat);
    head.position.y = 2.32; root.add(head);

    const mkArm = (s) => {
      const g = new THREE.Group(); g.position.set(s * 0.48, 1.95, 0);
      const u = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.55, 8), isGK ? jMat : skMat);
      u.position.y = -0.28; g.add(u); return g;
    };
    const mkLeg = (s) => {
      const g = new THREE.Group(); g.position.set(s * 0.2, 0.85, 0);
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.72, 8), jMat);
      l.position.y = -0.36;
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.34), bMat);
      boot.position.set(0, -0.76, 0.06);
      g.add(l); g.add(boot); return g;
    };
    const leftArm = mkArm(-1), rightArm = mkArm(1), leftLeg = mkLeg(-1), rightLeg = mkLeg(1);
    root.add(leftArm, rightArm, leftLeg, rightLeg);
    root.userData = { leftArm, rightArm, leftLeg, rightLeg };
    return root;
  }

  function buildStadiumEnvironment3D(THREE, scene, isNightMatch) {
    // Bầu trời & Sương mù theo giờ thi đấu (Chiều nắng xiên vs Đêm Champions League)
    scene.fog = new THREE.FogExp2(isNightMatch ? 0x050b18 : 0x3b6998, isNightMatch ? 0.014 : 0.009);
    scene.background = new THREE.Color(isNightMatch ? 0x040914 : 0x5c94c8);

    scene.add(new THREE.AmbientLight(isNightMatch ? 0xdbeafe : 0xfff7ed, isNightMatch ? 0.58 : 0.78));
    const mainSun = new THREE.DirectionalLight(isNightMatch ? 0xe0f2fe : 0xfde68a, isNightMatch ? 1.05 : 1.15);
    mainSun.position.set(isNightMatch ? 16 : -24, isNightMatch ? 28 : 14, 18);
    scene.add(mainSun);

    // Mặt cỏ sọc xanh + vạch vôi
    for (let i = -5; i <= 5; i++) {
      const stp = new THREE.Mesh(
        new THREE.PlaneGeometry(38, 4.2),
        new THREE.MeshLambertMaterial({ color: i % 2 === 0 ? 0x0f7a4a : 0x0b613b })
      );
      stp.rotation.x = -Math.PI / 2; stp.position.set(0, 0, i * 4.2 - 3);
      scene.add(stp);
    }
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const gLine = new THREE.Mesh(new THREE.PlaneGeometry(34, 0.14), lineMat);
    gLine.rotation.x = -Math.PI / 2; gLine.position.set(0, 0.02, -14);
    const bLine = new THREE.Mesh(new THREE.PlaneGeometry(16.5, 0.12), lineMat);
    bLine.rotation.x = -Math.PI / 2; bLine.position.set(0, 0.02, -2);
    const penSpot = new THREE.Mesh(new THREE.CircleGeometry(0.18, 12), lineMat);
    penSpot.rotation.x = -Math.PI / 2; penSpot.position.set(0, 0.02, -6.5);
    scene.add(gLine, bLine, penSpot);

    // Khung thành 3D
    const postMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.75, 12), postMat);
    lp.position.set(-3.85, 1.37, -14);
    const rp = lp.clone(); rp.position.x = 3.85;
    const cb = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 7.85, 12), postMat);
    cb.rotation.z = Math.PI / 2; cb.position.set(0, 2.75, -14);
    const net = new THREE.Mesh(
      new THREE.BoxGeometry(7.7, 2.7, 2.1),
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0, wireframe: true, transparent: true, opacity: 0.36 })
    );
    net.position.set(0, 1.35, -15.05);
    scene.add(lp, rp, cb, net);

    // Khán đài 3 tầng phía sau và 2 bên + Đám đông khán giả nhiều màu + Pháo sáng
    const standMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
    for (let row = 0; row < 4; row++) {
      const tier = new THREE.Mesh(new THREE.BoxGeometry(40, 1.4, 2.2), standMat);
      tier.position.set(0, 1.0 + row * 1.45, -19.2 - row * 2.1);
      scene.add(tier);
    }

    // Hạt khán giả trên khán đài (Points)
    const crowdGeo = new THREE.BufferGeometry();
    const cPos = [], cCol = [];
    const palette = [new THREE.Color(0xef4444), new THREE.Color(0xfbbf24), new THREE.Color(0xffffff), new THREE.Color(0x38bdf8), new THREE.Color(0x10b981)];
    for (let i = 0; i < 650; i++) {
      const row = Math.floor(Math.random() * 4);
      cPos.push((Math.random() - 0.5) * 38, 1.85 + row * 1.45 + Math.random() * 0.5, -18.5 - row * 2.1);
      const col = palette[Math.floor(Math.random() * palette.length)];
      cCol.push(col.r, col.g, col.b);
    }
    crowdGeo.setAttribute('position', new THREE.Float32BufferAttribute(cPos, 3));
    crowdGeo.setAttribute('color', new THREE.Float32BufferAttribute(cCol, 3));
    const crowdPts = new THREE.Points(crowdGeo, new THREE.PointsMaterial({ size: 0.42, vertexColors: true }));
    scene.add(crowdPts);

    // 4 Cột Đèn Pha Sân Vận Động & Pháo sáng Ultras khi đá tối
    const flares = [];
    if (isNightMatch) {
      [-17, 17].forEach(px => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 18, 8), new THREE.MeshBasicMaterial({ color: 0x475569 }));
        pole.position.set(px, 9, -22);
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.4, 0.5), new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
        lamp.position.set(px, 18.2, -21.6);
        scene.add(pole, lamp);
      });
      // Pháo sáng đỏ rực trên khán đài
      [-11, 4, 13].forEach(fx => {
        const fl = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 10), new THREE.MeshBasicMaterial({ color: 0xff2a2a }));
        fl.position.set(fx, 4.8, -22.5);
        scene.add(fl);
        flares.push(fl);
      });
    }

    return { net, crowdPts, flares };
  }

  let custom3DAnim = null;
  window.playMultiScenario3D = function (scenarioType, meta = {}) {
    if (!window.THREE) return;
    // Mở khung overlay 3D có sẵn từ match3d-locker.js (hoặc tự tạo nếu cần)
    let ov = document.getElementById('hl3d-overlay');
    if (!ov && typeof window.play3DGoalHighlight === 'function') {
      // Khởi tạo DOM qua hàm gốc 1 lần
      window.play3DGoalHighlight({ scorerName: meta.actor || 'Ngôi sao', minute: meta.minute || 45, teamName: meta.teamName || 'CLB', scoreText: meta.scoreText || '' }, false);
      window.close3DHighlight();
      ov = document.getElementById('hl3d-overlay');
    }
    if (!ov) return;

    if (typeof M !== 'undefined' && M && M.timer && !M.finished) {
      clearInterval(M.timer);
      M._pausedFor3D = true;
    }

    cancelAnimationFrame(custom3DAnim);
    const wrap = document.getElementById('hl3d-canvas-wrap');
    wrap.querySelectorAll('canvas').forEach(c => c.remove());
    ov.style.display = 'flex';

    const isNight = meta.isNight ?? (typeof M !== 'undefined' && M?.task?.type === 'cup');
    const titles = {
      freekick: ['🎯 SIÊU PHẨM ĐÁ PHẠT HÀNG RÀO 3D!', `${meta.actor || 'Chuyên gia đá phạt'} vẽ đường cong hình quả chuối vượt qua 5 người!`],
      penalty_fpv: ['🥅 GÓC NHÌN THỨ NHẤT: CÚ SÚT PENALTY 11M!', `${meta.actor || 'Chân sút 11m'} đối mặt trực diện thủ môn từ chấm phạt đền!`],
      corner_header: ['🚩 KHÔNG CHIẾN PHẠT GÓC DŨNG MÃNH 3D!', `${meta.actor || 'Trung vệ thép'} bật cao đánh đầu đập đất tung lưới!`],
      gk_save: ['🧤 PHA CỨU THUA 1-ĐỐI-1 XUẤT THẦN 3D!', `Thủ môn bay người phản xạ cứu bàn thua trông thấy cho đội nhà!`]
    };
    const [tagTxt, subTxt] = titles[scenarioType] || titles.freekick;
    document.getElementById('hl3d-tag').textContent = isNight ? '✨ CHAMPIONS NIGHT 3D REPLAY' : '☀️ DAYLIGHT STADIUM 3D REPLAY';
    document.getElementById('hl3d-title').textContent = tagTxt;
    document.getElementById('hl3d-sub').textContent = subTxt;

    const W = wrap.clientWidth || 740, H = wrap.clientHeight || 420;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 220);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    wrap.appendChild(renderer.domElement);

    const env = buildStadiumEnvironment3D(THREE, scene, isNight);
    const attHex = meta.attColor || '#ef0107';
    const defHex = meta.defColor || '#2563eb';

    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 16), new THREE.MeshLambertMaterial({ color: 0xffffff }));
    scene.add(ball);

    const keeper = createHumanoid3D(THREE, '#eab308', '#111827', 0xf1c27d, true);
    keeper.position.set(0, 0, -13.6);
    scene.add(keeper);

    // KỊCH BẢN A: ĐÁ PHẠT HÀNG RÀO 5 NGƯỜI NHẢY LÊN, BÓNG XOÁY QUẢ CHUỐI
    const actors = [];
    if (scenarioType === 'freekick') {
      const shooter = createHumanoid3D(THREE, attHex, '#ffffff');
      shooter.position.set(-2.2, 0, 5.2); shooter.rotation.y = Math.PI;
      scene.add(shooter);
      const wall = [];
      for (let i = 0; i < 5; i++) {
        const w = createHumanoid3D(THREE, defHex, '#111827');
        w.position.set(-2.1 + i * 0.62, 0, -3.2);
        scene.add(w); wall.push(w);
      }
      ball.position.set(-1.6, 0.28, 3.2);
      camera.position.set(-2.6, 3.6, 10.2);
      actors.push({ shooter, wall });
    }
    // KỊCH BẢN B: PENALTY GÓC NHÌN THỨ NHẤT (FIRST-PERSON POV)
    else if (scenarioType === 'penalty_fpv') {
      ball.position.set(0, 0.28, -6.5);
      camera.position.set(0, 1.95, -4.1); // Đúng tầm mắt người sút 11m!
      camera.lookAt(0, 1.4, -14);
    }
    // KỊCH BẢN C: PHẠT GÓC TẠT CÁNH ĐÁNH ĐẦU
    else if (scenarioType === 'corner_header') {
      const crosser = createHumanoid3D(THREE, attHex, '#ffffff');
      crosser.position.set(14.5, 0, -13.5); crosser.rotation.y = -Math.PI / 2;
      const headerer = createHumanoid3D(THREE, attHex, '#ffffff');
      headerer.position.set(-0.8, 0, -4.8); headerer.rotation.y = Math.PI;
      const marker = createHumanoid3D(THREE, defHex, '#111827');
      marker.position.set(-0.2, 0, -5.5); marker.rotation.y = Math.PI;
      scene.add(crosser, headerer, marker);
      ball.position.set(14.0, 0.28, -13.5);
      camera.position.set(7.5, 6.8, 4.5);
      actors.push({ crosser, headerer, marker });
    }
    // KỊCH BẢN D: THỦ MÔN CỨU THUA 1-ĐỐI-1 XUẤT THẦN
    else {
      const striker = createHumanoid3D(THREE, defHex, '#ffffff');
      striker.position.set(0.8, 0, 2.5); striker.rotation.y = Math.PI;
      scene.add(striker);
      ball.position.set(0.8, 0.28, 1.8);
      camera.position.set(-3.5, 4.5, 8.5);
      actors.push({ striker });
    }

    let t = 0;
    function loopScenario() {
      t += 0.0085;
      // Hiệu ứng nhấp nháy pháo sáng & khán giả nhún nhảy
      env.flares.forEach((f, idx) => { f.scale.setScalar(0.85 + Math.sin(t * 25 + idx) * 0.3); });
      env.crowdPts.position.y = Math.abs(Math.sin(t * 14)) * 0.14;

      if (scenarioType === 'freekick') {
        const { shooter, wall } = actors[0];
        if (t < 0.28) {
          const p = t / 0.28;
          shooter.position.z = 5.2 - p * 1.8;
          shooter.position.x = -2.2 + p * 0.5;
          shooter.userData.rightLeg.rotation.x = Math.sin(p * 12);
        } else {
          const p = Math.min(1, (t - 0.28) / 0.62);
          shooter.userData.rightLeg.rotation.x = 1.05;
          // 5 Cầu thủ hàng rào đồng loạt bật nhảy!
          const jump = Math.max(0, Math.sin(Math.min(1, p * 1.5) * Math.PI)) * 0.95;
          wall.forEach(w => { w.position.y = jump; });
          // Bóng uốn cong hình quả chuối vòng qua hàng rào cắm vào góc chữ A
          ball.position.z = 3.2 + (-14.8 - 3.2) * p;
          ball.position.x = -1.6 + (2.95 - -1.6) * p - Math.sin(p * Math.PI) * 2.15;
          ball.position.y = 0.28 + 2.05 * Math.sin(p * Math.PI * 0.86);
          keeper.position.x = p * 2.2;
          keeper.position.y = Math.sin(p * Math.PI) * 0.95;
          keeper.rotation.z = -p * 1.15;
          if (p >= 0.96) env.net.position.z = -15.05 - Math.sin(t * 35) * 0.16;
        }
        camera.lookAt(ball.position.x * 0.5, 1.6, -9);
      } else if (scenarioType === 'penalty_fpv') {
        if (t < 0.32) {
          const p = t / 0.32;
          camera.position.z = -4.1 - p * 1.9; // Bước chạy đà góc nhìn thứ nhất
          camera.position.y = 1.95 + Math.sin(p * 18) * 0.08;
          keeper.position.x = Math.sin(t * 22) * 0.45; // Thủ môn nhảy dọa trên vạch vôi
        } else {
          const p = Math.min(1, (t - 0.32) / 0.5);
          ball.position.z = -6.5 + (-14.9 - -6.5) * p;
          ball.position.x = -3.05 * p;
          ball.position.y = 0.28 + 1.95 * p + Math.sin(p * Math.PI) * 0.35;
          // Thủ môn đổ sai hướng sang phải!
          keeper.position.x = p * 2.5;
          keeper.rotation.z = -p * 1.3;
          if (p >= 0.95) env.net.position.z = -15.05 - Math.sin(t * 35) * 0.18;
        }
        camera.lookAt(ball.position.x * 0.45, 1.45, -14);
      } else if (scenarioType === 'corner_header') {
        const { headerer, marker } = actors[0];
        if (t < 0.52) {
          const p = t / 0.52;
          // Quả tạt cánh xoáy bổng từ cột cờ góc vào vòng 5m50
          ball.position.x = 14.0 + (-0.6 - 14.0) * p;
          ball.position.z = -13.5 + (-6.8 - -13.5) * p + Math.sin(p * Math.PI) * 2.2;
          ball.position.y = 0.28 + Math.sin(p * Math.PI) * 4.2 + p * 2.2;
          headerer.position.z = -4.8 - p * 1.9;
          marker.position.z = -5.5 - p * 1.3;
          if (p > 0.65) {
            headerer.position.y = Math.sin(((p - 0.65) / 0.35) * Math.PI * 0.5) * 1.35;
            marker.position.y = headerer.position.y * 0.68;
          }
        } else {
          const p = Math.min(1, (t - 0.52) / 0.42);
          headerer.position.y = Math.max(0, 1.35 * (1 - p * 1.2));
          // Cú lắc đầu đập đất hiểm hóc vào góc xa
          ball.position.x = -0.6 + (-2.7 - -0.6) * p;
          ball.position.z = -6.8 + (-14.8 - -6.8) * p;
          ball.position.y = Math.abs(Math.cos(p * Math.PI * 1.15)) * 2.4;
          keeper.position.x = -p * 1.8;
          if (p >= 0.95) env.net.position.z = -15.05 - Math.sin(t * 35) * 0.16;
        }
        camera.lookAt(0, 1.8, -9.5);
      } else {
        // Thủ môn lao ra cản phá cú sút 1-đối-1 đẩy bóng văng qua xà ngang
        const { striker } = actors[0];
        if (t < 0.42) {
          const p = t / 0.42;
          striker.position.z = 2.5 - p * 5.8;
          ball.position.z = 1.8 - p * 5.8;
          keeper.position.z = -13.6 + p * 4.2; // Thủ môn băng ra khép góc
        } else if (t < 0.68) {
          const p = (t - 0.42) / 0.26;
          striker.userData.rightLeg.rotation.x = 1.0;
          ball.position.z = -4.0 + (-9.4 - -4.0) * p;
          ball.position.x = 0.8 - p * 1.6;
          ball.position.y = 0.3 + p * 1.5;
          keeper.position.x = -p * 0.9;
          keeper.position.y = p * 0.8;
          keeper.userData.rightArm.rotation.z = 2.7;
        } else {
          // Thủ môn đấm bóng bay vọt qua xà ngang cứu thua!
          const p = (t - 0.68) / 0.42;
          ball.position.x = -0.8 - p * 4.5;
          ball.position.y = 1.8 + p * 4.2;
          ball.position.z = -9.4 - p * 6.5;
        }
        camera.lookAt(0, 1.5, -8);
      }

      renderer.render(scene, camera);
      if (t < 1.12) custom3DAnim = requestAnimationFrame(loopScenario);
    }
    loopScenario();
  };

  /* ==========================================================================
     MỤC 3: TUYỂN TRẠCH THÔNG MINH (BROADCAST REQUIREMENTS / PITCH OPPORTUNITIES)
     & ĐIỀU KHOẢN HỢP ĐỒNG PHỤ (BUY-BACK, LOAN-TO-BUY, GOAL BONUS)
     ========================================================================== */
  window.broadcastScoutRequirements = function () {
    ensureAdvancedState();
    if (S.budget < 1.5) return toast('Cần £1.5M chi phí phát thông báo mạng lưới tuyển trạch Châu Âu!');
    const subPos = document.getElementById('req-pos').value;
    const maxAge = +document.getElementById('req-age').value || 24;
    const maxPrice = +document.getElementById('req-price').value || 45;

    S.budget = +(S.budget - 1.5).toFixed(1);
    const clubPool = ['SL Benfica', 'Sporting CP', 'Ajax Amsterdam', 'FC Porto', 'AS Monaco', 'Atalanta', ' Villarreal', 'RB Salzburg'];
    const posGroup = subPos === 'GK' ? 'GK' : ['LB','CB','RB'].includes(subPos) ? 'DEF' : ['CDM','CM','CAM'].includes(subPos) ? 'MID' : 'FWD';

    const firstNames = ['Joao', 'Mateo', 'Lucas', 'Hugo', 'castello', 'Giorgio', 'Sverre', 'Kenan', 'Arda', 'Franco'];
    const lastNames = ['Neves', 'Scalvini', 'Beraldo', 'Hato', 'Diomande', 'Yildiz', 'Mastantuono', 'Nypan', 'rovella', 'Barco'];

    S.scoutAdsResults = Array.from({ length: 3 }, (_, idx) => {
      const age = Math.min(maxAge, 17 + Math.floor(Math.random() * (maxAge - 16)));
      const maxAffordableOvr = Math.min(87, Math.max(75, Math.round(73 + Math.sqrt(maxPrice) * 1.8)));
      const ovr = maxAffordableOvr - Math.floor(Math.random() * 3);
      const val = Math.min(maxPrice, calcValue(ovr, age));
      const fullName = `${firstNames[(idx * 3 + S.round) % firstNames.length]} ${lastNames[(idx * 2 + S.round) % lastNames.length]}`;
      const origin = clubPool[Math.floor(Math.random() * clubPool.length)];
      const p = parsePlayer(`${fullName}|${posGroup}|${ovr}|${age}|${origin}`);
      p.subPos = subPos;
      p.value = +val.toFixed(1);
      p.foot = subPos === 'LB' || subPos === 'RW' || Math.random() < 0.38 ? 'Chân trái' : 'Chân phải';
      return p;
    });

    // Đẩy thẳng vào thị trường để đàm phán kèm điều khoản phụ
    S.scoutAdsResults.forEach(p => S.market.unshift(p));
    saveGame(); renderView();
    toast(`📡 Đã nhận 3 hồ sơ chào hàng vị trí ${subPos} (≤${maxAge}t, ≤£${maxPrice}M)!`);
  };

  window.pitchPlayerWithBuyback = function (pid, withBuyback) {
    ensureAdvancedState();
    const mc = myClub();
    if (mc.players.length <= 14) return toast('Đội hình cần tối thiểu 14 cầu thủ!');
    const idx = mc.players.findIndex(x => x.id === pid);
    if (idx === -1) return;
    const p = mc.players[idx];
    const buyers = ['Brighton', 'Borussia Dortmund', 'Villarreal', 'AS Roma', 'FC Porto', 'Real Sociedad'];
    const buyer = buyers[Math.floor(Math.random() * buyers.length)];

    // Nếu cài điều khoản mua lại (Buy-back), phí bán hiện tại thu 80%, giá mua lại cố định = 125%
    const ratio = withBuyback ? 0.80 : 0.90;
    const fee = +(p.value * ratio).toFixed(1);
    S.budget = +(S.budget + fee).toFixed(1);
    mc.players.splice(idx, 1);
    S.lineupIds = S.lineupIds.filter(id => id !== pid);
    ensureValidLineup();

    if (withBuyback) {
      const bbPrice = +(fee * 1.3).toFixed(1);
      S.buybackList.unshift({ player: { ...p }, clausePrice: bbPrice, soldTo: buyer, seasonSold: S.season });
      toast(`🤝 Đã bán ${p.name} cho ${buyer} (+£${fee}M) kèm điều khoản Mua lại £${bbPrice}M!`);
    } else {
      toast(`📢 Chào bán thành công ${p.name} cho ${buyer} thu về +£${fee}M!`);
    }
    saveGame(); renderView();
  };

  window.triggerBuybackClause = function (bbIdx) {
    ensureAdvancedState();
    const item = S.buybackList[bbIdx];
    if (!item) return;
    if (S.budget < item.clausePrice) return toast(`Cần £${item.clausePrice}M để kích hoạt điều khoản mua lại!`);
    S.budget = +(S.budget - item.clausePrice).toFixed(1);
    // Sao trẻ đi du học về tăng thêm +2 OVR!
    const returned = { ...item.player, ovr: Math.min(item.player.pot || 92, item.player.ovr + 2), fitness: 100, morale: 92 };
    returned.value = calcValue(returned.ovr, returned.age);
    myClub().players.push(returned);
    S.buybackList.splice(bbIdx, 1);
    saveGame(); renderView();
    toast(`🔙 Kích hoạt Buy-back thành công! ${returned.name} trở lại đội với OVR ${returned.ovr}!`);
  };

  window.triggerLoanBuyOption = function (pid) {
    ensureAdvancedState();
    const dealIdx = S.loanOptionDeals.findIndex(d => d.playerId === pid);
    if (dealIdx === -1) return;
    const deal = S.loanOptionDeals[dealIdx];
    if (S.budget < deal.optionFee) return toast(`Cần £${deal.optionFee}M để kích hoạt điều khoản mua đứt!`);
    const p = myClub().players.find(x => x.id === pid);
    if (p) {
      S.budget = +(S.budget - deal.optionFee).toFixed(1);
      p.isLoan = false;
      p.contract = 4;
      p.morale = 95;
      toast(`✍️ Đã kích hoạt điều khoản mua đứt ${p.name} (£${deal.optionFee}M)!`);
    }
    S.loanOptionDeals.splice(dealIdx, 1);
    saveGame(); renderView();
  };

  // Mở rộng Modal Đàm phán Chuyển nhượng để thêm Mượn kèm Mua đứt & Phụ phí Bàn thắng/QBV
  const prevOpenNeg = window.openNegotiation;
  window.openNegotiation = function (pid) {
    ensureAdvancedState();
    prevOpenNeg(pid);
    const p = S.market.find(x => x.id === pid);
    const body = document.getElementById('generic-modal-body');
    if (!p || !body) return;

    const upfrontDiscount = +(p.value * 0.76).toFixed(1);
    const bonusAddOn = +(p.value * 0.22).toFixed(1);
    const loanFee = +(p.value * 0.12).toFixed(1);
    const buyOpt = +(p.value * 0.85).toFixed(1);

    const extraDiv = document.createElement('div');
    extraDiv.className = 'clause-box';
    extraDiv.innerHTML = `
      <div style="font-weight:900;color:#38bdf8;margin-bottom:8px;">📑 Cấu Trúc Điều Khoản Phụ Nâng Cao (Clauses & Add-ons)</div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;padding-bottom:8px;border-bottom:1px solid #1e293b;">
        <div>
          <b>🎯 Mua trả trước thấp + Phụ phí Thành tích (Vua phá lưới / 12 bàn):</b>
          <div style="font-size:11px;color:var(--muted);">Trả ngay <b>£${upfrontDiscount}M</b> (tiết kiệm ngân sách hiện tại) + thưởng <b>£${bonusAddOn}M</b> nếu ghi đủ 12 bàn.</div>
        </div>
        <button class="btn" onclick="signWithGoalClause('${p.id}', ${upfrontDiscount}, ${bonusAddOn})">✍️ Ký gói Phụ phí (£${upfrontDiscount}M)</button>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <div>
          <b>🔄 Mượn 1 mùa kèm Quyền Mua Đứt (Loan with Buy Option):</b>
          <div style="font-size:11px;color:var(--muted);">Phí mượn ngay <b>£${loanFee}M</b> • Chốt giá mua đứt cố định bất cứ lúc nào trong mùa với <b>£${buyOpt}M</b>.</div>
        </div>
        <button class="btn-gold" onclick="signLoanWithBuyOption('${p.id}', ${loanFee}, ${buyOpt})">📋 Mượn + Option Mua (£${loanFee}M)</button>
      </div>
    `;
    body.appendChild(extraDiv);
  };

  window.signWithGoalClause = function (pid, upfront, bonus) {
    ensureAdvancedState();
    const idx = S.market.findIndex(x => x.id === pid);
    if (idx === -1) return;
    if (S.budget < upfront) return toast(`Không đủ £${upfront}M tiền trả trước!`);
    const p = S.market.splice(idx, 1)[0];
    S.budget = +(S.budget - upfront).toFixed(1);
    const newP = { ...p, isLoan: false };
    myClub().players.push(newP);
    S.goalBonusClauses.push({ playerId: newP.id, playerName: newP.name, targetGoals: 12, bonusFee: bonus, paid: false });
    closeGenericModal(); saveGame(); renderView();
    toast(`🎉 Chiêu mộ ${newP.name} với £${upfront}M trả trước (+£${bonus}M nếu đạt 12 bàn)!`);
  };

  window.signLoanWithBuyOption = function (pid, loanFee, buyOpt) {
    ensureAdvancedState();
    const idx = S.market.findIndex(x => x.id === pid);
    if (idx === -1) return;
    if (S.budget < loanFee) return toast(`Không đủ £${loanFee}M phí mượn!`);
    const p = S.market.splice(idx, 1)[0];
    S.budget = +(S.budget - loanFee).toFixed(1);
    const loaned = { ...p, isLoan: true };
    myClub().players.push(loaned);
    S.loanOptionDeals.push({ playerId: loaned.id, playerName: loaned.name, optionFee: buyOpt });
    closeGenericModal(); saveGame(); renderView();
    toast(`📋 Đã mượn ${loaned.name} kèm điều khoản mua đứt £${buyOpt}M!`);
  };

  /* ==========================================================================
     KẾT NỐI SƠ ĐỒ KÉP & KỊCH BẢN 3D VÀO TRẬN ĐẤU 2D/3D TRỰC TIẾP
     ========================================================================== */
  const prevOpenMatch = window.openMatchModal;
  window.openMatchModal = function () {
    ensureAdvancedState();
    prevOpenMatch();
    if (!M || !M.dots || M.dots.length < 22) return;

    // Lưu tọa độ Sơ đồ Tấn công (In Possession) và Sơ đồ Phòng ngự (Out of Possession) lên 11 cầu thủ trên sân 2D
    const inSlots = (IN_POSS_SHAPES[S.dualTactics.inShape] || IN_POSS_SHAPES['3-2-4-1']).slots;
    const outSlots = (OUT_POSS_SHAPES[S.dualTactics.outShape] || OUT_POSS_SHAPES['4-4-2-low']).slots;
    const offset = M.isHome ? 0 : 11;

    for (let i = 0; i < 11; i++) {
      const d = M.dots[offset + i];
      if (!d) continue;
      const toCanvas = (sl) => {
        const cx = Math.min(540, Math.max(34, 38 + ((100 - sl.y) / 92) * 430));
        const cy = Math.min(368, Math.max(32, 30 + (sl.x / 100) * 340));
        return [M.isHome ? cx : (640 - cx), cy];
      };
      [d.inX, d.inY] = toCanvas(inSlots[i] || {x:50,y:50});
      [d.outX, d.outY] = toCanvas(outSlots[i] || {x:50,y:50});
    }

    if (S.dualTactics.enabled) {
      addMatchLog(`🔄 Sơ đồ kép kích hoạt: Khi có bóng <b>${S.dualTactics.inShape}</b> ↔ Khi mất bóng <b>${S.dualTactics.outShape.replace('-low','').replace('-bus','').replace('-mid','')}</b> (${PRESS_TRAPS[S.dualTactics.pressTrap].name}).`, true);
    }

    // Thêm cụm nút xem trực tiếp 4 kịch bản 3D mới ngay dưới sân đấu
    const ctrl = document.getElementById('m-live-controls');
    if (ctrl && !document.getElementById('sc3d-live-bar')) {
      const bar = document.createElement('div');
      bar.id = 'sc3d-live-bar';
      bar.className = 'sc3d-toolbar';
      bar.innerHTML = `
        <button class="btn-dark" style="font-size:11px;" onclick="playMultiScenario3D('freekick',{actor:'Đội trưởng',minute:M.min||30})">🎯 Xem Đá phạt 3D</button>
        <button class="btn-dark" style="font-size:11px;" onclick="playMultiScenario3D('penalty_fpv',{actor:'Chân sút Pen',minute:M.min||60})">🥅 Xem Penalty Góc nhìn 1</button>
        <button class="btn-dark" style="font-size:11px;" onclick="playMultiScenario3D('corner_header',{actor:'Trung vệ',minute:M.min||75})">🚩 Xem Đánh đầu Góc 3D</button>
        <button class="btn-dark" style="font-size:11px;" onclick="playMultiScenario3D('gk_save',{minute:M.min||82})">🧤 Xem Cứu thua 1v1 3D</button>
      `;
      ctrl.appendChild(bar);
    }
  };

  // Cập nhật chuyển đổi trạng thái đội hình 2D trực tiếp theo quyền kiểm soát bóng mỗi phút
  const prevStep = window.stepMatchMinute;
  window.stepMatchMinute = function (silentMode = false) {
    if (M && !M.finished && S?.dualTactics?.enabled && M.dots?.length === 22) {
      const carrier = M.dots[M.carrierIdx] || M.dots[0];
      const weHaveBall = (M.isHome && carrier.home) || (!M.isHome && !carrier.home);
      const off = M.isHome ? 0 : 11;
      for (let i = 0; i < 11; i++) {
        const d = M.dots[off + i];
        if (d && d.inX !== undefined) {
          d.baseX = weHaveBall ? d.inX : d.outX;
          d.baseY = weHaveBall ? d.inY : d.outY;
        }
      }

      // Hiệu ứng Bẫy Pressing & Bẫy Việt vị dâng cao
      const trap = PRESS_TRAPS[S.dualTactics.pressTrap] || PRESS_TRAPS.balanced;
      if (!silentMode && trap.counterBonus > 0 && Math.random() < trap.counterBonus) {
        addMatchLog(`🪤 ${M.min + 1}': Bẫy Pressing biên sập xuống thành công! Đội nhà đoạt bóng phản công nhanh!`, true);
        if (Math.random() < 0.34) {
          const pkP = myClub().players.find(x => x.id === S.pkId) || myClub().players[9];
          scoreGoal(true, false, false);
          if (S.highlight3DEnabled !== false && Math.random() < 0.65) {
            const pickType = Math.random() < 0.5 ? 'freekick' : 'penalty_fpv';
            setTimeout(() => playMultiScenario3D(pickType, {
              actor: pkP ? pkP.name : 'Ngôi sao',
              minute: M.min,
              attColor: myClub().c1,
              defColor: M.task.opp.c1
            }), 700);
          }
          return;
        }
      }

      // Pha cứu thua 1-đối-1 3D xuất thần của thủ môn hoặc bẫy việt vị thành công
      if (!silentMode && Math.random() < 0.008) {
        if (trap.offsideTrap > 0.2 && Math.random() < 0.5) {
          addMatchLog(`🚩 ${M.min + 1}': Hàng thủ dâng cao đồng bộ! Tiền đạo ${M.task.opp.name} sập bẫy việt vị!`);
        } else {
          addMatchLog(`🧤 ${M.min + 1}': CỨU THUA XUẤT THẦN! Thủ môn đội nhà chiến thắng pha đối mặt 1-đối-1!`, true);
          if (S.highlight3DEnabled !== false && Math.random() < 0.45) {
            playMultiScenario3D('gk_save', { minute: M.min + 1, attColor: myClub().c1, defColor: M.task.opp.c1 });
          }
        }
      }
    }
    prevStep(silentMode);
  };

  // Kiểm tra điều khoản phụ phí bàn thắng sau mỗi trận
  const prevFinish = window.finishMatch;
  window.finishMatch = function () {
    prevFinish();
    if (!ensureAdvancedState()) return;
    S.goalBonusClauses.forEach(cl => {
      if (cl.paid) return;
      const p = myClub().players.find(x => x.id === cl.playerId);
      if (p && p.goals >= cl.targetGoals) {
        cl.paid = true;
        S.budget = +(S.budget - cl.bonusFee).toFixed(1);
        toast(`💸 Kích hoạt phụ phí thành tích: Đã trả £${cl.bonusFee}M sau khi ${p.name} cán mốc ${cl.targetGoals} bàn!`);
      }
    });
    saveGame();
  };

  /* ==========================================================================
     HIỂN THỊ GIAO DIỆN SƠ ĐỒ KÉP (TAB ĐỘI HÌNH) & TUYỂN TRẠCH / CLAUSES (TAB CHUYỂN NHƯỢNG)
     ========================================================================== */
  const prevRenderView = window.renderView;
  window.renderView = function () {
    ensureAdvancedState();
    prevRenderView();

    const box = document.getElementById('view-container');
    if (!box || !S || !S.clubs) return;

    // 1. Chèn Thanh Điều Khiển Sơ Đồ Kép & Tactical Visualizer vào Tab Đội Hình
    if (currentTab === 'squad' && !document.getElementById('dual-tactics-panel')) {
      const dt = S.dualTactics;
      const panel = document.createElement('div');
      panel.id = 'dual-tactics-panel';
      panel.className = 'dual-tac-bar';
      panel.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <div>
            <span style="font-weight:900;color:#38bdf8;font-size:14px;">🔄 Sơ Đồ Chiến Thuật Kép: Khi Có Bóng & Khi Mất Bóng (Dual Formations)</span>
            <div style="font-size:11.5px;color:#94a3b8;">Bấm các nút Mô phỏng bên phải để xem 11 cầu thủ tự động chuyển đổi cự ly ngay trên Sân 2D bên dưới!</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="phase-pill ${dt.previewPhase==='base'?'active-base':''}" data-vis-phase="base" onclick="setTacticalVisualizerPhase('base')">📐 Đội hình Gốc (${S.formation})</button>
            <button class="phase-pill ${dt.previewPhase==='in'?'active-in':''}" data-vis-phase="in" onclick="setTacticalVisualizerPhase('in')">⚡ Khi Có Bóng (${dt.inShape})</button>
            <button class="phase-pill ${dt.previewPhase==='out'?'active-out':''}" data-vis-phase="out" onclick="setTacticalVisualizerPhase('out')">🛡️ Khi Mất Bóng</button>
          </div>
        </div>
        <div class="grid g3">
          <div>
            <label style="font-size:11px;color:#34d399;font-weight:700;">⚡ Sơ đồ Tấn công (In Possession):</label>
            <select style="width:100%;margin-top:4px;" onchange="S.dualTactics.inShape=this.value;setTacticalVisualizerPhase('in');renderView();">
              ${Object.entries(IN_POSS_SHAPES).map(([k,v]) => `<option value="${k}" ${dt.inShape===k?'selected':''}>${v.name}</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="font-size:11px;color:#38bdf8;font-weight:700;">🛡️ Sơ đồ Phòng ngự (Out of Possession):</label>
            <select style="width:100%;margin-top:4px;" onchange="S.dualTactics.outShape=this.value;setTacticalVisualizerPhase('out');renderView();">
              ${Object.entries(OUT_POSS_SHAPES).map(([k,v]) => `<option value="${k}" ${dt.outShape===k?'selected':''}>${v.name}</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="font-size:11px;color:#fbbf24;font-weight:700;">🪤 Bẫy Pressing & Đường Phòng ngự:</label>
            <select style="width:100%;margin-top:4px;" onchange="S.dualTactics.pressTrap=this.value;saveGame();toast('Đã cập nhật Bẫy Pressing!');">
              ${Object.values(PRESS_TRAPS).map(t => `<option value="${t.id}" ${dt.pressTrap===t.id?'selected':''}>${t.name}</option>`).join('')}
            </select>
          </div>
        </div>
      `;
      box.insertBefore(panel, box.children[1] || box.firstChild);
      if (dt.previewPhase !== 'base') setTimeout(applyPitchVisualizerCoordinates, 40);
    }

    // 2. Chèn Trung tâm Tuyển trạch Thông minh & Quản lý Điều khoản Buy-back/Loan Option vào Tab Chuyển Nhượng
    if (currentTab === 'transfer' && !document.getElementById('smart-scout-hub')) {
      const mc = myClub();
      const hub = document.createElement('div');
      hub.id = 'smart-scout-hub';
      hub.className = 'card';
      hub.style.marginTop = '12px';
      hub.style.borderColor = '#38bdf8';
      const allPos = ['CB','LB','RB','CDM','CM','CAM','LW','RW','ST','GK'];

      hub.innerHTML = `
        <div class="card-title">
          <span>📡 Trung Tâm Tuyển Trạch Thông Minh & Điều Khoản Hợp Đồng Sâu</span>
          <span style="font-size:11px;color:var(--muted);">Broadcast Requirements • Pitch Opportunities • Buy-back & Loan-to-Buy</span>
        </div>

        <div class="grid g2">
          <div style="background:#08101d;padding:12px;border-radius:12px;border:1px solid #1e3352;">
            <div style="font-weight:800;color:var(--em);font-size:13px;margin-bottom:8px;">🔎 Đăng Tin Tìm Cầu Thủ (Broadcast Requirements - £1.5M)</div>
            <div class="grid g3" style="margin-bottom:8px;">
              <div>
                <label style="font-size:10.5px;color:var(--muted);">Vị trí cần tìm</label>
                <select id="req-pos" style="width:100%;margin-top:3px;">${allPos.map(p => `<option value="${p}">${p}</option>`).join('')}</select>
              </div>
              <div>
                <label style="font-size:10.5px;color:var(--muted);">Tuổi tối đa</label>
                <input id="req-age" type="number" value="23" min="17" max="33" style="width:100%;margin-top:3px;">
              </div>
              <div>
                <label style="font-size:10.5px;color:var(--muted);">Ngân sách tối đa (£M)</label>
                <input id="req-price" type="number" value="38" min="8" max="150" style="width:100%;margin-top:3px;">
              </div>
            </div>
            <button class="btn" style="width:100%;" onclick="broadcastScoutRequirements()">📡 Phát yêu cầu tới các CLB Châu Âu (-£1.5M)</button>
          </div>

          <div style="background:#08101d;padding:12px;border-radius:12px;border:1px solid #1e3352;">
            <div style="font-weight:800;color:var(--gold);font-size:13px;margin-bottom:8px;">📢 Chào Bán Cầu Thủ & Cài Điều Khoản Mua Lại (Buy-back)</div>
            <div style="display:flex;gap:6px;margin-bottom:8px;">
              <select id="pitch-player-sel" style="flex:1;">
                ${mc.players.filter(p => !p.isLoan).map(p => `<option value="${p.id}">${p.name} (${p.subPos||p.pos} • ${p.age}t • £${p.value}M)</option>`).join('')}
              </select>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button class="btn-gold" style="flex:1;" onclick="pitchPlayerWithBuyback(document.getElementById('pitch-player-sel').value, false)">💰 Chào bán giá cao (90% giá trị)</button>
              <button class="btn-dark" style="flex:1;border-color:#38bdf8;" onclick="pitchPlayerWithBuyback(document.getElementById('pitch-player-sel').value, true)">🔙 Bán kèm Buy-back (Sao trẻ +2 OVR)</button>
            </div>
          </div>
        </div>

        ${(S.buybackList.length || S.loanOptionDeals.length) ? `
          <div class="grid g2" style="margin-top:10px;">
            <div style="background:#08101d;padding:10px;border-radius:10px;">
              <div style="font-size:12px;font-weight:800;color:#38bdf8;margin-bottom:6px;">🔙 Danh sách Quyền Mua Lại (Buy-back Clauses):</div>
              ${S.buybackList.length ? S.buybackList.map((b, i) => `
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;padding:4px 0;border-bottom:1px solid #16243b;">
                  <span><b>${b.player.name}</b> (${b.soldTo} • OVR dự kiến ${Math.min(94, b.player.ovr + 2)})</span>
                  <button class="btn" style="padding:3px 8px;font-size:10.5px;" onclick="triggerBuybackClause(${i})">Mua lại £${b.clausePrice}M</button>
                </div>`).join('') : '<span style="font-size:11px;color:var(--muted);">Chưa có điều khoản Buy-back nào.</span>'}
            </div>
            <div style="background:#08101d;padding:10px;border-radius:10px;">
              <div style="font-size:12px;font-weight:800;color:var(--gold);margin-bottom:6px;">✍️ Quyền Mua Đứt Cầu Thủ Đang Mượn (Loan Buy Options):</div>
              ${S.loanOptionDeals.length ? S.loanOptionDeals.map(d => `
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;padding:4px 0;border-bottom:1px solid #16243b;">
                  <span><b>${d.playerName}</b></span>
                  <button class="btn-gold" style="padding:3px 8px;font-size:10.5px;" onclick="triggerLoanBuyOption('${d.playerId}')">Mua đứt £${d.optionFee}M</button>
                </div>`).join('') : '<span style="font-size:11px;color:var(--muted);">Chưa có hợp đồng mượn kèm mua đứt nào.</span>'}
            </div>
          </div>
        ` : ''}
      `;
      box.appendChild(hub);
    }
  };

  setTimeout(() => {
    if (ensureAdvancedState()) renderView();
  }, 360);
})();