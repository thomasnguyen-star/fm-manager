/* ============================================================================
   MODULE MỤC 1 & 2 + HIGHLIGHT CẦU THỦ HÌNH NGƯỜI 3D (THREE.JS WEBGL):
   1. Highlight 3D Hình Người đá bóng & Thủ môn bay người + Slow-Motion Replay
   2. Bản đồ nhiệt (Heatmap) & Sơ đồ mạng lưới chuyền bóng (Pass Map) cuối trận
   3. Bình luận viên Giọng nói Tiếng Việt trực tiếp (Web Speech API)
   4. Nói chuyện Giữa giờ (Half-time Team Talk phút 45')
   5. Hệ thống Quyền lực Phòng thay đồ (Phe nhóm) & Hứa hẹn Cầu thủ (Promises)
   ============================================================================ */

(function () {
  if (window.__MATCH3D_LOCKER_LOADED__) return;
  window.__MATCH3D_LOCKER_LOADED__ = true;

  /* --------------------------------------------------------------------------
     0. NẠP THƯ VIỆN ĐỒ HỌA 3D THREE.JS TỰ ĐỘNG & CSS GIAO DIỆN
     -------------------------------------------------------------------------- */
  if (!window.THREE) {
    const sc = document.createElement('script');
    sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    document.head.appendChild(sc);
  }

  const st = document.createElement('style');
  st.textContent = `
    #hl3d-overlay {
      position: fixed; inset: 0; z-index: 99996;
      background: rgba(3, 7, 16, 0.88); backdrop-filter: blur(6px);
      display: none; align-items: center; justify-content: center; padding: 12px;
    }
    .hl3d-box {
      width: 100%; max-width: 780px; background: #07101e;
      border: 2px solid #fbbf24; border-radius: 18px; overflow: hidden;
      box-shadow: 0 24px 60px rgba(0,0,0,0.9); position: relative;
    }
    #hl3d-canvas-wrap {
      width: 100%; height: 420px; background: radial-gradient(circle at 50% 25%, #162c46, #050a14);
      position: relative;
    }
    .hl3d-tv-tag {
      position: absolute; top: 12px; left: 14px; z-index: 5;
      background: linear-gradient(135deg, #ef4444, #b91c1c); color: #fff;
      padding: 4px 12px; border-radius: 6px; font-size: 11.5px; font-weight: 900;
      letter-spacing: 1px; box-shadow: 0 4px 14px rgba(239,68,68,0.5);
    }
    .hl3d-caption {
      position: absolute; bottom: 12px; left: 14px; right: 14px; z-index: 5;
      background: rgba(5, 11, 22, 0.86); border: 1px solid rgba(251,191,36,0.45);
      border-radius: 10px; padding: 9px 14px; display: flex;
      justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;
    }
    #ht-talk-overlay {
      position: fixed; inset: 0; z-index: 99994;
      background: rgba(4, 9, 20, 0.9); backdrop-filter: blur(8px);
      display: none; align-items: center; justify-content: center; padding: 14px;
    }
    .ht-card-opt {
      background: #0d182c; border: 1.5px solid #1e3352; border-radius: 12px;
      padding: 12px; cursor: pointer; text-align: left; transition: 0.18s; color: #f8fafc;
    }
    .ht-card-opt:hover { border-color: #fbbf24; transform: translateY(-2px); background: #13223d; }
    .tier-leader { background: #fbbf2425; color: #fbbf24; border: 1px solid #fbbf2466; }
    .tier-core { background: #10b98125; color: #34d399; border: 1px solid #10b98166; }
    .tier-rot { background: #3b82f625; color: #60a5fa; border: 1px solid #3b82f666; }
    .tier-youth { background: #94a3b825; color: #cbd5e1; border: 1px solid #94a3b855; }
  `;
  document.head.appendChild(st);

  /* --------------------------------------------------------------------------
     1. BÌNH LUẬN VIÊN GIỌNG NÓI TIẾNG VIỆT (WEB SPEECH API)
     -------------------------------------------------------------------------- */
  function speakVN(text) {
    if (!S || !S.voiceCommentary || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const viVoice = voices.find(v => v.lang && v.lang.toLowerCase().includes('vi'));
      if (viVoice) u.voice = viVoice;
      u.lang = 'vi-VN';
      u.rate = 1.12;
      u.pitch = 1.08;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  window.toggleVoiceBLV = function () {
    if (!S) return;
    S.voiceCommentary = !S.voiceCommentary;
    saveGame();
    updateVoiceBtnUI();
    if (S.voiceCommentary) speakVN('Xin kính chào quý vị khán giả đến với Ngoại Hạng Anh!');
    toast(S.voiceCommentary ? '🎙️ Đã BẬT giọng đọc Bình luận viên Tiếng Việt!' : '🔇 Đã TẮT giọng đọc Bình luận viên');
  };

  function updateVoiceBtnUI() {
    const btn = document.getElementById('btn-voice-blv');
    if (btn && S) {
      btn.textContent = S.voiceCommentary ? '🎙️ BLV: Bật' : '🎙️ BLV: Tắt';
      btn.className = S.voiceCommentary ? 'btn' : 'btn-dark';
    }
  }

  /* --------------------------------------------------------------------------
     2. ENGINE DỰNG HÌNH NGƯỜI 3D ĐÁ BÓNG HIGHLIGHT (THREE.JS)
     -------------------------------------------------------------------------- */
  let hl3d = { scene: null, cam: null, ren: null, animId: null, slowMo: false, lastReplayData: null };

  function ensure3DOverlayDOM() {
    if (document.getElementById('hl3d-overlay')) return;
    const div = document.createElement('div');
    div.id = 'hl3d-overlay';
    div.innerHTML = `
      <div class="hl3d-box">
        <div id="hl3d-canvas-wrap">
          <div class="hl3d-tv-tag" id="hl3d-tag">🎥 3D GOAL HIGHLIGHT • SKY SPORTS 3D</div>
          <div class="hl3d-caption">
            <div>
              <div style="font-weight:900;color:#fbbf24;font-size:14px;" id="hl3d-title">Pha lập công đẳng cấp!</div>
              <div style="font-size:11.5px;color:#cbd5e1;" id="hl3d-sub">Góc máy truyền hình 3D sau cầu môn</div>
            </div>
            <div style="display:flex;gap:6px;">
              <button class="btn-dark" id="btn-3d-slow" onclick="replayCurrent3D(true)">🐢 Quay chậm 0.4x</button>
              <button class="btn-gold" onclick="close3DHighlight()">▶️ Tiếp tục trận đấu</button>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(div);
  }

  // Hàm dựng mô hình cầu thủ Hình Người 3D (Đầu, Thân áo CLB, Quần, 2 Tay, 2 Chân có khớp xoay)
  function createHumanoidPlayer3D(THREE, jerseyHex, shortsHex, skinHex = 0xf1c27d, isGK = false) {
    const root = new THREE.Group();
    const jerseyMat = new THREE.MeshLambertMaterial({ color: jerseyHex });
    const shortsMat = new THREE.MeshLambertMaterial({ color: shortsHex });
    const skinMat = new THREE.MeshLambertMaterial({ color: skinHex });
    const bootMat = new THREE.MeshLambertMaterial({ color: 0x111111 });
    const hairMat = new THREE.MeshLambertMaterial({ color: 0x1e140a });

    // Thân áo (Torso)
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.95, 0.4), jerseyMat);
    torso.position.y = 1.55;
    torso.castShadow = true;
    root.add(torso);

    // Quần đùi (Hips/Shorts)
    const hips = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.36, 0.38), shortsMat);
    hips.position.y = 0.95;
    root.add(hips);

    // Đầu + Tóc
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 16), skinMat);
    head.position.y = 2.32;
    root.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
    hair.position.y = 2.35;
    root.add(hair);

    // Khớp Vai & 2 Cánh tay
    function makeArm(side) {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.48, 1.95, 0);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.45, 10), jerseyMat);
      upper.position.y = -0.2;
      const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.08, 0.42, 10), isGK ? jerseyMat : skinMat);
      lower.position.y = -0.58;
      pivot.add(upper); pivot.add(lower);
      return pivot;
    }
    const leftArm = makeArm(-1), rightArm = makeArm(1);
    root.add(leftArm); root.add(rightArm);

    // Khớp Hông & 2 Chân + Giày đinh
    function makeLeg(side) {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.2, 0.85, 0);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.45, 10), skinMat);
      thigh.position.y = -0.22;
      const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.09, 0.4, 10), jerseyMat);
      sock.position.y = -0.58;
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.34), bootMat);
      boot.position.set(0, -0.8, 0.06);
      pivot.add(thigh); pivot.add(sock); pivot.add(boot);
      return pivot;
    }
    const leftLeg = makeLeg(-1), rightLeg = makeLeg(1);
    root.add(leftLeg); root.add(rightLeg);

    root.userData = { leftArm, rightArm, leftLeg, rightLeg };
    return root;
  }

  function animateRunningLimbs(player3D, phase, amp = 0.75) {
    const u = player3D.userData;
    if (!u) return;
    u.leftLeg.rotation.x = Math.sin(phase) * amp;
    u.rightLeg.rotation.x = -Math.sin(phase) * amp;
    u.leftArm.rotation.x = -Math.sin(phase) * amp * 0.7;
    u.rightArm.rotation.x = Math.sin(phase) * amp * 0.7;
  }

  window.play3DGoalHighlight = function (data, isSlowMo = false) {
    if (!window.THREE) return; // Bỏ qua nếu mạng chặn CDN Three.js
    ensure3DOverlayDOM();
    hl3d.lastReplayData = data;
    hl3d.slowMo = isSlowMo;

    // Tạm dừng đồng hồ trận 2D bên dưới trong lúc xem Highlight 3D
    if (typeof M !== 'undefined' && M && M.timer && !M.finished) {
      clearInterval(M.timer);
      M._pausedFor3D = true;
    }

    const overlay = document.getElementById('hl3d-overlay');
    const wrap = document.getElementById('hl3d-canvas-wrap');
    overlay.style.display = 'flex';
    document.getElementById('hl3d-tag').textContent = isSlowMo ? '🐢 SLOW-MOTION 3D REPLAY (0.4x)' : '🎥 LIVE 3D GOAL HIGHLIGHT';
    document.getElementById('hl3d-title').textContent = `⚽ ${data.scorerName} (${data.minute}') — ${data.teamName}`;
    document.getElementById('hl3d-sub').textContent = `Cú dứt điểm cháy lưới! Tỷ số: ${data.scoreText}`;

    // Dọn canvas cũ
    wrap.querySelectorAll('canvas').forEach(c => c.remove());
    cancelAnimationFrame(hl3d.animId);

    const W = wrap.clientWidth || 740, H = wrap.clientHeight || 420;
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x071224, 0.018);

    const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 200);
    camera.position.set(0, 7.5, 19);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    wrap.appendChild(renderer.domElement);

    // Ánh sáng đèn pha sân vận động
    scene.add(new THREE.AmbientLight(0xffffff, 0.68));
    const spot = new THREE.DirectionalLight(0xfffbeb, 0.95);
    spot.position.set(12, 26, 16);
    scene.add(spot);

    // Mặt cỏ 3D sọc xanh đậm nhạt + Vạch vôi vòng cấm 16m50
    for (let i = -4; i <= 4; i++) {
      const stripe = new THREE.Mesh(
        new THREE.PlaneGeometry(34, 4.5),
        new THREE.MeshLambertMaterial({ color: i % 2 === 0 ? 0x0e7346 : 0x0b5e39 })
      );
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.set(0, 0, i * 4.5 - 4);
      scene.add(stripe);
    }
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const goalLine = new THREE.Mesh(new THREE.PlaneGeometry(32, 0.14), lineMat);
    goalLine.rotation.x = -Math.PI / 2; goalLine.position.set(0, 0.02, -14);
    scene.add(goalLine);
    const boxFront = new THREE.Mesh(new THREE.PlaneGeometry(16, 0.12), lineMat);
    boxFront.rotation.x = -Math.PI / 2; boxFront.position.set(0, 0.02, -2);
    scene.add(boxFront);

    // Khán đài & Biển quảng cáo LED phía sau cầu môn
    const ledBoard = new THREE.Mesh(
      new THREE.BoxGeometry(32, 1.1, 0.3),
      new THREE.MeshBasicMaterial({ color: 0x10b981 })
    );
    ledBoard.position.set(0, 0.55, -17.5);
    scene.add(ledBoard);

    // Khung thành 3D (2 cột dọc, xà ngang & lưới)
    const postMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const leftPost = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.7, 12), postMat);
    leftPost.position.set(-3.8, 1.35, -14);
    const rightPost = leftPost.clone(); rightPost.position.x = 3.8;
    const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 7.75, 12), postMat);
    crossbar.rotation.z = Math.PI / 2; crossbar.position.set(0, 2.7, -14);
    const netMesh = new THREE.Mesh(
      new THREE.BoxGeometry(7.6, 2.65, 2.0),
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0, wireframe: true, transparent: true, opacity: 0.35 })
    );
    netMesh.position.set(0, 1.33, -15.0);
    scene.add(leftPost, rightPost, crossbar, netMesh);

    // Tạo Cầu thủ Hình Người 3D: Tiền đạo dứt điểm, Đồng đội chuyền bóng, 2 Hậu vệ & Thủ môn
    const attColor = data.attColor || '#ef0107';
    const defColor = data.defColor || '#3b82f6';

    const striker = createHumanoidPlayer3D(THREE, attColor, '#ffffff', 0xf1c27d);
    const winger = createHumanoidPlayer3D(THREE, attColor, '#ffffff', 0x8d5524);
    const defender1 = createHumanoidPlayer3D(THREE, defColor, '#111827', 0xe0ac69);
    const defender2 = createHumanoidPlayer3D(THREE, defColor, '#111827', 0xc68642);
    const keeper = createHumanoidPlayer3D(THREE, '#eab308', '#111827', 0xf1c27d, true);

    const sideSign = Math.random() < 0.5 ? 1 : -1;
    winger.position.set(sideSign * 7.5, 0, 5.5);
    winger.rotation.y = Math.PI;
    striker.position.set(-sideSign * 1.6, 0, 6.2);
    striker.rotation.y = Math.PI;
    defender1.position.set(-sideSign * 2.4, 0, 2.5);
    defender1.rotation.y = Math.PI;
    defender2.position.set(sideSign * 3.2, 0, 1.2);
    defender2.rotation.y = Math.PI;
    keeper.position.set(0, 0, -13.5);

    scene.add(striker, winger, defender1, defender2, keeper);

    // Quả bóng 3D
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.26, 18, 18),
      new THREE.MeshLambertMaterial({ color: 0xffffff })
    );
    ball.position.set(winger.position.x, 0.28, winger.position.z - 0.6);
    scene.add(ball);

    // Kịch bản chuyển động 3D (0.0 -> 1.0):
    // 0.00 - 0.35: Cầu thủ cánh dốc bóng & căng ngang vào trung lộ, Tiền đạo băng vào
    // 0.35 - 0.45: Tiền đạo vung chân phải vô-lê / cứa lòng cực căng
    // 0.45 - 0.80: Bóng xoáy vào góc chữ A, Thủ môn 3D bay người hết cỡ trong tuyệt vọng
    // 0.80 - 1.00: Lưới rung, Tiền đạo dang rộng 2 tay trượt cỏ ăn mừng!
    let t = 0;
    const targetCornerX = sideSign * 2.85;
    const targetCornerY = 1.85;
    const dt = isSlowMo ? 0.0038 : 0.0085;

    function tick3D() {
      t += dt;
      const phase = t * 28;

      if (t < 0.36) {
        // Giai đoạn 1: Căng ngang kiến tạo & băng cắt
        const p = t / 0.36;
        winger.position.z = 5.5 - p * 4.2;
        striker.position.z = 6.2 - p * 6.4;
        striker.position.x = -sideSign * 1.6 + sideSign * p * 1.1;
        defender1.position.z = 2.5 - p * 4.2;
        defender2.position.z = 1.2 - p * 3.5;

        animateRunningLimbs(winger, phase, 0.85);
        animateRunningLimbs(striker, phase + 1.2, 0.95);
        animateRunningLimbs(defender1, phase + 0.5, 0.8);
        animateRunningLimbs(defender2, phase + 2.0, 0.75);

        // Bóng chuyền ngang mặt đất tới chân tiền đạo
        ball.position.x = winger.position.x + (striker.position.x - winger.position.x) * Math.pow(p, 0.85);
        ball.position.z = winger.position.z - 0.5 + (striker.position.z - 0.6 - (winger.position.z - 0.5)) * p;
        ball.position.y = 0.28 + Math.sin(p * Math.PI) * 0.35;
      } else if (t < 0.78) {
        // Giai đoạn 2: Vung chân dứt điểm & Thủ môn bay người cản phá
        const p = (t - 0.36) / 0.42;
        // Động tác vung chân sút của tiền đạo
        striker.userData.rightLeg.rotation.x = p < 0.25 ? -1.1 : 1.05;
        striker.userData.leftArm.rotation.z = -0.6;
        striker.userData.rightArm.rotation.z = 0.6;

        // Quỹ đạo bóng bay cong xoáy vào góc cao khung thành
        const startX = striker.position.x, startZ = striker.position.z - 0.6;
        ball.position.x = startX + (targetCornerX - startX) * p + Math.sin(p * Math.PI) * sideSign * 0.9;
        ball.position.z = startZ + (-14.8 - startZ) * p;
        ball.position.y = 0.32 + (targetCornerY - 0.32) * p + Math.sin(p * Math.PI) * 1.15;
        ball.rotation.x += 0.35; ball.rotation.y += 0.25;

        // Thủ môn 3D bay người ngang không trung vươn tay
        const diveP = Math.min(1, p * 1.25);
        keeper.position.x = sideSign * diveP * 2.25;
        keeper.position.y = Math.sin(diveP * Math.PI) * 1.15;
        keeper.rotation.z = -sideSign * diveP * 1.28;
        keeper.userData.leftArm.rotation.z = -2.5;
        keeper.userData.rightArm.rotation.z = 2.5;
      } else {
        // Giai đoạn 3: Bóng nằm gọn trong lưới (lưới rung) & Tiền đạo ăn mừng!
        const p = Math.min(1, (t - 0.78) / 0.22);
        netMesh.position.z = -15.0 - Math.sin(p * Math.PI * 3) * 0.18;
        ball.position.y = Math.max(0.28, targetCornerY * (1 - p * 0.85));
        ball.position.z = -15.3;

        // Tiền đạo xoay người chạy ăn mừng giơ cao 2 tay
        striker.rotation.y = 0;
        striker.position.z += 0.04;
        striker.position.x += sideSign * 0.03;
        striker.userData.leftArm.rotation.x = -2.6;
        striker.userData.rightArm.rotation.x = -2.6;
        animateRunningLimbs(striker, phase, 0.5);
        striker.userData.leftArm.rotation.x = -2.7;
        striker.userData.rightArm.rotation.x = -2.7;
      }

      // Camera truyền hình lia theo quả bóng mượt mà
      camera.position.x = ball.position.x * 0.35;
      camera.position.z = 16.5 - Math.min(1, t) * 5.5;
      camera.position.y = 6.8 - Math.min(1, t) * 1.6;
      camera.lookAt(ball.position.x * 0.5, 1.3, -9);

      renderer.render(scene, camera);

      if (t < 1.12) {
        hl3d.animId = requestAnimationFrame(tick3D);
      } else if (!isSlowMo && S && S.autoClose3D) {
        close3DHighlight();
      }
    }

    tick3D();
  };

  window.replayCurrent3D = function (slow = true) {
    if (hl3d.lastReplayData) play3DGoalHighlight(hl3d.lastReplayData, slow);
  };

  window.close3DHighlight = function () {
    cancelAnimationFrame(hl3d.animId);
    const ov = document.getElementById('hl3d-overlay');
    if (ov) ov.style.display = 'none';
    if (typeof M !== 'undefined' && M && M._pausedFor3D && !M.finished) {
      M._pausedFor3D = false;
      setMatchSpeed(M.speed || 1);
    }
  };

  /* --------------------------------------------------------------------------
     3. BẢN ĐỒ NHIỆT (HEATMAP) & SƠ ĐỒ MẠNG LƯỚI CHUYỀN BÓNG (PASS MAP)
     -------------------------------------------------------------------------- */
  function drawPostMatchHeatmapAndPassMap(canvasId) {
    const cvs = document.getElementById(canvasId);
    if (!cvs || typeof S === 'undefined') return;
    const ctx = cvs.getContext('2d');
    const W = cvs.width, H = cvs.height;

    // Nền sân tối phân tích dữ liệu
    ctx.fillStyle = '#072b1d';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(10, 10, W - 20, H - 20);
    ctx.beginPath(); ctx.moveTo(W / 2, 10); ctx.lineTo(W / 2, H - 10); ctx.stroke();
    ctx.beginPath(); ctx.arc(W / 2, H / 2, 26, 0, Math.PI * 2); ctx.stroke();

    const slots = (FORMATIONS[S.formation] || FORMATIONS['4-3-3']).slots;
    const pts = slots.map(sl => ({
      x: 24 + ((100 - sl.y) / 90) * (W - 70) + (Math.random() * 14 - 7),
      y: 18 + (sl.x / 100) * (H - 36)
    }));

    // 1. Vẽ Vùng Bản đồ nhiệt (Heatmap) đỏ-vàng-xanh lá
    pts.forEach((p, idx) => {
      const radius = idx >= 8 ? 44 : idx >= 5 ? 38 : 28;
      const grad = ctx.createRadialGradient(p.x, p.y, 3, p.x, p.y, radius);
      grad.addColorStop(0, 'rgba(239, 68, 68, 0.62)');
      grad.addColorStop(0.5, 'rgba(251, 191, 36, 0.35)');
      grad.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(p.x, p.y, radius, 0, Math.PI * 2); ctx.fill();
    });

    // 2. Vẽ Mạng lưới chuyền bóng (Pass Network Lines)
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
        if (d < 135) {
          ctx.beginPath();
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.52)';
          ctx.lineWidth = Math.max(1, 3.8 - d / 45);
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pts[j].x, pts[j].y);
          ctx.stroke();
        }
      }
    }

    // 3. Vẽ Nút vị trí trung bình 11 cầu thủ
    pts.forEach((p, idx) => {
      ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#09111f'; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = '#fbbf24'; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(idx + 1, p.x, p.y + 3);
    });
  }

  /* --------------------------------------------------------------------------
     4. NÓI CHUYỆN GIỮA GIỜ NGHỈ HIỆP 1 (HALF-TIME TEAM TALK PHÚT 45')
     -------------------------------------------------------------------------- */
  function ensureHalfTimeOverlay() {
    if (document.getElementById('ht-talk-overlay')) return;
    const div = document.createElement('div');
    div.id = 'ht-talk-overlay';
    document.body.appendChild(div);
  }

  function triggerHalfTimeTalk() {
    if (!M || M.finished || M._htDone) return;
    M._htDone = true;
    clearInterval(M.timer);

    ensureHalfTimeOverlay();
    const ov = document.getElementById('ht-talk-overlay');
    const myG = M.isHome ? M.hG : M.aG;
    const opG = M.isHome ? M.aG : M.hG;
    const statusTxt = myG > opG ? 'Đang dẫn bàn hiệp 1' : myG < opG ? 'Đang bị dẫn bàn hiệp 1' : 'Hiệp 1 đang bất phân thắng bại';

    speakVN(`Kết thúc hiệp một, tỷ số đang là ${M.hG} ${M.aG}. Mời huấn luyện viên vào phòng thay đồ chỉ đạo!`);

    ov.innerHTML = `
      <div class="modal-box" style="max-width:640px;border-color:var(--gold);">
        <div class="card-title">
          <span>🚪 PHÒNG THAY ĐỒ GIỜ NGHỈ GIỮA HIỆP (45' HT)</span>
          <span class="badge" style="background:#fbbf2425;color:var(--gold);">${M.homeTeam.name} ${M.hG} - ${M.aG} ${M.awayTeam.name}</span>
        </div>
        <p style="font-size:12.5px;color:#cbd5e1;margin-bottom:12px;">Tình thế: <b>${statusTxt}</b>. Cả đội đang nhìn về phía bạn chờ chỉ đạo tâm lý cho Hiệp 2:</p>
        <div class="grid g2">
          <button class="ht-card-opt" onclick="applyHalfTimeTalk('hairdryer')">
            <div style="font-weight:900;color:#f87171;font-size:13.5px;">😡 "Máy sấy tóc" kiểu Sir Alex!</div>
            <div style="font-size:11.5px;color:#94a3b8;margin-top:4px;">Đập bàn chấn chỉnh thái độ thi đấu! Cực hiệu quả khi đang hòa/thua (+9 ATT hiệp 2, tốn nhẹ thể lực).</div>
          </button>
          <button class="ht-card-opt" onclick="applyHalfTimeTalk('inspire')">
            <div style="font-weight:900;color:#fbbf24;font-size:13.5px;">🔥 Truyền lửa Chiến binh!</div>
            <div style="font-size:11.5px;color:#94a3b8;margin-top:4px;">"Hãy bước ra sân vì màu cờ sắc áo!" Tăng +6 Tinh thần toàn đội & +5 ATT/MID trong 25 phút đầu hiệp 2.</div>
          </button>
          <button class="ht-card-opt" onclick="applyHalfTimeTalk('calm')">
            <div style="font-weight:900;color:#38bdf8;font-size:13.5px;">🧊 Giữ cái đầu lạnh & Kỷ luật</div>
            <div style="font-size:11.5px;color:#94a3b8;margin-top:4px;">Bảo toàn cự ly đội hình, bịt kín khoảng trống (+8 DEF, hồi nhẹ +4% thể lực nghỉ giữa giờ).</div>
          </button>
          <button class="ht-card-opt" onclick="applyHalfTimeTalk('praise')">
            <div style="font-weight:900;color:#34d399;font-size:13.5px;">👏 Khen ngợi & Khích lệ cá nhân</div>
            <div style="font-size:11.5px;color:#94a3b8;margin-top:4px;">Giúp cầu thủ trẻ & trụ cột hưng phấn (+8 Tinh thần, tăng sự gắn kết phòng thay đồ).</div>
          </button>
        </div>
      </div>
    `;
    ov.style.display = 'flex';
  }

  window.applyHalfTimeTalk = function (mode) {
    const ov = document.getElementById('ht-talk-overlay');
    if (ov) ov.style.display = 'none';
    if (!M) return;

    const mc = myClub();
    M.shoutCooldown = 25;
    if (mode === 'hairdryer') {
      M.shoutMod = { att: 9, def: 2 };
      addMatchLog(`🚪 Hiệp 2 bắt đầu: Bài "sấy tóc" trong phòng thay đồ khiến các cầu thủ lao lên như vũ bão! (+9 ATT)`, true);
    } else if (mode === 'inspire') {
      M.shoutMod = { att: 5, def: 4 };
      mc.players.forEach(p => { if (S.lineupIds.includes(p.id)) p.morale = Math.min(100, p.morale + 6); });
      addMatchLog(`🔥 Hiệp 2 bắt đầu: Toàn đội hừng hực khí thế sau bài phát biểu truyền lửa giờ nghỉ!`, true);
    } else if (mode === 'calm') {
      M.shoutMod = { att: 0, def: 8 };
      mc.players.forEach(p => { if (S.lineupIds.includes(p.id)) p.fitness = Math.min(100, p.fitness + 4); });
      addMatchLog(`🧊 Hiệp 2 bắt đầu: Đội hình giữ cự ly cực kỳ kín kẽ và tỉnh táo (+8 DEF, +4% Thể lực).`, true);
    } else {
      M.shoutMod = { att: 4, def: 4 };
      mc.players.forEach(p => p.morale = Math.min(100, p.morale + 8));
      addMatchLog(`👏 Hiệp 2 bắt đầu: Tinh thần các cầu thủ dâng cao sau lời khen trong phòng thay đồ!`, true);
    }
    setMatchSpeed(M.speed || 1);
  };

  /* --------------------------------------------------------------------------
     5. MỤC 2: QUYỀN LỰC PHÒNG THAY ĐỒ, PHE NHÓM & HỨA HẸN CẦU THỦ (LOCKER ROOM)
     -------------------------------------------------------------------------- */
  const PROMISE_TYPES = [
    'Đảm bảo suất đá chính thường xuyên mùa này',
    'Trao áo đấu số đẹp & vai trò hạt nhân lối chơi',
    'Cạnh tranh danh hiệu lớn / Vé dự Champions League',
    'Tăng lương thưởng nếu ghi/kiến tạo trên 10 bàn'
  ];

  function syncLockerRoomState() {
    if (typeof S === 'undefined' || !S || !S.clubs) return false;
    S.voiceCommentary ??= false;
    S.highlight3DEnabled ??= true;
    S.lockerHarmony ??= 84;
    S.promises ??= [];

    const mc = myClub();
    if (!mc) return false;
    const sorted = mc.players.slice().sort((a, b) => (b.ovr + b.age * 0.25) - (a.ovr + a.age * 0.25));
    mc.players.forEach(p => {
      const rk = sorted.findIndex(x => x.id === p.id);
      if (p.id === S.captainId || rk < 3) { p.tier = 'leader'; p.tierLabel = '👑 Thủ lĩnh'; p.clique = 'Nhóm Thủ lĩnh kỳ cựu'; }
      else if (rk < 10) { p.tier = 'core'; p.tierLabel = '⭐ Trụ cột'; p.clique = 'Nhóm Đá chính Đội 1'; }
      else if (p.age <= 20) { p.tier = 'youth'; p.tierLabel = '🌱 Sao trẻ'; p.clique = 'Nhóm Tài năng trẻ'; }
      else { p.tier = 'rot'; p.tierLabel = '🔄 Xoay tua'; p.clique = 'Nhóm Dự bị chiến lược'; }
      p.benchStreak ??= 0;
    });

    // Khởi tạo sẵn 2 lời hứa mẫu nếu mới cài module
    if (S.promises.length === 0 && sorted.length >= 2) {
      S.promises.push(
        { playerId: sorted[0].id, playerName: sorted[0].name, text: PROMISE_TYPES[2], status: 'Đang theo dõi', happy: true },
        { playerId: sorted[1].id, playerName: sorted[1].name, text: PROMISE_TYPES[0], status: 'Hài lòng', happy: true }
      );
    }
    return true;
  }

  function injectLockerNav() {
    const nav = document.querySelector('.bottom-nav');
    if (!nav || nav.querySelector('[data-tab="locker"]')) return;
    const editorBtn = nav.querySelector('[data-tab="editor"]');
    const btn = document.createElement('button');
    btn.className = 'nav-btn';
    btn.dataset.tab = 'locker';
    btn.innerHTML = '<span>🚪</span><span>Phòng thay đồ</span>';
    btn.onclick = () => switchTab('locker');
    nav.insertBefore(btn, editorBtn);
  }

  function renderLockerRoomTab(box) {
    syncLockerRoomState();
    const mc = myClub();
    const avgMorale = Math.round(mc.players.reduce((s, p) => s + (p.morale || 80), 0) / mc.players.length);
    const unhappy = mc.players.filter(p => p.morale < 70 || p.benchStreak >= 3);

    box.innerHTML = `
      <div class="grid g3" style="margin-bottom:12px;">
        <div class="card" style="border-left:3px solid var(--em) !important;">
          <div style="font-size:11px;color:var(--muted);">Bầu không khí Phòng thay đồ</div>
          <div class="stat-num" style="font-size:24px;font-weight:900;color:var(--em);margin-top:4px;">${S.lockerHarmony}% <span>Đoàn kết</span></div>
          <div class="bar-bg"><div class="bar-fill" style="width:${S.lockerHarmony}%;background:var(--em);"></div></div>
        </div>
        <div class="card" style="border-left:3px solid var(--gold) !important;">
          <div style="font-size:11px;color:var(--muted);">Tinh thần Trung bình Toàn đội</div>
          <div class="stat-num" style="font-size:24px;font-weight:900;color:var(--gold);margin-top:4px;">${avgMorale}%</div>
          <div class="bar-bg"><div class="bar-fill" style="width:${avgMorale}%;background:var(--gold);"></div></div>
        </div>
        <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;">
          <div style="font-size:12px;font-weight:800;color:var(--gold);">🎤 Họp Kín Toàn Đội (Team Meeting)</div>
          <div style="font-size:11px;color:var(--muted);">Giải tỏa bất mãn dự bị & gắn kết các phe nhóm trước giai đoạn khốc liệt.</div>
          <button class="btn-gold" style="margin-top:6px;" onclick="holdTeamMeeting()">🤝 Tổ chức Họp Đội & Tiệc gắn kết (-£1.5M)</button>
        </div>
      </div>

      <div class="grid g2">
        <div class="card">
          <div class="card-title"><span>👑 Tháp Quyền Lực & Phe Nhóm Phòng Thay Đồ</span></div>
          ${unhappy.length ? `<div class="psr-alert" style="margin-bottom:8px;">⚠️ <b>Cầu thủ bất mãn (${unhappy.length}):</b> ${unhappy.map(u => `${u.name} (Dự bị ${u.benchStreak} trận)`).join(', ')} — Hãy xoay tua cho đá chính hoặc nói chuyện riêng!</div>` : ''}
          <div style="max-height:360px;overflow-y:auto;">
            <table>
              <thead><tr><th>Vai vế</th><th>Cầu thủ</th><th>Phe nhóm</th><th>Tinh thần</th><th>Đối thoại</th></tr></thead>
              <tbody>
                ${mc.players.map(p => `<tr>
                  <td><span class="badge tier-${p.tier}">${p.tierLabel}</span></td>
                  <td><b>${p.name}</b> <span style="font-size:10.5px;color:var(--muted)">(${p.subPos || p.pos})</span></td>
                  <td style="font-size:11px;color:#cbd5e1;">${p.clique}</td>
                  <td><b style="color:${p.morale >= 80 ? 'var(--em)' : p.morale >= 65 ? 'var(--gold)' : '#ef4444'}">${p.morale}%</b></td>
                  <td><button class="btn-dark" style="padding:4px 8px;font-size:10.5px;" onclick="talkToPlayer('${p.id}')">💬 Khích lệ</button></td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-title"><span>📜 Cam Kết & Hứa Hẹn Hợp Đồng (Player Promises)</span></div>
          <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">
            ${(S.promises || []).map((pr, idx) => `
              <div style="background:#08101d;border:1px solid #1e3352;border-left:3px solid ${pr.happy ? '#10b981' : '#ef4444'};border-radius:10px;padding:10px;">
                <div style="display:flex;justify-content:space-between;font-size:12px;">
                  <b>🏃 ${pr.playerName}</b>
                  <span class="badge" style="background:${pr.happy ? '#10b98125' : '#ef444425'};color:${pr.happy ? '#34d399' : '#f87171'};">${pr.status}</span>
                </div>
                <div style="font-size:11.5px;color:#cbd5e1;margin-top:4px;">• Cam kết: "${pr.text}"</div>
              </div>
            `).join('')}
          </div>
          <div style="border-top:1px solid var(--border);padding-top:10px;">
            <div style="font-size:12px;font-weight:800;color:var(--em);margin-bottom:6px;">➕ Hứa hẹn mục tiêu mới để giữ chân Ngôi sao (+12 Tinh thần):</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <select id="prom-player" style="flex:1;">
                ${mc.players.slice(0, 10).map(p => `<option value="${p.id}">${p.name} (OVR ${p.ovr})</option>`).join('')}
              </select>
              <select id="prom-text" style="flex:1.3;">
                ${PROMISE_TYPES.map(t => `<option value="${t}">${t}</option>`).join('')}
              </select>
              <button class="btn" onclick="makeNewPromise()">✍️ Cam kết</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  window.holdTeamMeeting = function () {
    if (S.budget < 1.5) return toast('Cần £1.5M ngân sách tổ chức họp mặt toàn đội!');
    S.budget = +(S.budget - 1.5).toFixed(1);
    S.lockerHarmony = Math.min(100, (S.lockerHarmony || 80) + 12);
    myClub().players.forEach(p => { p.morale = Math.min(100, p.morale + 10); p.benchStreak = 0; });
    saveGame(); renderView();
    toast('🤝 Buổi họp đội thành công rực rỡ! Đoàn kết & Tinh thần toàn đội tăng mạnh!');
  };

  window.talkToPlayer = function (pid) {
    const p = myClub().players.find(x => x.id === pid);
    if (!p) return;
    p.morale = Math.min(100, p.morale + 7);
    p.benchStreak = 0;
    S.lockerHarmony = Math.min(100, (S.lockerHarmony || 80) + 2);
    saveGame(); renderView();
    toast(`💬 ${p.name} cảm kích trước sự tin tưởng của bạn (+7% Tinh thần)!`);
  };

  window.makeNewPromise = function () {
    const pid = document.getElementById('prom-player').value;
    const txt = document.getElementById('prom-text').value;
    const p = myClub().players.find(x => x.id === pid);
    if (!p) return;
    p.morale = Math.min(100, p.morale + 12);
    S.promises.unshift({ playerId: p.id, playerName: p.name, text: txt, status: 'Rất hài lòng', happy: true });
    if (S.promises.length > 6) S.promises.length = 6;
    saveGame(); renderView();
    toast(`✍️ Đã ký cam kết với ${p.name}! Tinh thần cầu thủ đạt ${p.morale}%!`);
  };

  /* --------------------------------------------------------------------------
     6. KẾT NỐI VÀO VÒNG ĐỜI TRẬN ĐẤU & GIAO DIỆN CHÍNH
     -------------------------------------------------------------------------- */
  function mountTopbarVoiceAnd3DToggle() {
    const topbar = document.querySelector('.topbar');
    if (!topbar || document.getElementById('btn-voice-blv')) return;
    const rightCluster = topbar.children[1];
    if (!rightCluster) return;

    const btnVoice = document.createElement('button');
    btnVoice.id = 'btn-voice-blv';
    btnVoice.className = 'btn-dark';
    btnVoice.onclick = window.toggleVoiceBLV;

    const btn3D = document.createElement('button');
    btn3D.id = 'btn-toggle-3d';
    btn3D.className = 'btn';
    btn3D.textContent = '🎥 3D Highlight: Bật';
    btn3D.onclick = () => {
      S.highlight3DEnabled = !S.highlight3DEnabled;
      btn3D.textContent = S.highlight3DEnabled ? '🎥 3D Highlight: Bật' : '🎥 3D Highlight: Tắt';
      btn3D.className = S.highlight3DEnabled ? 'btn' : 'btn-dark';
      saveGame();
    };

    rightCluster.insertBefore(btnVoice, document.getElementById('btn-sound'));
    rightCluster.insertBefore(btn3D, btnVoice);
    updateVoiceBtnUI();
  }

  // Hook cảnh báo phòng thay đồ khi bán đi Thủ lĩnh (Leader)
  const prevSellPlayer = window.sellPlayer;
  if (typeof prevSellPlayer === 'function') {
    window.sellPlayer = function (pid) {
      const p = myClub().players.find(x => x.id === pid);
      const wasLeader = p && (p.tier === 'leader' || p.id === S.captainId);
      const name = p ? p.name : '';
      const prevLen = myClub().players.length;
      prevSellPlayer(pid);
      if (wasLeader && myClub().players.length < prevLen) {
        S.lockerHarmony = Math.max(40, (S.lockerHarmony || 80) - 14);
        myClub().players.forEach(x => { if (x.tier === 'leader' || x.tier === 'core') x.morale = Math.max(50, x.morale - 8); });
        toast(`⚠️ Phòng thay đồ xôn xao vì thủ lĩnh ${name} bị bán đi (-14% Đoàn kết)!`);
      }
    };
  }

  // Hook vào bàn thắng để bật Highlight 3D Hình Người & Giọng BLV Tiếng Việt
  const prevScoreGoal = window.scoreGoal;
  window.scoreGoal = function (isMyGoal, silentMode, withVarOk) {
    prevScoreGoal(isMyGoal, silentMode, withVarOk);
    if (silentMode || !M) return;

    const lastScorerRaw = M.scorers[M.scorers.length - 1] || 'Cầu thủ';
    const scorerName = lastScorerRaw.replace(/\s*\d+'\s*$/, '');
    const scoringTeam = isMyGoal ? myClub() : M.task.opp;
    const defendingTeam = isMyGoal ? M.task.opp : myClub();

    speakVN(`Vào! Tỷ số được nâng lên ${M.hG} ${M.aG}! Người lập công cho ${scoringTeam.name} là ${scorerName}!`);

    const replayPayload = {
      scorerName,
      minute: M.min,
      teamName: scoringTeam.name,
      scoreText: `${M.homeTeam.name} ${M.hG} - ${M.aG} ${M.awayTeam.name}`,
      attColor: scoringTeam.c1 || (isMyGoal ? '#ef0107' : '#3b82f6'),
      defColor: defendingTeam.c1 || (isMyGoal ? '#3b82f6' : '#ef0107')
    };
    hl3d.lastReplayData = replayPayload;

    // Thêm nút xem lại Highlight 3D ngay trong thanh điều khiển trận đấu
    const ctrl = document.getElementById('m-live-controls');
    if (ctrl && !document.getElementById('btn-manual-3d-replay')) {
      const b = document.createElement('button');
      b.id = 'btn-manual-3d-replay';
      b.className = 'btn-gold';
      b.style.marginTop = '6px';
      b.textContent = '🎥 Xem lại Pha bóng 3D Hình Người';
      b.onclick = () => replayCurrent3D(true);
      ctrl.appendChild(b);
    }

    if (S.highlight3DEnabled !== false) {
      setTimeout(() => play3DGoalHighlight(replayPayload, false), 650);
    }
  };

  // Hook vào từng phút trận đấu để kích hoạt Nói chuyện giữa giờ ở Phút 45'
  const prevStepMinute = window.stepMatchMinute;
  window.stepMatchMinute = function (silentMode = false) {
    prevStepMinute(silentMode);
    if (!silentMode && M && M.min === 45 && !M.finished && !M._htDone) {
      triggerHalfTimeTalk();
    }
  };

  // Hook vào kết thúc trận đấu để vẽ Bản đồ nhiệt (Heatmap) + Pass Map & Theo dõi dự bị phòng thay đồ
  const prevFinishMatch = window.finishMatch;
  window.finishMatch = function () {
    prevFinishMatch();

    // Cập nhật số trận ngồi dự bị của Trụ cột/Thủ lĩnh
    const mc = myClub();
    mc.players.forEach(p => {
      if (S.lineupIds.includes(p.id)) {
        p.benchStreak = 0;
      } else if (p.injured <= 0 && p.suspended <= 0 && (p.tier === 'leader' || p.tier === 'core')) {
        p.benchStreak = (p.benchStreak || 0) + 1;
        if (p.benchStreak >= 3) {
          p.morale = Math.max(48, p.morale - 6);
          S.lockerHarmony = Math.max(45, (S.lockerHarmony || 80) - 3);
        }
      }
    });
    saveGame();

    // Chèn Bản đồ nhiệt & Nút Xem lại Bàn thắng 3D vào bảng Tổng kết cuối trận
    const postPanel = document.getElementById('m-post-panel');
    if (postPanel) {
      const heatWrap = document.createElement('div');
      heatWrap.className = 'card';
      heatWrap.style.marginTop = '10px';
      heatWrap.style.background = '#08101d';
      heatWrap.innerHTML = `
        <div class="card-title">
          <span>🔥 Bản Đồ Nhiệt (Heatmap) & Mạng Lưới Chuyền Bóng (${S.formation})</span>
          ${hl3d.lastReplayData ? `<button class="btn-gold" onclick="replayCurrent3D(true)">🎥 Phát lại Bàn thắng 3D (Slow-Mo)</button>` : ''}
        </div>
        <canvas id="postMatchHeatmap" width="520" height="240" style="width:100%;max-width:520px;border-radius:10px;display:block;margin:0 auto;"></canvas>
      `;
      postPanel.prepend(heatWrap);
      setTimeout(() => drawPostMatchHeatmapAndPassMap('postMatchHeatmap'), 60);
    }
  };

  // Hook vào renderView để hiển thị Tab Phòng thay đồ
  const prevRenderView = window.renderView;
  window.renderView = function () {
    syncLockerRoomState();
    injectLockerNav();
    mountTopbarVoiceAnd3DToggle();

    if (currentTab === 'locker') {
      updateHeader();
      renderLockerRoomTab(document.getElementById('view-container'));
      return;
    }
    prevRenderView();
  };

  setTimeout(() => {
    if (syncLockerRoomState()) {
      injectLockerNav();
      mountTopbarVoiceAnd3DToggle();
      renderView();
    }
  }, 300);
})();