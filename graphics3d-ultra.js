/* ============================================================================
   MODULE ĐỒ HỌA ULTRA HD 3D (NEXT-GEN PBR + REALTIME SHADOWS + PARTICLE FX)
   Nâng cấp toàn diện chất lượng hình ảnh cho cả Highlight Bàn thắng & 4 Kịch bản 3D
   ============================================================================ */
(function () {
  if (window.__GRAPHICS3D_ULTRA_LOADED__) return;
  window.__GRAPHICS3D_ULTRA_LOADED__ = true;

  let ultraState = {
    animId: null,
    camMode: 'tv', // 'tv' | 'follow' | 'drone'
    quality: 'ultra', // 'ultra' | 'balanced'
    lastArgs: null,
    lastFnType: null
  };

  /* --------------------------------------------------------------------------
     1. BỘ TẠO TEXTURE HD TỰ ĐỘNG (CỎ SÂN VẬN ĐỘNG, QUẢ BÓNG, ÁO ĐẤU CÓ SỐ, BIỂN LED)
     -------------------------------------------------------------------------- */
  const texCache = {};

  function getGrassTexture(THREE) {
    if (texCache.grass) return texCache.grass;
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    // Sọc cỏ sân Ngoại Hạng Anh + hạt cỏ tự nhiên
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#117c46' : '#0d6639';
      ctx.fillRect(0, i * 64, 512, 64);
    }
    for (let i = 0; i < 9000; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.05)';
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 3);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    texCache.grass = tex;
    return tex;
  }

  function getSoccerBallTexture(THREE) {
    if (texCache.ball) return texCache.ball;
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 256, 128);
    // Họa tiết ngôi sao / mảng màu Ngoại Hạng Anh hiện đại
    ctx.fillStyle = '#0f172a';
    [[40,35],[110,28],[185,35],[240,65],[75,92],[150,95],[215,92],[20,88]].forEach(([x, y]) => {
      ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.fill();
    });
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 64); ctx.bezierCurveTo(80, 10, 170, 118, 256, 64); ctx.stroke();
    const tex = new THREE.CanvasTexture(c);
    texCache.ball = tex;
    return tex;
  }

  function getJerseyTexture(THREE, mainHex, accentHex, shirtNumber) {
    const key = `kit_${mainHex}_${accentHex}_${shirtNumber}`;
    if (texCache[key]) return texCache[key];
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = mainHex || '#ef0107';
    ctx.fillRect(0, 0, 256, 256);
    // Viền vai & cổ áo thể thao
    ctx.fillStyle = accentHex || '#ffffff';
    ctx.fillRect(0, 0, 256, 24);
    ctx.fillRect(0, 236, 256, 20);
    // In số áo sắc nét lên lưng & ngực
    ctx.fillStyle = accentHex || '#ffffff';
    ctx.strokeStyle = 'rgba(0,0,0,0.65)';
    ctx.lineWidth = 6;
    ctx.font = '900 92px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const numStr = String(shirtNumber || 9);
    ctx.strokeText(numStr, 128, 132);
    ctx.fillText(numStr, 128, 132);

    const tex = new THREE.CanvasTexture(c);
    texCache[key] = tex;
    return tex;
  }

  function getLedBannerTexture(THREE, text) {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 64;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 1024, 0);
    grad.addColorStop(0, '#042f2e'); grad.addColorStop(0.5, '#1e1b4b'); grad.addColorStop(1, '#042f2e');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 1024, 64);
    ctx.fillStyle = '#fbbf24';
    ctx.font = '900 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`⚡ PREMIER LEAGUE LIVE HD  •  ${(text || 'ULTIMATE EDITION').toUpperCase()}  •  EA SPORTS BROADCAST ⚡`, 512, 42);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
  }

  /* --------------------------------------------------------------------------
     2. MÔ HÌNH CẦU THỦ HÌNH NGƯỜI ULTRA HD (PBR + KHỚP GỐI + SỐ ÁO + GĂNG TAY)
     -------------------------------------------------------------------------- */
  function createUltraPlayer3D(THREE, opts) {
    const { jersey = '#ef0107', shorts = '#ffffff', skin = 0xe8b48a, hair = 0x1c130b, num = 9, isGK = false } = opts;
    const root = new THREE.Group();

    const kitTex = getJerseyTexture(THREE, jersey, shorts === '#ffffff' ? '#ffffff' : '#fbbf24', num);
    const jMat = new THREE.MeshStandardMaterial({ map: kitTex, roughness: 0.58, metalness: 0.05 });
    const plainJMat = new THREE.MeshStandardMaterial({ color: jersey, roughness: 0.6 });
    const sMat = new THREE.MeshStandardMaterial({ color: shorts, roughness: 0.65 });
    const skMat = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.52 });
    const bootMat = new THREE.MeshStandardMaterial({ color: isGK ? 0xfbbf24 : 0x111827, roughness: 0.3, metalness: 0.25 });
    const hairMat = new THREE.MeshStandardMaterial({ color: hair, roughness: 0.8 });
    const gloveMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.4 });

    // Thân trên bo tròn khỏe khoắn (Chest + Waist)
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.31, 0.92, 16), jMat);
    torso.scale.set(1.12, 1, 0.68);
    torso.position.y = 1.56;
    torso.castShadow = true; torso.receiveShadow = true;
    root.add(torso);

    // Cổ áo & Cổ người
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 16), sMat);
    collar.rotation.x = Math.PI / 2; collar.position.y = 2.02;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.18, 12), skMat);
    neck.position.y = 2.08;
    root.add(collar, neck);

    // Đầu + Tóc hiện đại + Khuôn mặt cơ bản
    const headGroup = new THREE.Group();
    headGroup.position.y = 2.34;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.255, 22, 22), skMat);
    head.scale.set(0.94, 1.06, 0.98);
    head.castShadow = true;
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.264, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
    hairCap.position.y = 0.02;
    hairCap.rotation.x = -0.18;
    headGroup.add(head, hairCap);
    root.add(headGroup);

    // Hông & Quần đùi thể thao
    const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.33, 0.34, 14), sMat);
    pelvis.scale.set(1.08, 1, 0.72);
    pelvis.position.y = 0.96;
    pelvis.castShadow = true;
    root.add(pelvis);

    // Tay có cầu vai, khuỷu tay & bàn tay / găng tay thủ môn
    function buildArm(side) {
      const shoulderPivot = new THREE.Group();
      shoulderPivot.position.set(side * 0.45, 1.94, 0);
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.105, 0.32, 12), plainJMat);
      sleeve.position.y = -0.13; sleeve.castShadow = true;
      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.078, 0.42, 12), isGK ? plainJMat : skMat);
      forearm.position.y = -0.46; forearm.castShadow = true;
      const hand = new THREE.Mesh(new THREE.SphereGeometry(isGK ? 0.115 : 0.082, 12, 12), isGK ? gloveMat : skMat);
      hand.position.y = -0.7;
      shoulderPivot.add(sleeve, forearm, hand);
      return shoulderPivot;
    }

    // Chân có ống quần, đầu gối, tất cao cổ & giày đinh
    function buildLeg(side) {
      const hipPivot = new THREE.Group();
      hipPivot.position.set(side * 0.19, 0.86, 0);
      const shortLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.135, 0.28, 12), sMat);
      shortLeg.position.y = -0.12; shortLeg.castShadow = true;
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.108, 0.24, 12), skMat);
      thigh.position.y = -0.34;
      const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.085, 0.38, 12), plainJMat);
      sock.position.y = -0.60; sock.castShadow = true;
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.11, 0.35), bootMat);
      boot.position.set(0, -0.81, 0.06); boot.castShadow = true;
      hipPivot.add(shortLeg, thigh, sock, boot);
      return hipPivot;
    }

    const leftArm = buildArm(-1), rightArm = buildArm(1);
    const leftLeg = buildLeg(-1), rightLeg = buildLeg(1);
    root.add(leftArm, rightArm, leftLeg, rightLeg);
    root.userData = { leftArm, rightArm, leftLeg, rightLeg, headGroup, torso };
    return root;
  }

  function poseRun(p3d, phase, amp = 0.8) {
    const u = p3d.userData;
    if (!u) return;
    u.leftLeg.rotation.x = Math.sin(phase) * amp;
    u.rightLeg.rotation.x = -Math.sin(phase) * amp;
    u.leftArm.rotation.x = -Math.sin(phase) * amp * 0.75;
    u.rightArm.rotation.x = Math.sin(phase) * amp * 0.75;
    u.torso.rotation.y = Math.sin(phase) * 0.08;
  }

  /* --------------------------------------------------------------------------
     3. DỰNG KHÁN ĐÀI SÂN VẬN ĐỘNG ULTRA HD, LƯỚI CẦU MÔN MỊN & ĐÈN PHA BÓNG ĐỔ
     -------------------------------------------------------------------------- */
  function buildUltraStadium(THREE, scene, bannerText, isNight) {
    const useShadows = ultraState.quality === 'ultra';
    scene.background = new THREE.Color(isNight ? 0x040915 : 0x4b83b8);
    scene.fog = new THREE.FogExp2(isNight ? 0x050d1d : 0x5c92c4, isNight ? 0.012 : 0.0075);

    // Ánh sáng vòm trời tự nhiên (HemisphereLight) + Đèn pha chính có Đổ Bóng Mềm
    const hemi = new THREE.HemisphereLight(isNight ? 0xbae6fd : 0xffffff, 0x064e3b, isNight ? 0.62 : 0.82);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(isNight ? 0xf8fafc : 0xfffbeb, isNight ? 1.35 : 1.45);
    keyLight.position.set(14, 26, 16);
    if (useShadows) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 2048;
      keyLight.shadow.mapSize.height = 2048;
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 65;
      const d = 22;
      keyLight.shadow.camera.left = -d; keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d; keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    // Đèn viền (Rim Light) tạo khối nổi trên vai cầu thủ như đồ họa EA FC
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.52);
    rimLight.position.set(-18, 12, -20);
    scene.add(rimLight);

    // Mặt cỏ HD nhận bóng đổ (Receive Shadow)
    const pitch = new THREE.Mesh(
      new THREE.PlaneGeometry(52, 48),
      new THREE.MeshStandardMaterial({ map: getGrassTexture(THREE), roughness: 0.86, metalness: 0.02 })
    );
    pitch.rotation.x = -Math.PI / 2;
    pitch.position.set(0, 0, -4);
    pitch.receiveShadow = true;
    scene.add(pitch);

    // Vạch vôi trắng sắc nét (Vòng cấm 16m50, khu 5m50, vòng cung phạt đền)
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const mkLine = (w, h, x, z) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lineMat);
      m.rotation.x = -Math.PI / 2; m.position.set(x, 0.015, z); scene.add(m);
    };
    mkLine(44, 0.14, 0, -14);       // Đường biên ngang cầu môn
    mkLine(18.5, 0.12, 0, -1.5);    // Vạch ngang 16m50
    mkLine(0.12, 12.5, -9.25, -7.75);
    mkLine(0.12, 12.5, 9.25, -7.75);
    mkLine(9.2, 0.11, 0, -9.8);     // Khu 5m50
    mkLine(0.11, 4.2, -4.6, -11.9);
    mkLine(0.11, 4.2, 4.6, -11.9);
    const spot = new THREE.Mesh(new THREE.CircleGeometry(0.18, 16), lineMat);
    spot.rotation.x = -Math.PI / 2; spot.position.set(0, 0.02, -6.5); scene.add(spot);

    // Khung thành Sơn Bóng Kim Loại + Lưới Mắt Cáo Mịn
    const postMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.18, metalness: 0.35 });
    const lPost = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.75, 18), postMat);
    lPost.position.set(-3.85, 1.375, -14); lPost.castShadow = true;
    const rPost = lPost.clone(); rPost.position.x = 3.85;
    const cBar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 7.9, 18), postMat);
    cBar.rotation.z = Math.PI / 2; cBar.position.set(0, 2.75, -14); cBar.castShadow = true;

    const netMesh = new THREE.Mesh(
      new THREE.BoxGeometry(7.7, 2.72, 2.2, 22, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xf1f5f9, wireframe: true, transparent: true, opacity: 0.42 })
    );
    netMesh.position.set(0, 1.36, -15.1);
    scene.add(lPost, rPost, cBar, netMesh);

    // Biển quảng cáo Điện tử LED chạy chữ quanh sân
    const ledTex = getLedBannerTexture(THREE, bannerText);
    const ledMat = new THREE.MeshBasicMaterial({ map: ledTex });
    const ledBack = new THREE.Mesh(new THREE.BoxGeometry(42, 1.05, 0.25), ledMat);
    ledBack.position.set(0, 0.52, -17.6);
    scene.add(ledBack);

    // Khán đài 3 mặt bao quanh + Mái vòm Stadium + Khán giả 3D sôi động
    const standMat = new THREE.MeshStandardMaterial({ color: 0x0b1324, roughness: 0.9 });
    for (let r = 0; r < 5; r++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(46, 1.35, 2.1), standMat);
      step.position.set(0, 0.9 + r * 1.4, -19.2 - r * 2.0);
      scene.add(step);
    }
    const roof = new THREE.Mesh(new THREE.BoxGeometry(48, 0.45, 9), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5 }));
    roof.position.set(0, 9.2, -24.5);
    roof.rotation.x = 0.15;
    scene.add(roof);

    // Đám đông khán giả cổ vũ
    const crowdCount = useShadows ? 1100 : 500;
    const cGeo = new THREE.BufferGeometry();
    const cPos = [], cCol = [];
    const cols = [new THREE.Color(0xef4444), new THREE.Color(0xfbbf24), new THREE.Color(0xffffff), new THREE.Color(0x38bdf8), new THREE.Color(0x10b981)];
    for (let i = 0; i < crowdCount; i++) {
      const r = Math.floor(Math.random() * 5);
      cPos.push((Math.random() - 0.5) * 44, 1.75 + r * 1.4 + Math.random() * 0.45, -18.5 - r * 2.0);
      const cl = cols[Math.floor(Math.random() * cols.length)];
      cCol.push(cl.r, cl.g, cl.b);
    }
    cGeo.setAttribute('position', new THREE.Float32BufferAttribute(cPos, 3));
    cGeo.setAttribute('color', new THREE.Float32BufferAttribute(cCol, 3));
    const crowd = new THREE.Points(cGeo, new THREE.PointsMaterial({ size: 0.46, vertexColors: true }));
    scene.add(crowd);

    // Giàn Đèn Pha LED Sáng Rực trên mái vòm
    [-16, -5, 5, 16].forEach(lx => {
      const flood = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 0.4), new THREE.MeshBasicMaterial({ color: 0xfefce8 }));
      flood.position.set(lx, 8.85, -20.2);
      scene.add(flood);
    });

    return { netMesh, ledTex, crowd };
  }

  /* --------------------------------------------------------------------------
     4. QUẢ BÓNG HD KÈM VỆT KHÍ ĐỘNG HỌC (RIBBON TRAIL) & PHÁO HOA ĂN MỪNG
     -------------------------------------------------------------------------- */
  function createBallAndFX(THREE, scene) {
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.26, 28, 28),
      new THREE.MeshStandardMaterial({ map: getSoccerBallTexture(THREE), roughness: 0.32, metalness: 0.1 })
    );
    ball.castShadow = true;
    scene.add(ball);

    // 14 hạt vệt sáng đuôi bóng khi sút căng (Comet Trail)
    const trailNodes = Array.from({ length: 14 }, (_, idx) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.21 * (1 - idx / 15), 10, 10),
        new THREE.MeshBasicMaterial({ color: idx < 4 ? 0xfef08a : 0x38bdf8, transparent: true, opacity: (1 - idx / 14) * 0.48 })
      );
      m.visible = false;
      scene.add(m);
      return m;
    });
    const history = [];

    // Pháo hoa / Kim tuyến vàng nổ tung phía sau cầu môn khi ghi bàn
    const confCount = 180;
    const confGeo = new THREE.BufferGeometry();
    const confPos = new Float32Array(confCount * 3);
    const confVel = [];
    const confCol = new Float32Array(confCount * 3);
    const cPalette = [new THREE.Color(0xfbbf24), new THREE.Color(0x10b981), new THREE.Color(0xffffff), new THREE.Color(0xf43f5e)];
    for (let i = 0; i < confCount; i++) {
      confPos[i * 3] = (Math.random() - 0.5) * 8;
      confPos[i * 3 + 1] = 1.5;
      confPos[i * 3 + 2] = -14.2;
      confVel.push({ vx: (Math.random() - 0.5) * 0.28, vy: 0.14 + Math.random() * 0.24, vz: (Math.random() - 0.5) * 0.2 });
      const cc = cPalette[i % cPalette.length];
      confCol[i * 3] = cc.r; confCol[i * 3 + 1] = cc.g; confCol[i * 3 + 2] = cc.b;
    }
    confGeo.setAttribute('position', new THREE.BufferAttribute(confPos, 3));
    confGeo.setAttribute('color', new THREE.BufferAttribute(confCol, 3));
    const confetti = new THREE.Points(confGeo, new THREE.PointsMaterial({ size: 0.28, vertexColors: true }));
    confetti.visible = false;
    scene.add(confetti);

    return {
      ball,
      confetti,
      updateTrail(active) {
        history.unshift(ball.position.clone());
        if (history.length > 15) history.pop();
        trailNodes.forEach((n, i) => {
          if (active && history[i + 1]) {
            n.visible = true;
            n.position.copy(history[i + 1]);
          } else {
            n.visible = false;
          }
        });
      },
      burstConfetti() {
        confetti.visible = true;
        const arr = confetti.geometry.attributes.position.array;
        for (let i = 0; i < confCount; i++) {
          arr[i * 3] += confVel[i].vx;
          arr[i * 3 + 1] += confVel[i].vy;
          arr[i * 3 + 2] += confVel[i].vz;
          confVel[i].vy -= 0.006;
        }
        confetti.geometry.attributes.position.needsUpdate = true;
      }
    };
  }

  /* --------------------------------------------------------------------------
     5. THANH CÔNG CỤ ĐỔI CAMERA 3D & CHẤT LƯỢNG ĐỒ HỌA NGAY TRÊN MÀN HÌNH REPLAY
     -------------------------------------------------------------------------- */
  function inject3DCameraControls() {
    const wrap = document.getElementById('hl3d-canvas-wrap');
    if (!wrap || document.getElementById('ultra3d-cam-bar')) return;
    const bar = document.createElement('div');
    bar.id = 'ultra3d-cam-bar';
    bar.style.cssText = 'position:absolute;top:12px;right:14px;z-index:8;display:flex;gap:5px;flex-wrap:wrap;';
    bar.innerHTML = `
      <button class="btn" id="cam-tv" style="padding:4px 9px;font-size:10.5px;" onclick="switch3DCam('tv')">🎥 Góc TV</button>
      <button class="btn-dark" id="cam-follow" style="padding:4px 9px;font-size:10.5px;" onclick="switch3DCam('follow')">🏃 Sau lưng</button>
      <button class="btn-dark" id="cam-drone" style="padding:4px 9px;font-size:10.5px;" onclick="switch3DCam('drone')">🚁 Flycam</button>
      <button class="btn-gold" id="qual-btn" style="padding:4px 9px;font-size:10.5px;" onclick="toggle3DQuality()">✨ Ultra HD</button>
    `;
    wrap.appendChild(bar);
  }

  window.switch3DCam = function (mode) {
    ultraState.camMode = mode;
    ['tv', 'follow', 'drone'].forEach(m => {
      const b = document.getElementById('cam-' + m);
      if (b) b.className = m === mode ? 'btn' : 'btn-dark';
    });
  };

  window.toggle3DQuality = function () {
    ultraState.quality = ultraState.quality === 'ultra' ? 'balanced' : 'ultra';
    const b = document.getElementById('qual-btn');
    if (b) b.textContent = ultraState.quality === 'ultra' ? '✨ Ultra HD' : '⚡ Mượt 60FPS';
    if (ultraState.lastFnType === 'goal' && ultraState.lastArgs) {
      window.play3DGoalHighlight(ultraState.lastArgs[0], ultraState.lastArgs[1]);
    } else if (ultraState.lastFnType === 'scenario' && ultraState.lastArgs) {
      window.playMultiScenario3D(ultraState.lastArgs[0], ultraState.lastArgs[1]);
    }
  };

  function applySmartCamera(camera, ballPos, strikerPos, t) {
    if (ultraState.camMode === 'follow' && strikerPos) {
      camera.position.lerp(new THREE.Vector3(strikerPos.x * 0.85, 2.75, strikerPos.z + 5.2), 0.12);
      camera.lookAt(ballPos.x * 0.5, 1.35, -14);
    } else if (ultraState.camMode === 'drone') {
      const ang = t * 2.4 - 0.8;
      camera.position.set(Math.sin(ang) * 16, 10.5, -4 + Math.cos(ang) * 16);
      camera.lookAt(0, 1.2, -10);
    } else {
      camera.position.lerp(new THREE.Vector3(ballPos.x * 0.35, 6.4 - Math.min(1, t) * 1.4, 15.8 - Math.min(1, t) * 4.8), 0.1);
      camera.lookAt(ballPos.x * 0.45, 1.35, -9.5);
    }
  }

  function createUltraRenderer(THREE, wrap) {
    const W = wrap.clientWidth || 760, H = wrap.clientHeight || 420;
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(W, H);
    renderer.setPixelRatio(ultraState.quality === 'ultra' ? Math.min(window.devicePixelRatio || 1, 2) : 1);
    if (ultraState.quality === 'ultra') {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    if (THREE.ACESFilmicToneMapping !== undefined) {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
    }
    return { renderer, W, H };
  }

  /* --------------------------------------------------------------------------
     6. GHI ĐÈ NÂNG CẤP HÀM HIGHLIGHT BÀN THẮNG 3D CHÍNH
     -------------------------------------------------------------------------- */
  const origClose3D = window.close3DHighlight;
  window.close3DHighlight = function () {
    cancelAnimationFrame(ultraState.animId);
    if (typeof origClose3D === 'function') origClose3D();
  };

  window.play3DGoalHighlight = function (data, isSlowMo = false) {
    if (!window.THREE) return;
    ultraState.lastFnType = 'goal';
    ultraState.lastArgs = [data, isSlowMo];

    // Đảm bảo khung HTML đã được khởi tạo
    let overlay = document.getElementById('hl3d-overlay');
    if (!overlay) {
      const d = document.createElement('div');
      d.id = 'hl3d-overlay';
      d.innerHTML = `<div class="hl3d-box"><div id="hl3d-canvas-wrap"><div class="hl3d-tv-tag" id="hl3d-tag"></div><div class="hl3d-caption"><div><div style="font-weight:900;color:#fbbf24;font-size:14px;" id="hl3d-title"></div><div style="font-size:11.5px;color:#cbd5e1;" id="hl3d-sub"></div></div><div style="display:flex;gap:6px;"><button class="btn-dark" onclick="replayCurrent3D(true)">🐢 Quay chậm 0.4x</button><button class="btn-gold" onclick="close3DHighlight()">▶️ Tiếp tục</button></div></div></div></div>`;
      document.body.appendChild(d);
      overlay = d;
    }

    if (typeof M !== 'undefined' && M && M.timer && !M.finished) {
      clearInterval(M.timer);
      M._pausedFor3D = true;
    }

    cancelAnimationFrame(ultraState.animId);
    overlay.style.display = 'flex';
    const wrap = document.getElementById('hl3d-canvas-wrap');
    wrap.querySelectorAll('canvas').forEach(c => c.remove());
    inject3DCameraControls();

    document.getElementById('hl3d-tag').textContent = isSlowMo ? '🐢 ULTRA HD SLOW-MO (0.4x)' : '🎥 ULTRA HD 3D GOAL REPLAY';
    document.getElementById('hl3d-title').textContent = `⚽ ${data.scorerName || 'Tiền đạo'} (${data.minute || 45}') — ${data.teamName || 'CLB'}`;
    document.getElementById('hl3d-sub').textContent = `Đồ họa PBR Đổ bóng thời gian thực • Tỷ số: ${data.scoreText || ''}`;

    const { renderer, W, H } = createUltraRenderer(THREE, wrap);
    wrap.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, W / H, 0.1, 220);
    camera.position.set(0, 7, 17);

    const isNight = typeof M !== 'undefined' && M?.task?.type === 'cup';
    const stad = buildUltraStadium(THREE, scene, `${data.teamName || 'PREMIER LEAGUE'} • GOAL BY ${data.scorerName || 'STAR'}`, isNight);
    const fx = createBallAndFX(THREE, scene);

    const attHex = data.attColor || '#ef0107';
    const defHex = data.defColor || '#2563eb';
    const side = Math.random() < 0.5 ? 1 : -1;

    const striker = createUltraPlayer3D(THREE, { jersey: attHex, shorts: '#ffffff', num: 9, skin: 0xf1c27d });
    const winger = createUltraPlayer3D(THREE, { jersey: attHex, shorts: '#ffffff', num: 7, skin: 0x8d5524 });
    const def1 = createUltraPlayer3D(THREE, { jersey: defHex, shorts: '#0f172a', num: 4, skin: 0xe0ac69 });
    const def2 = createUltraPlayer3D(THREE, { jersey: defHex, shorts: '#0f172a', num: 5, skin: 0xc68642 });
    const keeper = createUltraPlayer3D(THREE, { jersey: '#f59e0b', shorts: '#111827', num: 1, isGK: true });

    winger.position.set(side * 7.8, 0, 5.8); winger.rotation.y = Math.PI;
    striker.position.set(-side * 1.5, 0, 6.4); striker.rotation.y = Math.PI;
    def1.position.set(-side * 2.3, 0, 2.8); def1.rotation.y = Math.PI;
    def2.position.set(side * 3.1, 0, 1.5); def2.rotation.y = Math.PI;
    keeper.position.set(0, 0, -13.6);
    scene.add(striker, winger, def1, def2, keeper);

    let t = 0;
    const dt = isSlowMo ? 0.0036 : 0.0082;
    const cornerX = side * 2.95, cornerY = 1.92;

    function renderGoalLoop() {
      t += dt;
      const runPhase = t * 30;
      stad.ledTex.offset.x -= 0.0025;
      stad.crowd.position.y = Math.abs(Math.sin(t * 16)) * 0.15;

      if (t < 0.36) {
        const p = t / 0.36;
        winger.position.z = 5.8 - p * 4.4;
        striker.position.z = 6.4 - p * 6.5;
        striker.position.x = -side * 1.5 + side * p * 1.15;
        def1.position.z = 2.8 - p * 4.3;
        def2.position.z = 1.5 - p * 3.6;

        poseRun(winger, runPhase, 0.85);
        poseRun(striker, runPhase + 1.1, 0.95);
        poseRun(def1, runPhase + 0.4, 0.8);
        poseRun(def2, runPhase + 2.0, 0.78);

        fx.ball.position.x = winger.position.x + (striker.position.x - winger.position.x) * Math.pow(p, 0.86);
        fx.ball.position.z = winger.position.z - 0.5 + (striker.position.z - 0.65 - (winger.position.z - 0.5)) * p;
        fx.ball.position.y = 0.27 + Math.sin(p * Math.PI) * 0.38;
        fx.ball.rotation.x -= 0.25;
        fx.updateTrail(false);
      } else if (t < 0.78) {
        const p = (t - 0.36) / 0.42;
        striker.userData.rightLeg.rotation.x = p < 0.22 ? -1.15 : 1.12;
        striker.userData.leftArm.rotation.z = -0.65;
        striker.userData.rightArm.rotation.z = 0.65;
        striker.userData.torso.rotation.x = -0.16;

        const sx = striker.position.x, sz = striker.position.z - 0.65;
        fx.ball.position.x = sx + (cornerX - sx) * p + Math.sin(p * Math.PI) * side * 0.95;
        fx.ball.position.z = sz + (-14.85 - sz) * p;
        fx.ball.position.y = 0.3 + (cornerY - 0.3) * p + Math.sin(p * Math.PI) * 1.2;
        fx.ball.rotation.x -= 0.42; fx.ball.rotation.y += 0.32;
        fx.updateTrail(true); // Bật vệt sáng đuôi bóng cực căng!

        const dp = Math.min(1, p * 1.28);
        keeper.position.x = side * dp * 2.35;
        keeper.position.y = Math.sin(dp * Math.PI) * 1.18;
        keeper.rotation.z = -side * dp * 1.32;
        keeper.userData.leftArm.rotation.z = -2.6;
        keeper.userData.rightArm.rotation.z = 2.6;
      } else {
        const p = Math.min(1, (t - 0.78) / 0.25);
        stad.netMesh.position.z = -15.1 - Math.sin(p * Math.PI * 3.5) * 0.22;
        fx.ball.position.y = Math.max(0.26, cornerY * (1 - p * 0.85));
        fx.ball.position.z = -15.35;
        fx.updateTrail(false);
        fx.burstConfetti(); // Nổ pháo giấy kim tuyến ăn mừng!

        striker.rotation.y = 0;
        striker.position.z += 0.045;
        striker.position.x += side * 0.03;
        poseRun(striker, runPhase, 0.55);
        striker.userData.leftArm.rotation.x = -2.75;
        striker.userData.rightArm.rotation.x = -2.75;
      }

      applySmartCamera(camera, fx.ball.position, striker.position, t);
      renderer.render(scene, camera);
      if (t < 1.15) ultraState.animId = requestAnimationFrame(renderGoalLoop);
    }
    renderGoalLoop();
  };

  window.replayCurrent3D = function (slow = true) {
    if (ultraState.lastArgs && ultraState.lastFnType === 'goal') {
      window.play3DGoalHighlight(ultraState.lastArgs[0], slow);
    } else if (ultraState.lastArgs && ultraState.lastFnType === 'scenario') {
      window.playMultiScenario3D(ultraState.lastArgs[0], ultraState.lastArgs[1]);
    }
  };

  /* --------------------------------------------------------------------------
     7. NÂNG CẤP LUÔN CẢ 4 KỊCH BẢN ĐẶC BIỆT LÊN CHUẨN ULTRA HD PBR
     -------------------------------------------------------------------------- */
  window.playMultiScenario3D = function (scenarioType, meta = {}) {
    if (!window.THREE) return;
    ultraState.lastFnType = 'scenario';
    ultraState.lastArgs = [scenarioType, meta];

    let ov = document.getElementById('hl3d-overlay');
    if (!ov) {
      window.play3DGoalHighlight({ scorerName: meta.actor || 'Ngôi sao', minute: meta.minute || 45, teamName: 'CLB' }, false);
      window.close3DHighlight();
      ov = document.getElementById('hl3d-overlay');
    }
    if (!ov) return;

    if (typeof M !== 'undefined' && M && M.timer && !M.finished) {
      clearInterval(M.timer);
      M._pausedFor3D = true;
    }
    cancelAnimationFrame(ultraState.animId);
    const wrap = document.getElementById('hl3d-canvas-wrap');
    wrap.querySelectorAll('canvas').forEach(c => c.remove());
    ov.style.display = 'flex';
    inject3DCameraControls();

    const titles = {
      freekick: ['🎯 ULTRA HD: SIÊU PHẨM ĐÁ PHẠT HÀNG RÀO!', `${meta.actor || 'Chuyên gia sút phạt'} cứa lòng xoáy qua hàng rào 5 người!`],
      penalty_fpv: ['🥅 ULTRA HD: GÓC NHÌN THỨ NHẤT PENALTY 11M!', `${meta.actor || 'Chân sút 11m'} bước lên chấm phạt đền cân não!`],
      corner_header: ['🚩 ULTRA HD: KHÔNG CHIẾN PHẠT GÓC DŨNG MÃNH!', `${meta.actor || 'Trung vệ thép'} bật nhảy đè mặt hậu vệ đánh đầu tung lưới!`],
      gk_save: ['🧤 ULTRA HD: SIÊU CỨU THUA 1-ĐỐI-1 XUẤT THẦN!', `Thủ môn bay người hết cỡ đẩy bóng qua xà ngang!`]
    };
    const [t1, t2] = titles[scenarioType] || titles.freekick;
    document.getElementById('hl3d-tag').textContent = '✨ NEXT-GEN PBR 3D ENGINE';
    document.getElementById('hl3d-title').textContent = t1;
    document.getElementById('hl3d-sub').textContent = t2;

    const { renderer, W, H } = createUltraRenderer(THREE, wrap);
    wrap.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, W / H, 0.1, 220);
    const isNight = meta.isNight ?? true;
    const stad = buildUltraStadium(THREE, scene, t1, isNight);
    const fx = createBallAndFX(THREE, scene);

    const attHex = meta.attColor || (typeof myClub === 'function' && S ? myClub().c1 : '#ef0107');
    const defHex = meta.defColor || '#2563eb';
    const keeper = createUltraPlayer3D(THREE, { jersey: '#eab308', shorts: '#111827', num: 1, isGK: true });
    keeper.position.set(0, 0, -13.6);
    scene.add(keeper);

    let shooter = null, wall = [], headerer = null, marker = null;

    if (scenarioType === 'freekick') {
      shooter = createUltraPlayer3D(THREE, { jersey: attHex, shorts: '#ffffff', num: 10 });
      shooter.position.set(-2.2, 0, 5.2); shooter.rotation.y = Math.PI;
      scene.add(shooter);
      for (let i = 0; i < 5; i++) {
        const w = createUltraPlayer3D(THREE, { jersey: defHex, shorts: '#0f172a', num: i + 2 });
        w.position.set(-2.1 + i * 0.64, 0, -3.2);
        scene.add(w); wall.push(w);
      }
      fx.ball.position.set(-1.6, 0.27, 3.2);
      camera.position.set(-2.7, 3.5, 10.4);
    } else if (scenarioType === 'penalty_fpv') {
      fx.ball.position.set(0, 0.27, -6.5);
      camera.position.set(0, 1.92, -4.0);
    } else if (scenarioType === 'corner_header') {
      const crosser = createUltraPlayer3D(THREE, { jersey: attHex, shorts: '#ffffff', num: 11 });
      crosser.position.set(14.5, 0, -13.5); crosser.rotation.y = -Math.PI / 2;
      headerer = createUltraPlayer3D(THREE, { jersey: attHex, shorts: '#ffffff', num: 4 });
      headerer.position.set(-0.8, 0, -4.8); headerer.rotation.y = Math.PI;
      marker = createUltraPlayer3D(THREE, { jersey: defHex, shorts: '#0f172a', num: 6 });
      marker.position.set(-0.2, 0, -5.5); marker.rotation.y = Math.PI;
      scene.add(crosser, headerer, marker);
      fx.ball.position.set(14.0, 0.27, -13.5);
      camera.position.set(7.5, 6.5, 4.8);
    } else {
      shooter = createUltraPlayer3D(THREE, { jersey: defHex, shorts: '#ffffff', num: 9 });
      shooter.position.set(0.8, 0, 2.5); shooter.rotation.y = Math.PI;
      scene.add(shooter);
      fx.ball.position.set(0.8, 0.27, 1.8);
      camera.position.set(-3.8, 4.4, 8.8);
    }

    let t = 0;
    function loopUltraScenario() {
      t += 0.0082;
      stad.ledTex.offset.x -= 0.0025;
      stad.crowd.position.y = Math.abs(Math.sin(t * 15)) * 0.14;

      if (scenarioType === 'freekick') {
        if (t < 0.28) {
          const p = t / 0.28;
          shooter.position.z = 5.2 - p * 1.8; shooter.position.x = -2.2 + p * 0.5;
          poseRun(shooter, t * 32, 0.8);
        } else {
          const p = Math.min(1, (t - 0.28) / 0.62);
          shooter.userData.rightLeg.rotation.x = 1.1;
          const jump = Math.max(0, Math.sin(Math.min(1, p * 1.5) * Math.PI)) * 0.98;
          wall.forEach(w => { w.position.y = jump; });
          fx.ball.position.z = 3.2 + (-14.85 - 3.2) * p;
          fx.ball.position.x = -1.6 + (3.0 - -1.6) * p - Math.sin(p * Math.PI) * 2.2;
          fx.ball.position.y = 0.27 + 2.1 * Math.sin(p * Math.PI * 0.86);
          fx.ball.rotation.y += 0.38;
          fx.updateTrail(p < 0.96);
          keeper.position.x = p * 2.25; keeper.position.y = Math.sin(p * Math.PI) * 0.98; keeper.rotation.z = -p * 1.18;
          if (p >= 0.96) { stad.netMesh.position.z = -15.1 - Math.sin(t * 35) * 0.18; fx.burstConfetti(); }
        }
        if (ultraState.camMode === 'drone') applySmartCamera(camera, fx.ball.position, shooter.position, t);
        else camera.lookAt(fx.ball.position.x * 0.5, 1.55, -9.5);
      } else if (scenarioType === 'penalty_fpv') {
        if (t < 0.32) {
          const p = t / 0.32;
          camera.position.z = -4.0 - p * 1.85;
          camera.position.y = 1.92 + Math.sin(p * 18) * 0.07;
          keeper.position.x = Math.sin(t * 22) * 0.45;
        } else {
          const p = Math.min(1, (t - 0.32) / 0.5);
          fx.ball.position.z = -6.5 + (-14.9 - -6.5) * p;
          fx.ball.position.x = -3.05 * p;
          fx.ball.position.y = 0.27 + 1.95 * p + Math.sin(p * Math.PI) * 0.35;
          fx.updateTrail(p < 0.95);
          keeper.position.x = p * 2.5; keeper.rotation.z = -p * 1.3;
          if (p >= 0.95) { stad.netMesh.position.z = -15.1 - Math.sin(t * 35) * 0.2; fx.burstConfetti(); }
        }
        camera.lookAt(fx.ball.position.x * 0.45, 1.45, -14);
      } else if (scenarioType === 'corner_header') {
        if (t < 0.52) {
          const p = t / 0.52;
          fx.ball.position.x = 14.0 + (-0.6 - 14.0) * p;
          fx.ball.position.z = -13.5 + (-6.8 - -13.5) * p + Math.sin(p * Math.PI) * 2.2;
          fx.ball.position.y = 0.27 + Math.sin(p * Math.PI) * 4.2 + p * 2.2;
          fx.updateTrail(true);
          headerer.position.z = -4.8 - p * 1.9; marker.position.z = -5.5 - p * 1.3;
          if (p > 0.65) {
            headerer.position.y = Math.sin(((p - 0.65) / 0.35) * Math.PI * 0.5) * 1.4;
            marker.position.y = headerer.position.y * 0.68;
          }
        } else {
          const p = Math.min(1, (t - 0.52) / 0.42);
          headerer.position.y = Math.max(0, 1.4 * (1 - p * 1.2));
          fx.ball.position.x = -0.6 + (-2.75 - -0.6) * p;
          fx.ball.position.z = -6.8 + (-14.85 - -6.8) * p;
          fx.ball.position.y = Math.abs(Math.cos(p * Math.PI * 1.15)) * 2.4;
          fx.updateTrail(p < 0.95);
          keeper.position.x = -p * 1.85;
          if (p >= 0.95) { stad.netMesh.position.z = -15.1 - Math.sin(t * 35) * 0.18; fx.burstConfetti(); }
        }
        camera.lookAt(0, 1.75, -9.5);
      } else {
        if (t < 0.42) {
          const p = t / 0.42;
          shooter.position.z = 2.5 - p * 5.8; fx.ball.position.z = 1.8 - p * 5.8;
          poseRun(shooter, t * 30, 0.85);
          keeper.position.z = -13.6 + p * 4.2;
        } else if (t < 0.68) {
          const p = (t - 0.42) / 0.26;
          shooter.userData.rightLeg.rotation.x = 1.05;
          fx.ball.position.z = -4.0 + (-9.4 - -4.0) * p;
          fx.ball.position.x = 0.8 - p * 1.6;
          fx.ball.position.y = 0.3 + p * 1.55;
          fx.updateTrail(true);
          keeper.position.x = -p * 0.95; keeper.position.y = p * 0.85;
          keeper.userData.rightArm.rotation.z = 2.75;
        } else {
          const p = (t - 0.68) / 0.42;
          fx.ball.position.x = -0.8 - p * 4.6;
          fx.ball.position.y = 1.85 + p * 4.3;
          fx.ball.position.z = -9.4 - p * 6.5;
          fx.updateTrail(true);
        }
        camera.lookAt(0, 1.5, -8);
      }

      renderer.render(scene, camera);
      if (t < 1.14) ultraState.animId = requestAnimationFrame(loopUltraScenario);
    }
    loopUltraScenario();
  };
})();