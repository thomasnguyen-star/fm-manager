/* ============================================================================
   MODULE FOOTBALL MANAGER 3D MATCH ENGINE (CHUẨN PHONG CÁCH FM24 / FM26)
   - Sân vận động 3D Full-Pitch (Đầy đủ 2 cầu môn, vạch giữa sân, 4 khán đài)
   - Đầy đủ 22 Cầu thủ 3D (11v11) phối hợp Build-up 4 chạm từ giữa sân -> Ghi bàn
   - Vòng tròn chọn cầu thủ dưới chân + Nhãn tên & Thanh thể lực nổi trên đầu (FM HUD)
   - Thanh Bình luận Nhấp nháy đặc trưng của FM (Flashing Commentary Banner)
   - Radar Sân 2D Thu nhỏ đồng bộ trực tiếp + 4 Góc Camera chuẩn FM (TV Sideline, Tactical, Director, Behind Goal)
   ============================================================================ */

(function () {
  if (window.__FM_MATCH_ENGINE_LOADED__) return;
  window.__FM_MATCH_ENGINE_LOADED__ = true;

  let fmState = {
    animId: null,
    camPreset: 'sideline', // 'sideline' | 'tactical' | 'director' | 'behind'
    hlMode: 'key',         // 'key' (Tình huống chính) | 'extended' (Mở rộng cả cơ hội nguy hiểm) | 'commentary' (Chỉ chữ)
    speed: 1.0,
    paused: false,
    lastPayload: null
  };

  /* --------------------------------------------------------------------------
     1. CSS GIAO DIỆN ĐẶC TRƯNG CỦA FOOTBALL MANAGER MATCH ENGINE
     -------------------------------------------------------------------------- */
  const st = document.createElement('style');
  st.textContent = `
    #fm3d-modal {
      position: fixed; inset: 0; z-index: 99997;
      background: rgba(4, 8, 15, 0.92); backdrop-filter: blur(8px);
      display: none; align-items: center; justify-content: center; padding: 10px;
      font-family: 'Be Vietnam Pro', system-ui, sans-serif;
    }
    .fm3d-window {
      width: 100%; max-width: 980px; background: #0a101d;
      border: 1.5px solid #2dd4bf55; border-radius: 14px; overflow: hidden;
      box-shadow: 0 28px 70px rgba(0,0,0,0.92); display: flex; flex-direction: column;
    }
    /* Thanh Tỷ số & Điều khiển Góc trên chuẩn FM */
    .fm-topbar {
      background: linear-gradient(90deg, #111827, #1e1b4b, #111827);
      border-bottom: 1px solid rgba(255,255,255,0.12);
      padding: 8px 14px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;
    }
    .fm-scorebug {
      display: flex; align-items: center; gap: 10px; background: #060a12;
      border: 1px solid #334155; border-radius: 8px; padding: 4px 12px;
    }
    .fm-team-pill { font-weight: 800; font-size: 13px; display: flex; align-items: center; gap: 6px; }
    .fm-color-bar { width: 5px; height: 16px; border-radius: 2px; display: inline-block; }
    .fm-clock-box {
      background: #10b981; color: #022c22; font-family: 'Chakra Petch', monospace;
      font-weight: 900; font-size: 13px; padding: 2px 8px; border-radius: 5px;
    }
    /* Khung Viewport 3D */
    #fm3d-viewport {
      position: relative; width: 100%; height: 470px; background: #071318; overflow: hidden;
    }
    /* Nhãn tên cầu thủ lơ lửng trên đầu trong không gian 3D (FM Floating Nameplate) */
    .fm-nameplate {
      position: absolute; transform: translate(-50%, -100%); pointer-events: none;
      background: rgba(8, 13, 24, 0.86); border: 1px solid rgba(255,255,255,0.22);
      border-radius: 4px; padding: 2px 6px; white-space: nowrap; z-index: 6;
      box-shadow: 0 3px 8px rgba(0,0,0,0.65); transition: opacity 0.12s;
    }
    .fm-nameplate.active-carrier {
      border-color: #fbbf24; background: rgba(20, 16, 6, 0.94);
      transform: translate(-50%, -112%) scale(1.06); z-index: 8;
    }
    .fm-np-name { font-size: 10px; font-weight: 800; color: #f8fafc; line-height: 1.1; }
    .fm-nameplate.active-carrier .fm-np-name { color: #fbbf24; }
    .fm-np-stam { width: 100%; height: 2.5px; background: #1e293b; margin-top: 2px; border-radius: 2px; overflow: hidden; }
    .fm-np-stam-fill { height: 100%; background: #10b981; }

    /* Mini Radar 2D góc dưới bên phải giống hệt FM */
    .fm-mini-radar {
      position: absolute; right: 12px; bottom: 48px; z-index: 9;
      background: rgba(6, 14, 24, 0.84); border: 1px solid rgba(255,255,255,0.22);
      border-radius: 8px; padding: 4px; box-shadow: 0 6px 20px rgba(0,0,0,0.7);
    }
    /* Widget thông số xG / Momentum góc trái */
    .fm-match-widget {
      position: absolute; left: 12px; top: 12px; z-index: 9;
      background: rgba(8, 14, 26, 0.8); border: 1px solid rgba(255,255,255,0.14);
      border-radius: 8px; padding: 7px 10px; font-size: 11px; color: #cbd5e1; min-width: 170px;
    }
    /* Thanh Bình Luận Nhấp Nháy Dưới Đáy Chuẩn Football Manager */
    .fm-comm-bar {
      height: 38px; display: flex; align-items: center; justify-content: center;
      font-weight: 900; font-size: 13.5px; letter-spacing: 0.4px;
      background: #111c30; color: #ffffff; border-top: 2px solid #fbbf24;
      position: relative; z-index: 10; text-transform: uppercase;
    }
    .fm-comm-bar.goal-flash {
      animation: fmBannerFlash 0.32s infinite alternate;
    }
    @keyframes fmBannerFlash {
      0% { background: var(--fm-flash-bg, #ef0107); color: #ffffff; }
      100% { background: #fbbf24; color: #090d16; }
    }
    .fm-cam-btn {
      background: #1e293b; color: #cbd5e1; border: 1px solid #334155;
      padding: 4px 9px; border-radius: 6px; font-size: 11px; font-weight: 700; cursor: pointer;
    }
    .fm-cam-btn.active { background: #10b981; color: #022c22; border-color: #34d399; }
  `;
  document.head.appendChild(st);

  /* --------------------------------------------------------------------------
     2. KHỞI TẠO CỬA SỔ GIAO DIỆN MATCH ENGINE CHUẨN FM
     -------------------------------------------------------------------------- */
  function ensureFMModalDOM() {
    if (document.getElementById('fm3d-modal')) return;
    const modal = document.createElement('div');
    modal.id = 'fm3d-modal';
    modal.innerHTML = `
      <div class="fm3d-window">
        <div class="fm-topbar">
          <div class="fm-scorebug">
            <span class="fm-team-pill"><span class="fm-color-bar" id="fm-hc"></span><span id="fm-hn">ARS</span></span>
            <span style="font-weight:900;font-size:15px;color:#fbbf24;padding:0 6px;" id="fm-sc">0 - 0</span>
            <span class="fm-team-pill"><span id="fm-an">MCI</span><span class="fm-color-bar" id="fm-ac"></span></span>
            <span class="fm-clock-box" id="fm-clk">45:00</span>
          </div>

          <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">
            <span style="font-size:11px;color:#94a3b8;margin-right:2px;">🎥 Camera FM:</span>
            <button class="fm-cam-btn active" data-fmcam="sideline" onclick="setFMCamera('sideline')">TV Sideline (Dọc biên)</button>
            <button class="fm-cam-btn" data-fmcam="tactical" onclick="setFMCamera('tactical')">Tactical (Trên cao)</button>
            <button class="fm-cam-btn" data-fmcam="director" onclick="setFMCamera('director')">Director</button>
            <button class="fm-cam-btn" data-fmcam="behind" onclick="setFMCamera('behind')">Sau cầu môn</button>
          </div>

          <div style="display:flex;gap:5px;align-items:center;">
            <button class="fm-cam-btn" onclick="replayFMHighlight(0.55)">🐢 Quay chậm</button>
            <button class="fm-cam-btn" onclick="replayFMHighlight(1.0)">🔄 Xem lại</button>
            <button class="btn-gold" style="padding:5px 12px;font-size:11.5px;" onclick="closeFMHighlight()">▶️ Tiếp tục</button>
          </div>
        </div>

        <div id="fm3d-viewport">
          <div class="fm-match-widget" id="fm-live-widget"></div>
          <div id="fm-nameplates-layer"></div>
          <div class="fm-mini-radar">
            <canvas id="fmRadarCanvas" width="156" height="98"></canvas>
          </div>
        </div>

        <div class="fm-comm-bar" id="fm-comm-text">ĐANG KHỞI TẠO TÌNH HUỐNG TRÊN SÂN...</div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  window.setFMCamera = function (preset) {
    fmState.camPreset = preset;
    document.querySelectorAll('[data-fmcam]').forEach(b => {
      b.classList.toggle('active', b.dataset.fmcam === preset);
    });
  };

  window.replayFMHighlight = function (spd = 1.0) {
    if (!fmState.lastPayload) return;
    fmState.speed = spd;
    runFMHighlightSequence(fmState.lastPayload);
  };

  window.closeFMHighlight = function () {
    cancelAnimationFrame(fmState.animId);
    const m = document.getElementById('fm3d-modal');
    if (m) m.style.display = 'none';
    if (typeof M !== 'undefined' && M && M._pausedForFM && !M.finished) {
      M._pausedForFM = false;
      setMatchSpeed(M.speed || 1);
    }
  };

  /* --------------------------------------------------------------------------
     3. DỰNG SÂN VẬN ĐỘNG FULL-PITCH NGANG (X: -48..+48, Z: -30..+30) CHUẨN FM
     -------------------------------------------------------------------------- */
  function createFMPitchTexture(THREE) {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 640;
    const ctx = c.getContext('2d');

    // 16 sọc cỏ ngang chuẩn sân vận động Anh Quốc
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#157f48' : '#116d3d';
      ctx.fillRect(i * 64, 0, 64, 640);
    }
    // Hạt cỏ mịn
    for (let i = 0; i < 12000; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)';
      ctx.fillRect(Math.random() * 1024, Math.random() * 640, 2, 2);
    }

    // Vẽ đầy đủ Vạch vôi sân 11 người (Biên dọc, Biên ngang, Giữa sân, 2 Vòng cấm 16m50, 2 Khu 5m50)
    ctx.strokeStyle = 'rgba(255,255,255,0.88)';
    ctx.lineWidth = 4;
    const padX = 48, padY = 42, pw = 1024 - padX * 2, ph = 640 - padY * 2;
    ctx.strokeRect(padX, padY, pw, ph);

    // Đường giữa sân & Vòng tròn trung tâm
    ctx.beginPath(); ctx.moveTo(512, padY); ctx.lineTo(512, 640 - padY); ctx.stroke();
    ctx.beginPath(); ctx.arc(512, 320, 74, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(512, 320, 5, 0, Math.PI * 2); ctx.fill();

    // Vòng cấm trái & phải
    ctx.strokeRect(padX, 320 - 155, 148, 310);
    ctx.strokeRect(1024 - padX - 148, 320 - 155, 148, 310);
    // Khu 5m50 trái & phải
    ctx.strokeRect(padX, 320 - 72, 54, 144);
    ctx.strokeRect(1024 - padX - 54, 320 - 72, 54, 144);
    // Chấm 11m & Cung phạt đền
    ctx.beginPath(); ctx.arc(padX + 102, 320, 58, -0.65, 0.65); ctx.stroke();
    ctx.beginPath(); ctx.arc(1024 - padX - 102, 320, 58, Math.PI - 0.65, Math.PI + 0.65); ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  function buildFullFMStadium(THREE, scene, homeColor, awayColor) {
    scene.background = new THREE.Color(0x09111e);
    scene.fog = new THREE.FogExp2(0x09111e, 0.0055);

    scene.add(new THREE.AmbientLight(0xffffff, 0.72));
    const sun = new THREE.DirectionalLight(0xfffbeb, 1.25);
    sun.position.set(18, 48, 32);
    sun.castShadow = true;
    sun.shadow.mapSize.width = 2048;
    sun.shadow.mapSize.height = 2048;
    const d = 55;
    sun.shadow.camera.left = -d; sun.shadow.camera.right = d;
    sun.shadow.camera.top = d; sun.shadow.camera.bottom = -d;
    scene.add(sun);

    // Mặt sân Full-Pitch (104 x 68 đơn vị mét quy đổi)
    const pitch = new THREE.Mesh(
      new THREE.PlaneGeometry(104, 68),
      new THREE.MeshStandardMaterial({ map: createFMPitchTexture(THREE), roughness: 0.85 })
    );
    pitch.rotation.x = -Math.PI / 2;
    pitch.receiveShadow = true;
    scene.add(pitch);

    // Đường biên cỏ bao quanh sân (Perimeter turf)
    const outerTurf = new THREE.Mesh(
      new THREE.PlaneGeometry(122, 86),
      new THREE.MeshLambertMaterial({ color: 0x0b4629 })
    );
    outerTurf.rotation.x = -Math.PI / 2;
    outerTurf.position.y = -0.04;
    scene.add(outerTurf);

    // 2 Cầu môn ở 2 đầu sân (X = -47.2 và X = +47.2)
    const goals = {};
    [-1, 1].forEach(dir => {
      const gx = dir * 47.2;
      const gGroup = new THREE.Group();
      const pMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
      const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.6, 12), pMat);
      p1.position.set(gx, 1.3, -3.7);
      const p2 = p1.clone(); p2.position.z = 3.7;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 7.5, 12), pMat);
      bar.rotation.x = Math.PI / 2; bar.position.set(gx, 2.6, 0);
      const net = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 2.55, 7.35, 6, 8, 16),
        new THREE.MeshBasicMaterial({ color: 0xe2e8f0, wireframe: true, transparent: true, opacity: 0.38 })
      );
      net.position.set(gx + dir * 1.05, 1.28, 0);
      gGroup.add(p1, p2, bar, net);
      scene.add(gGroup);
      goals[dir] = net;
    });

    // Biển quảng cáo LED chạy dọc 3 cạnh sân (Bắc, Đông, Tây)
    const ledMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
    const ledNorth = new THREE.Mesh(new THREE.BoxGeometry(102, 1.0, 0.3), ledMat);
    ledNorth.position.set(0, 0.5, -33.2);
    const ledWest = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.0, 65), new THREE.MeshBasicMaterial({ color: homeColor || 0xef0107 }));
    ledWest.position.set(-51.2, 0.5, 0);
    const ledEast = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.0, 65), new THREE.MeshBasicMaterial({ color: awayColor || 0x3b82f6 }));
    ledEast.position.set(51.2, 0.5, 0);
    scene.add(ledNorth, ledWest, ledEast);

    // Khán đài 3 mặt (Phía đối diện Camera TV & 2 Đầu cầu môn) chuẩn góc nhìn truyền hình FM
    const standMat = new THREE.MeshLambertMaterial({ color: 0x111c2e });
    for (let t = 0; t < 5; t++) {
      const northTier = new THREE.Mesh(new THREE.BoxGeometry(112, 1.6, 2.8), standMat);
      northTier.position.set(0, 1.0 + t * 1.6, -36.5 - t * 2.6);
      const westTier = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.6, 74), standMat);
      westTier.position.set(-55 - t * 2.6, 1.0 + t * 1.6, 0);
      const eastTier = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.6, 74), standMat);
      eastTier.position.set(55 + t * 2.6, 1.0 + t * 1.6, 0);
      scene.add(northTier, westTier, eastTier);
    }

    // Khán giả ngồi kín 3 khán đài
    const cGeo = new THREE.BufferGeometry();
    const pos = [], col = [];
    const cPal = [new THREE.Color(homeColor || 0xef4444), new THREE.Color(0xffffff), new THREE.Color(0xfbbf24), new THREE.Color(awayColor || 0x38bdf8)];
    for (let i = 0; i < 1600; i++) {
      const tier = Math.floor(Math.random() * 5);
      const sidePick = Math.random();
      let x, z;
      if (sidePick < 0.52) { x = (Math.random() - 0.5) * 108; z = -35.8 - tier * 2.6; }
      else if (sidePick < 0.76) { x = -54.2 - tier * 2.6; z = (Math.random() - 0.5) * 70; }
      else { x = 54.2 + tier * 2.6; z = (Math.random() - 0.5) * 70; }
      pos.push(x, 2.0 + tier * 1.6 + Math.random() * 0.4, z);
      const cc = cPal[i % cPal.length];
      col.push(cc.r, cc.g, cc.b);
    }
    cGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    cGeo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const crowd = new THREE.Points(cGeo, new THREE.PointsMaterial({ size: 0.55, vertexColors: true }));
    scene.add(crowd);

    // Khu kỹ thuật & Băng ghế huấn luyện đường biên gần (Dugouts)
    [-12, 12].forEach(dx => {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(7, 2.1, 1.6), new THREE.MeshLambertMaterial({ color: 0x1e293b }));
      bench.position.set(dx, 1.05, 34.5);
      scene.add(bench);
    });

    return { goals, crowd };
  }

  /* --------------------------------------------------------------------------
     4. MÔ HÌNH CẦU THỦ 3D TỶ LỆ SÂN LỚN + VÒNG TRÒN ĐẾ CHÂN FM (RING INDICATOR)
     -------------------------------------------------------------------------- */
  function createFMPlayerMesh(THREE, kitColor, shortsColor, isGK = false) {
    const g = new THREE.Group();
    const jMat = new THREE.MeshStandardMaterial({ color: isGK ? 0xf59e0b : kitColor, roughness: 0.55 });
    const sMat = new THREE.MeshStandardMaterial({ color: shortsColor, roughness: 0.65 });
    const skMat = new THREE.MeshStandardMaterial({ color: 0xe8b48a, roughness: 0.55 });
    const bMat = new THREE.MeshStandardMaterial({ color: 0x111827 });

    // Vòng tròn dưới chân chuẩn Football Manager (Sáng vàng khi cầm bóng, mờ trắng khi không bóng)
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.68, 0.88, 24),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.25 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.04;
    g.add(ring);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.32, 0.92, 12), jMat);
    torso.scale.set(1.1, 1, 0.7); torso.position.y = 1.52; torso.castShadow = true;
    const shorts = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.35, 10), sMat);
    shorts.position.y = 0.92;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 14), skMat);
    head.position.y = 2.28; head.castShadow = true;
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), bMat);
    hair.position.y = 2.31;
    g.add(torso, shorts, head, hair);

    const mkLimb = (w, h, col, yOff) => {
      const p = new THREE.Group();
      const m = new THREE.Mesh(new THREE.CylinderGeometry(w, w * 0.85, h, 8), col);
      m.position.y = yOff; m.castShadow = true; p.add(m); return p;
    };
    const lArm = mkLimb(0.11, 0.68, skMat, -0.32); lArm.position.set(-0.46, 1.9, 0);
    const rArm = mkLimb(0.11, 0.68, skMat, -0.32); rArm.position.set(0.46, 1.9, 0);
    const lLeg = mkLimb(0.13, 0.78, jMat, -0.38); lLeg.position.set(-0.19, 0.82, 0);
    const rLeg = mkLimb(0.13, 0.78, jMat, -0.38); rLeg.position.set(0.19, 0.82, 0);
    g.add(lArm, rArm, lLeg, rLeg);

    g.userData = { ring, lArm, rArm, lLeg, rLeg };
    return g;
  }

  function animateFMPlayer(mesh, moving, phase, kickPose = false) {
    const u = mesh.userData;
    if (kickPose) {
      u.rLeg.rotation.x = -1.15;
      u.lArm.rotation.z = -0.55; u.rArm.rotation.z = 0.55;
      return;
    }
    const amp = moving ? 0.82 : 0.12;
    u.lLeg.rotation.x = Math.sin(phase) * amp;
    u.rLeg.rotation.x = -Math.sin(phase) * amp;
    u.lArm.rotation.x = -Math.sin(phase) * amp * 0.7;
    u.rArm.rotation.x = Math.sin(phase) * amp * 0.7;
  }

  /* --------------------------------------------------------------------------
     5. VẼ RADAR 2D MINI-PITCH ĐỒNG BỘ TRỰC TIẾP VỚI 22 CẦU THỦ 3D
     -------------------------------------------------------------------------- */
  function drawFMMiniRadar(players22, ballPos, homeHex, awayHex) {
    const cvs = document.getElementById('fmRadarCanvas');
    if (!cvs) return;
    const ctx = cvs.getContext('2d');
    const W = cvs.width, H = cvs.height;

    ctx.fillStyle = '#0c5935';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1;
    ctx.strokeRect(4, 4, W - 8, H - 8);
    ctx.beginPath(); ctx.moveTo(W / 2, 4); ctx.lineTo(W / 2, H - 4); ctx.stroke();
    ctx.beginPath(); ctx.arc(W / 2, H / 2, 12, 0, Math.PI * 2); ctx.stroke();

    const toRadar = (x3d, z3d) => [
      ((x3d + 50) / 100) * (W - 8) + 4,
      ((z3d + 33) / 66) * (H - 8) + 4
    ];

    players22.forEach(p => {
      const [rx, ry] = toRadar(p.mesh.position.x, p.mesh.position.z);
      ctx.beginPath(); ctx.arc(rx, ry, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = p.isHome ? homeHex : awayHex;
      ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.8; ctx.stroke();
    });

    const [bx, by] = toRadar(ballPos.x, ballPos.z);
    ctx.beginPath(); ctx.arc(bx, by, 2.8, 0, Math.PI * 2);
    ctx.fillStyle = '#fbbf24'; ctx.fill();
  }

  /* --------------------------------------------------------------------------
     6. DÀN DỰNG PHA PHỐI HỢP BUILD-UP 22 CẦU THỦ CHUẨN FOOTBALL MANAGER
     (Trung vệ phát bóng -> Tiền vệ kiến thiết -> Đẩy ra cánh / Chọc khe -> Ghi bàn / Cứu thua)
     -------------------------------------------------------------------------- */
  function getSquadNamesForFM(teamObj, isUserClub) {
    if (isUserClub && typeof S !== 'undefined' && S.lineupIds) {
      const mc = myClub();
      return S.lineupIds.map(id => {
        const p = mc.players.find(x => x.id === id);
        return p ? { name: p.name.split(' ').pop(), full: p.name, fit: p.fitness || 88 } : { name: 'Player', full: 'Player', fit: 85 };
      });
    }
    if (teamObj && Array.isArray(teamObj.players) && teamObj.players.length >= 11) {
      return teamObj.players.slice(0, 11).map(p => ({ name: p.name.split(' ').pop(), full: p.name, fit: p.fitness || 86 }));
    }
    const defNames = ['Keeper','RightBack','CentreBack','Stopper','LeftBack','Anchor','Playmaker','Mezzala','Winger','InsideFwd','Striker'];
    return defNames.map(n => ({ name: n, full: n, fit: 85 }));
  }

  function runFMHighlightSequence(payload) {
    if (!window.THREE) return;
    ensureFMModalDOM();
    fmState.lastPayload = payload;

    // Tạm dừng đồng hồ trận 2D bên dưới trong lúc phát FM Highlight
    if (typeof M !== 'undefined' && M && M.timer && !M.finished) {
      clearInterval(M.timer);
      M._pausedForFM = true;
    }

    cancelAnimationFrame(fmState.animId);
    const modal = document.getElementById('fm3d-modal');
    const viewport = document.getElementById('fm3d-viewport');
    const npLayer = document.getElementById('fm-nameplates-layer');
    const commBar = document.getElementById('fm-comm-text');
    modal.style.display = 'flex';

    // Cập nhật thanh Tỷ số chuẩn FM
    document.getElementById('fm-hn').textContent = payload.homeName;
    document.getElementById('fm-an').textContent = payload.awayName;
    document.getElementById('fm-hc').style.background = payload.homeColor;
    document.getElementById('fm-ac').style.background = payload.awayColor;
    document.getElementById('fm-sc').textContent = payload.scoreBefore || payload.scoreAfter;
    document.getElementById('fm-clk').textContent = `${String(payload.minute || 45).padStart(2, '0')}:14`;
    document.getElementById('fm-live-widget').innerHTML = `
      <div style="font-weight:800;color:#fbbf24;margin-bottom:3px;">📊 FM MATCH DATA</div>
      <div>Chế độ: <b>Key Highlight (11v11)</b></div>
      <div>Đội cầm bóng: <b style="color:#34d399">${payload.attTeamName}</b></div>
      <div>xG Trận đấu: <b>${payload.xgText || '1.42 - 0.88'}</b></div>
    `;

    commBar.classList.remove('goal-flash');
    commBar.style.setProperty('--fm-flash-bg', payload.attColor);

    // Xóa canvas cũ
    viewport.querySelectorAll(':scope > canvas').forEach(c => c.remove());
    npLayer.innerHTML = '';

    const W = viewport.clientWidth || 940, H = viewport.clientHeight || 470;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, W / H, 0.5, 300);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    viewport.prepend(renderer.domElement);

    const stad = buildFullFMStadium(THREE, scene, payload.homeColor, payload.awayColor);

    // Đội hình 4-3-3 chuẩn của 2 đội trên mặt sân ngang (-47..+47)
    // Đội Nhà tấn công sang PHẢI (+1), Đội Khách tấn công sang TRÁI (-1)
    const attRight = payload.attackingHome;
    const dir = attRight ? 1 : -1;

    const baseFormation433 = [
      [-44.5, 0],                              // 0: GK
      [-28, 20], [-30, 7], [-30, -7], [-28, -20], // 1..4: RB, RCB, LCB, LB
      [-12, 0], [-4, 12], [-4, -12],           // 5..7: CDM, RCM, LCM
      [14, 22], [18, 0], [14, -22]             // 8..10: RW, ST, LW
    ];

    const homeRoster = getSquadNamesForFM(payload.homeObj, payload.userIsHome);
    const awayRoster = getSquadNamesForFM(payload.awayObj, !payload.userIsHome);
    // Đảm bảo tiền đạo số 9 của đội tấn công mang đúng tên cầu thủ vừa ghi bàn!
    const attRoster = attRight ? homeRoster : awayRoster;
    if (payload.scorerName) {
      attRoster[9] = { name: payload.scorerName.split(' ').pop(), full: payload.scorerName, fit: 86 };
    }

    const players22 = [];
    // Khởi tạo 11 cầu thủ Đội Nhà + 11 cầu thủ Đội Khách + Nhãn tên DOM kiểu FM
    for (let side = 0; side < 2; side++) {
      const isHome = side === 0;
      const sSign = isHome ? 1 : -1;
      const kit = isHome ? payload.homeColor : payload.awayColor;
      const shorts = isHome ? '#ffffff' : '#0f172a';
      const roster = isHome ? homeRoster : awayRoster;

      baseFormation433.forEach(([bx, bz], idx) => {
        const mesh = createFMPlayerMesh(THREE, kit, shorts, idx === 0);
        const startX = bx * sSign * (isHome === attRight ? 0.85 : 0.92);
        const startZ = bz * sSign;
        mesh.position.set(startX, 0, startZ);
        mesh.rotation.y = isHome ? Math.PI / 2 : -Math.PI / 2;
        scene.add(mesh);

        // Nhãn tên + Thanh thể lực nổi trên đầu (Chỉ hiện cho các cầu thủ gần bóng để gọn đúng kiểu FM)
        const tag = document.createElement('div');
        tag.className = 'fm-nameplate';
        const pInfo = roster[idx] || { name: '#' + (idx + 1), fit: 84 };
        tag.innerHTML = `<div class="fm-np-name">${pInfo.name}</div><div class="fm-np-stam"><div class="fm-np-stam-fill" style="width:${pInfo.fit}%"></div></div>`;
        npLayer.appendChild(tag);

        players22.push({
          isHome, idx, mesh, tag, name: pInfo.name, full: pInfo.full,
          homeX: startX, homeZ: startZ, vx: 0, vz: 0
        });
      });
    }

    const attTeam = players22.filter(p => p.isHome === attRight);
    const defTeam = players22.filter(p => p.isHome !== attRight);

    // Chọn chuỗi nhân vật phối hợp 4 nhịp chuẩn FM:
    // Nhịp 1: Trung vệ BPD (idx 2) chuyền lên Nhạc trưởng RCM (idx 6)
    // Nhịp 2: RCM đẩy ra biên cho Winger / Inside Forward (idx 8 hoặc 10)
    // Nhịp 3: Winger dốc bóng xuống sát nách vòng cấm rồi căng ngang / chọc khe xé toang hàng thủ
    // Nhịp 4: Tiền đạo cắm ST (idx 9) băng cắt dứt điểm một chạm tung lưới (hoặc bị GK cản phá nếu là Extended Miss)
    const flankIdx = Math.random() < 0.5 ? 8 : 10;
    const flankSign = flankIdx === 8 ? (attRight ? 1 : -1) : (attRight ? -1 : 1);
    const cb = attTeam[2], cm = attTeam[6], wg = attTeam[flankIdx], stP = attTeam[9];
    const oppGK = defTeam[0];

    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 18, 18),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
    );
    ball.castShadow = true;
    ball.position.set(cb.mesh.position.x, 0.32, cb.mesh.position.z);
    scene.add(ball);

    let progress = 0; // 0.00 -> 1.35
    let goalTriggered = false;
    const isGoal = payload.isGoal !== false;
    const targetGoalZ = (Math.random() < 0.5 ? 1 : -1) * 2.55;

    function lookToward(mesh, tx, tz) {
      mesh.rotation.y = Math.atan2(tx - mesh.position.x, tz - mesh.position.z);
    }

    function tickFM() {
      const dt = 0.0042 * fmState.speed;
      progress += dt;
      const runPhase = progress * 46;
      let activeCarrier = null;

      // KỊCH BẢN DIỄN BIẾN ĐỘI HÌNH 22 NGƯỜI THEO THỜI GIAN THỰC
      // Đẩy toàn bộ khối đội hình 2 bên dâng cao dần về phía vòng cấm đối phương
      const teamShiftX = Math.min(26, progress * 30) * dir;
      players22.forEach((p, i) => {
        if (p.idx === 0) return; // Giữ thủ môn ở cầu môn
        if (p === wg || p === stP || p === cm) return; // Các cầu thủ tham gia chính có quỹ đạo riêng bên dưới
        const tx = Math.max(-44, Math.min(44, p.homeX + teamShiftX * (p.isHome === attRight ? 1.05 : 0.78)));
        const tz = p.homeZ * 0.86 + Math.sin(progress * 4 + i) * 1.2;
        p.mesh.position.x += (tx - p.mesh.position.x) * 0.04;
        p.mesh.position.z += (tz - p.mesh.position.z) * 0.04;
        lookToward(p.mesh, ball.position.x, ball.position.z);
        animateFMPlayer(p.mesh, progress < 0.98, runPhase + i);
      });

      if (progress < 0.24) {
        // PHA 1: Trung vệ phát triển bóng từ tuyến dưới lên tiền vệ kiến thiết
        const p = progress / 0.24;
        activeCarrier = p < 0.35 ? cb : cm;
        cm.mesh.position.x = cm.homeX + p * 8 * dir;
        wg.mesh.position.x = wg.homeX + p * 12 * dir;
        stP.mesh.position.x = stP.homeX + p * 10 * dir;
        [cm, wg, stP].forEach((pl, k) => { lookToward(pl.mesh, dir * 47, 0); animateFMPlayer(pl.mesh, true, runPhase + k); });

        ball.position.x = cb.mesh.position.x + (cm.mesh.position.x - cb.mesh.position.x) * p;
        ball.position.z = cb.mesh.position.z + (cm.mesh.position.z - cb.mesh.position.z) * p;
        ball.position.y = 0.32;
        commBar.textContent = `${cb.full} triển khai bóng từ tuyến dưới cho ${cm.full}...`;
      } else if (progress < 0.54) {
        // PHA 2: Nhạc trưởng xoay người mở bóng ra hành lang cánh cho Winger bứt tốc
        const p = (progress - 0.24) / 0.30;
        activeCarrier = p < 0.45 ? cm : wg;
        const wgTargetX = 33 * dir, wgTargetZ = flankSign * 17.5;
        wg.mesh.position.x += (wgTargetX - wg.mesh.position.x) * 0.075;
        wg.mesh.position.z += (wgTargetZ - wg.mesh.position.z) * 0.075;
        stP.mesh.position.x += ((31 * dir) - stP.mesh.position.x) * 0.055;
        stP.mesh.position.z += ((-flankSign * 3.2) - stP.mesh.position.z) * 0.05;

        [cm, wg, stP].forEach((pl, k) => { lookToward(pl.mesh, dir * 47, 0); animateFMPlayer(pl.mesh, true, runPhase + k * 1.4); });

        if (p < 0.55) {
          const bp = p / 0.55;
          ball.position.x = cm.mesh.position.x + (wg.mesh.position.x - cm.mesh.position.x) * bp;
          ball.position.z = cm.mesh.position.z + (wg.mesh.position.z - cm.mesh.position.z) * bp;
          ball.position.y = 0.32 + Math.sin(bp * Math.PI) * 1.35; // Đường chuyền bổng mở biên
        } else {
          // Winger dẫn bóng tốc độ cao sát biên vòng cấm
          ball.position.x = wg.mesh.position.x + dir * 0.9;
          ball.position.z = wg.mesh.position.z - flankSign * 0.4;
          ball.position.y = 0.32;
        }
        commBar.textContent = `${cm.full} mở bóng sắc lẹm ra biên! ${wg.full} tăng tốc vượt qua hậu vệ biên!`;
      } else if (progress < 0.78) {
        // PHA 3: Winger căng ngang / chọc khe cắt mặt vòng cấm địa cho Tiền đạo băng vào!
        const p = (progress - 0.54) / 0.24;
        activeCarrier = p < 0.3 ? wg : stP;
        const shotSpotX = 37.5 * dir, shotSpotZ = targetGoalZ * 0.45;
        stP.mesh.position.x += (shotSpotX - stP.mesh.position.x) * 0.12;
        stP.mesh.position.z += (shotSpotZ - stP.mesh.position.z) * 0.12;
        lookToward(stP.mesh, dir * 47.2, targetGoalZ);
        animateFMPlayer(stP.mesh, true, runPhase + 0.8);
        animateFMPlayer(wg.mesh, true, runPhase);

        ball.position.x = wg.mesh.position.x + (stP.mesh.position.x + dir * 0.6 - wg.mesh.position.x) * p;
        ball.position.z = wg.mesh.position.z + (stP.mesh.position.z - wg.mesh.position.z) * p;
        ball.position.y = 0.32 + Math.sin(p * Math.PI) * 0.45;
        commBar.textContent = `Đường căng ngang dọn cỗ vào vòng cấm cho ${stP.full}!!`;
      } else if (progress < 1.02) {
        // PHA 4: Cú dứt điểm quyết định & Phản xạ của Thủ môn!
        const p = (progress - 0.78) / 0.24;
        activeCarrier = stP;
        animateFMPlayer(stP.mesh, false, runPhase, p < 0.45);

        const sx = stP.mesh.position.x + dir * 0.6, sz = stP.mesh.position.z;
        const endX = isGoal ? dir * 48.3 : dir * 45.8;
        const endZ = isGoal ? targetGoalZ : targetGoalZ * 1.55;
        const endY = isGoal ? 1.65 : 2.95;

        ball.position.x = sx + (endX - sx) * p;
        ball.position.z = sz + (endZ - sz) * p;
        ball.position.y = 0.32 + (endY - 0.32) * p + Math.sin(p * Math.PI) * 0.65;

        // Thủ môn đối phương đổ người cản phá
        oppGK.mesh.position.z = targetGoalZ * Math.min(1, p * 1.15) * 0.78;
        oppGK.mesh.position.y = Math.sin(Math.min(1, p * 1.2) * Math.PI) * 0.85;
        oppGK.mesh.rotation.x = (targetGoalZ > 0 ? 1 : -1) * Math.min(1, p * 1.2) * 0.95;

        if (!isGoal && p > 0.85) {
          commBar.textContent = `KHÔNG VÀOOO! Cú dứt điểm của ${stP.full} vọt xà ngang trong gang tấc!`;
        }
      } else {
        // PHA 5: Ăn mừng bàn thắng chạy về góc cột cờ phạt góc chuẩn FM!
        if (isGoal) {
          if (!goalTriggered) {
            goalTriggered = true;
            document.getElementById('fm-sc').textContent = payload.scoreAfter || payload.scoreBefore;
            commBar.classList.add('goal-flash');
            commBar.textContent = `⚽ VÀOOOOOO!! ${stP.full.toUpperCase()} GHI BÀN CHO ${payload.attTeamName.toUpperCase()}!!`;
          }
          stad.goals[dir].position.x = dir * (48.25 + Math.sin(progress * 45) * 0.22);
          stad.crowd.position.y = Math.abs(Math.sin(progress * 26)) * 0.28;
          ball.position.y = Math.max(0.32, ball.position.y * 0.92);

          // Tiền đạo chạy về cột cờ góc trượt cỏ, đồng đội chạy theo chia vui
          const cornerX = dir * 45, cornerZ = 28;
          stP.mesh.position.x += (cornerX - stP.mesh.position.x) * 0.045;
          stP.mesh.position.z += (cornerZ - stP.mesh.position.z) * 0.045;
          lookToward(stP.mesh, cornerX, cornerZ);
          animateFMPlayer(stP.mesh, true, runPhase);
          stP.mesh.userData.lArm.rotation.x = -2.6;
          stP.mesh.userData.rArm.rotation.x = -2.6;

          wg.mesh.position.x += (stP.mesh.position.x - wg.mesh.position.x) * 0.04;
          wg.mesh.position.z += (stP.mesh.position.z - wg.mesh.position.z) * 0.04;
          animateFMPlayer(wg.mesh, true, runPhase + 1);
          activeCarrier = stP;
        }
      }

      // Cập nhật Vòng tròn Đế chân & Tọa độ Nhãn Tên 2D trên màn hình (Project 3D -> 2D)
      players22.forEach(p => {
        const isAct = p === activeCarrier;
        p.mesh.userData.ring.material.color.setHex(isAct ? 0xfbbf24 : 0xffffff);
        p.mesh.userData.ring.material.opacity = isAct ? 0.95 : 0.22;
        p.mesh.userData.ring.scale.setScalar(isAct ? 1.25 : 1.0);

        // Chỉ hiện bảng tên cho cầu thủ đang có bóng & các cầu thủ đứng gần bóng (< 22m) đúng chuẩn FM
        const distToBall = Math.hypot(p.mesh.position.x - ball.position.x, p.mesh.position.z - ball.position.z);
        if (isAct || distToBall < 18) {
          const v = new THREE.Vector3(p.mesh.position.x, 3.15, p.mesh.position.z);
          v.project(camera);
          if (v.z < 1) {
            const sx = (v.x * 0.5 + 0.5) * W;
            const sy = (-v.y * 0.5 + 0.5) * H;
            p.tag.style.left = sx + 'px';
            p.tag.style.top = sy + 'px';
            p.tag.style.opacity = isAct ? '1' : '0.82';
            p.tag.classList.toggle('active-carrier', isAct);
          } else {
            p.tag.style.opacity = '0';
          }
        } else {
          p.tag.style.opacity = '0';
        }
      });

      // ĐIỀU KHIỂN 4 GÓC CAMERA CHUẨN FOOTBALL MANAGER
      const bx = ball.position.x, bz = ball.position.z;
      if (fmState.camPreset === 'sideline') {
        // Góc mặc định kinh điển của FM: Trên khán đài chính nhìn xuống, lia ngang theo bóng
        camera.position.lerp(new THREE.Vector3(bx * 0.62, 23.5, 44.5 + bz * 0.22), 0.08);
        camera.lookAt(bx * 0.72, 0.8, bz * 0.35 - 2);
      } else if (fmState.camPreset === 'tactical') {
        // Góc chiến thuật từ trên cao nhìn rõ cự ly 22 người
        camera.position.lerp(new THREE.Vector3(bx * 0.45, 46, 30), 0.08);
        camera.lookAt(bx * 0.5, 0, 0);
      } else if (fmState.camPreset === 'director') {
        // Góc đạo diễn điện ảnh xoay chéo theo đường tấn công
        camera.position.lerp(new THREE.Vector3(bx - dir * 18, 12.5, bz + 22), 0.08);
        camera.lookAt(bx + dir * 6, 1.2, bz * 0.5);
      } else {
        // Góc sau cầu môn đang bị tấn công
        camera.position.lerp(new THREE.Vector3(dir * 59, 11.5, bz * 0.35), 0.08);
        camera.lookAt(dir * 30, 1.2, bz * 0.4);
      }

      drawFMMiniRadar(players22, ball.position, payload.homeColor, payload.awayColor);
      renderer.render(scene, camera);

      if (progress < 1.36) {
        fmState.animId = requestAnimationFrame(tickFM);
      }
    }

    tickFM();
  }

  /* --------------------------------------------------------------------------
     7. GẮN THẲNG ENGINE FM VÀO BÀN THẮNG & THANH CHỌN CHẾ ĐỘ HIGHLIGHT TRONG TRẬN
     -------------------------------------------------------------------------- */
  // Thay thế hàm play3DGoalHighlight để mỗi khi có bàn thắng sẽ chạy FM Match Engine 22 người!
  window.play3DGoalHighlight = function (data, isSlowMo = false) {
    if (fmState.hlMode === 'commentary') return;
    fmState.speed = isSlowMo ? 0.55 : 1.0;

    const hasLiveMatch = typeof M !== 'undefined' && M;
    const homeObj = hasLiveMatch ? M.homeTeam : myClub();
    const awayObj = hasLiveMatch ? M.awayTeam : { name: 'Đối thủ', c1: '#3b82f6', players: [] };
    const attackingHome = hasLiveMatch ? (data.teamName === M.homeTeam.name) : true;

    const curHG = hasLiveMatch ? M.hG : 1;
    const curAG = hasLiveMatch ? M.aG : 0;
    const prevHG = attackingHome ? Math.max(0, curHG - 1) : curHG;
    const prevAG = !attackingHome ? Math.max(0, curAG - 1) : curAG;

    runFMHighlightSequence({
      homeName: homeObj.name,
      awayName: awayObj.name,
      homeColor: homeObj.c1 || '#ef0107',
      awayColor: awayObj.c1 || '#3b82f6',
      homeObj,
      awayObj,
      userIsHome: hasLiveMatch ? M.isHome : true,
      attackingHome,
      attTeamName: data.teamName || homeObj.name,
      attColor: data.attColor || (attackingHome ? homeObj.c1 : awayObj.c1),
      scorerName: data.scorerName || 'Tiền đạo',
      minute: data.minute || (hasLiveMatch ? M.min : 45),
      scoreBefore: `${prevHG} - ${prevAG}`,
      scoreAfter: `${curHG} - ${curAG}`,
      xgText: hasLiveMatch ? `${M.hXG.toFixed(2)} - ${M.aXG.toFixed(2)}` : '1.35 - 0.74',
      isGoal: true
    });
  };

  window.replayCurrent3D = function (slow = true) {
    window.replayFMHighlight(slow ? 0.55 : 1.0);
  };

  // Thêm bộ chọn Chế độ Highlight chuẩn FM (Key / Extended / Chỉ Bình luận) vào Modal Trận đấu
  const prevOpenMatch = window.openMatchModal;
  window.openMatchModal = function () {
    prevOpenMatch();
    const ctrl = document.getElementById('m-live-controls');
    if (ctrl && !document.getElementById('fm-hl-mode-bar')) {
      const bar = document.createElement('div');
      bar.id = 'fm-hl-mode-bar';
      bar.style.cssText = 'margin-top:8px;padding-top:8px;border-top:1px solid #1e293b;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;font-size:11.5px;';
      bar.innerHTML = `
        <span style="color:#fbbf24;font-weight:800;">🎬 Chế độ Highlight 3D kiểu Football Manager:</span>
        <div style="display:flex;gap:5px;flex-wrap:wrap;">
          <button class="fm-cam-btn ${fmState.hlMode==='key'?'active':''}" id="hlm-key" onclick="setFMHighlightMode('key')">⭐ Key (Chỉ bàn thắng)</button>
          <button class="fm-cam-btn ${fmState.hlMode==='extended'?'active':''}" id="hlm-ext" onclick="setFMHighlightMode('extended')">🔥 Extended (Cả cơ hội nguy hiểm)</button>
          <button class="fm-cam-btn ${fmState.hlMode==='commentary'?'active':''}" id="hlm-com" onclick="setFMHighlightMode('commentary')">📝 Chỉ bình luận 2D</button>
        </div>
      `;
      ctrl.appendChild(bar);
    }
  };

  window.setFMHighlightMode = function (mode) {
    fmState.hlMode = mode;
    ['key', 'ext', 'com'].forEach(k => {
      const map = { key: 'key', ext: 'extended', com: 'commentary' };
      const b = document.getElementById('hlm-' + k);
      if (b) b.classList.toggle('active', map[k] === mode);
    });
    toast(`🎬 Đã chuyển chế độ xem sang: ${mode === 'key' ? 'Key Highlights' : mode === 'extended' ? 'Extended Highlights' : 'Chỉ bình luận 2D'}`);
  };

  // Nếu người chơi bật "Extended Highlights", thỉnh thoảng bật luôn cả pha sút vọt xà / suýt vào cực hồi hộp đúng chất FM!
  const prevStep = window.stepMatchMinute;
  window.stepMatchMinute = function (silentMode = false) {
    prevStep(silentMode);
    if (!silentMode && fmState.hlMode === 'extended' && M && !M.finished && Math.random() < 0.018) {
      const attHome = Math.random() < 0.55 ? M.isHome : !M.isHome;
      const attTeam = attHome ? M.homeTeam : M.awayTeam;
      runFMHighlightSequence({
        homeName: M.homeTeam.name,
        awayName: M.awayTeam.name,
        homeColor: M.homeTeam.c1 || '#ef0107',
        awayColor: M.awayTeam.c1 || '#3b82f6',
        homeObj: M.homeTeam,
        awayObj: M.awayTeam,
        userIsHome: M.isHome,
        attackingHome: attHome,
        attTeamName: attTeam.name,
        attColor: attTeam.c1 || '#10b981',
        scorerName: (attTeam.players && attTeam.players[9]?.name) || 'Tiền đạo',
        minute: M.min,
        scoreBefore: `${M.hG} - ${M.aG}`,
        scoreAfter: `${M.hG} - ${M.aG}`,
        xgText: `${M.hXG.toFixed(2)} - ${M.aXG.toFixed(2)}`,
        isGoal: false // Tạo sự hồi hộp không biết pha này có vào hay không đúng chất FM!
      });
    }
  };
})();