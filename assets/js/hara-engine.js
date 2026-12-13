function initVillageWorld(config) {
  const loggedUser = getActiveDisplayName();
  document.getElementById('village-usd').innerText = `$${getDollarBalance().toFixed(2)}`;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(config.skyColor || 0x1a1510);
  scene.fog = new THREE.FogExp2(config.skyColor || 0x1a1510, 0.0026);

  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.5, 520);
  camera.position.set(0, 58, 86);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  document.getElementById('hara-canvas').appendChild(renderer.domElement);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI / 2.1;
  controls.minDistance = 16;
  controls.maxDistance = 190;

  scene.add(new THREE.AmbientLight(0xffeedd, 0.88));
  const sun = new THREE.DirectionalLight(0xffe4b5, 0.95);
  sun.position.set(70, 130, 60);
  scene.add(sun);

  const VILLAGE_RADIUS = 115;
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(VILLAGE_RADIUS, 72),
    new THREE.MeshLambertMaterial({ color: 0xd9b991 })
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  const wallRing = new THREE.Mesh(
    new THREE.TorusGeometry(VILLAGE_RADIUS, 1.3, 8, 84),
    new THREE.MeshLambertMaterial({ color: 0x7c5332 })
  );
  wallRing.rotation.x = Math.PI / 2;
  wallRing.position.y = 1.1;
  scene.add(wallRing);

  for (let a = 0; a < Math.PI * 2; a += 0.14) {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.55, 3.2, 8),
      new THREE.MeshLambertMaterial({ color: 0x5c3a21 })
    );
    post.position.set(Math.cos(a) * VILLAGE_RADIUS, 1.6, Math.sin(a) * VILLAGE_RADIUS);
    scene.add(post);
  }

  const plazaOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(17, 17.4, 0.25, 48),
    new THREE.MeshLambertMaterial({ color: 0xc8a378 })
  );
  plazaOuter.position.y = 0.12;
  scene.add(plazaOuter);

  const plazaRing = new THREE.Mesh(
    new THREE.RingGeometry(16.6, 17.2, 48),
    new THREE.MeshBasicMaterial({ color: 0x5c4738, side: THREE.DoubleSide })
  );
  plazaRing.rotation.x = -Math.PI / 2;
  plazaRing.position.y = 0.26;
  scene.add(plazaRing);

  const towerGroup = new THREE.Group();
  const towerBase = new THREE.Mesh(
    new THREE.CylinderGeometry(3.2, 4.2, 16, 12),
    new THREE.MeshLambertMaterial({ color: 0x262626 })
  );
  towerBase.position.y = 8;
  towerGroup.add(towerBase);

  const towerMid = new THREE.Mesh(
    new THREE.CylinderGeometry(2.0, 3.0, 10, 12),
    new THREE.MeshLambertMaterial({ color: 0x333333 })
  );
  towerMid.position.y = 21;
  towerGroup.add(towerMid);

  const towerSpire = new THREE.Mesh(
    new THREE.ConeGeometry(1.5, 8, 12),
    new THREE.MeshLambertMaterial({ color: 0xd4af37 })
  );
  towerSpire.position.y = 30;
  towerGroup.add(towerSpire);

  [6, 12, 18, 24].forEach(hy => {
    const belt = new THREE.Mesh(
      new THREE.TorusGeometry(3.4 - hy * 0.06, 0.14, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xd4af37 })
    );
    belt.rotation.x = Math.PI / 2;
    belt.position.y = hy;
    towerGroup.add(belt);
  });
  scene.add(towerGroup);

  const mainRoad = new THREE.Mesh(
    new THREE.PlaneGeometry(7.5, VILLAGE_RADIUS - 16),
    new THREE.MeshLambertMaterial({ color: 0x3d3228 })
  );
  mainRoad.rotation.x = -Math.PI / 2;
  mainRoad.position.set(0, 0.08, (VILLAGE_RADIUS + 16) / 2);
  scene.add(mainRoad);

  const labelCanvas = document.createElement('canvas');
  labelCanvas.width = 420; labelCanvas.height = 84;
  const lctx = labelCanvas.getContext('2d');
  lctx.fillStyle = "rgba(25, 20, 15, 0.9)";
  lctx.beginPath(); lctx.roundRect(10, 10, 400, 64, 18); lctx.fill();
  lctx.lineWidth = 4; lctx.strokeStyle = "#d4af37"; lctx.stroke();
  lctx.fillStyle = "#fcd34d"; lctx.font = "bold 28px Cairo, sans-serif";
  lctx.textAlign = "center"; lctx.textBaseline = "middle";
  lctx.fillText(config.villageName, 210, 44);
  const labelSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(labelCanvas), transparent: true }));
  labelSprite.scale.set(22, 4.5, 1);
  labelSprite.position.set(0, 36, 0);
  scene.add(labelSprite);

  function createVillageMan() {
    const man = new THREE.Group();
    const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 2.1, 16), new THREE.MeshLambertMaterial({ color: 0xffffff }));
    robe.position.y = 1.15; man.add(robe);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 16), new THREE.MeshLambertMaterial({ color: 0xfde68a }));
    head.position.y = 2.55; man.add(head);
    const turban = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.14, 10, 20), new THREE.MeshLambertMaterial({ color: 0xd4af37 }));
    turban.rotation.x = Math.PI / 2; turban.position.y = 2.8; man.add(turban);
    return man;
  }

  const villageMan = createVillageMan();
  villageMan.position.set(0, 0.25, 24);
  scene.add(villageMan);

  const touchRing = new THREE.Mesh(
    new THREE.RingGeometry(0.8, 1.2, 24),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
  );
  touchRing.rotation.x = -Math.PI / 2;
  touchRing.position.y = 0.28;
  touchRing.visible = false;
  scene.add(touchRing);

  let targetManPos = null;
  window.moveVillageManStep = function(dx, dz) {
    targetManPos = null;
    touchRing.visible = false;
    villageMan.position.x = Math.max(-95, Math.min(95, villageMan.position.x + dx));
    villageMan.position.z = Math.max(-95, Math.min(95, villageMan.position.z + dz));
  };

  window.addEventListener('keydown', (e) => {
    if (document.activeElement.tagName === 'INPUT') return;
    if (e.key === 'ArrowUp' || e.key === 'w') moveVillageManStep(0, -3);
    if (e.key === 'ArrowDown' || e.key === 's') moveVillageManStep(0, 3);
    if (e.key === 'ArrowLeft' || e.key === 'a') moveVillageManStep(-3, 0);
    if (e.key === 'ArrowRight' || e.key === 'd') moveVillageManStep(3, 0);
  });

  const housesGroup = new THREE.Group();
  scene.add(housesGroup);
  let clickableMeshes = [];

  function rebuildVillageHouses(liveCitizens = []) {
    while (housesGroup.children.length > 0) {
      housesGroup.remove(housesGroup.children[0]);
    }
    clickableMeshes = [];

    // ترتيب البيوت بحيث تظهر البيوت ذات الطوابق والتحديثات الكثيرة في الحلقات الأقرب للمركز!
    const houses = liveCitizens
      .filter(c => c.village === config.villageName)
      .sort((a, b) => {
        const scoreA = (a.extraFloors || 0) * 100 + (a.upgradesCount || 0) * 20 + (a.points || 0);
        const scoreB = (b.extraFloors || 0) * 100 + (b.upgradesCount || 0) * 20 + (b.points || 0);
        return scoreB - scoreA;
      });

    document.getElementById('village-stats').innerText = `🏛️ ${houses.length} بيت حقيقي • 🟢 ${houses.filter(h => h.online).length} متصل`;

    const listBox = document.getElementById('online-neighbors-list');
    if (houses.length === 0) {
      listBox.innerHTML = `
        <div class="text-center py-8 px-2 text-slate-400 leading-relaxed">
          <span class="text-3xl block mb-2">🏗️</span>
          لا توجد بيوت مبنية في <strong>${config.villageName}</strong> بعد.<br/>
          تابع وعلّق على الريلز ليُبنى أول بيت هنا تلقائياً!
        </div>`;
    } else {
      listBox.innerHTML = houses.map((p, idx) => `
        <div class="glass-card rounded-xl p-2.5 flex items-center justify-between">
          <div>
            <p class="font-bold text-white flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full ${p.online ? 'bg-emerald-400 online-dot' : 'bg-slate-500'} inline-block"></span>
              ${p.username}
              ${(p.extraFloors > 0) ? `<span class="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">🏢 ${1 + p.extraFloors} طوابق</span>` : ''}
            </p>
            <p class="text-[10px] text-slate-400">بيت رقم #${p.id} ${idx < 3 && (p.extraFloors > 0 || p.upgradesCount > 0) ? '• ⭐ قرب المركز' : ''}</p>
          </div>
          <a href="../../house.html?user=${encodeURIComponent(p.username)}" class="px-2.5 py-1 rounded-lg gold-gradient text-slate-950 font-black text-[10px]">دخول البيت 🚪</a>
        </div>
      `).join('');
    }

    let ringIdx = 0;
    let angleCursor = 0;
    houses.forEach((house) => {
      let radius = 23 + ringIdx * 6.0;
      let stepAngle = 5.4 / radius;
      angleCursor += stepAngle;

      if (angleCursor >= Math.PI * 2) {
        angleCursor = 0;
        ringIdx++;
        radius = 23 + ringIdx * 6.0;
      }

      let hx = Math.cos(angleCursor) * radius;
      let hz = Math.sin(angleCursor) * radius;

      if (hz > 14 && Math.abs(hx) < 7.0) {
        angleCursor += stepAngle * 2;
        hx = Math.cos(angleCursor) * radius;
        hz = Math.sin(angleCursor) * radius;
      }

      house.x = hx;
      house.z = hz;

      const hGroup = createFairHadramiHouse(
        house.extraFloors || 0,
        house.online,
        house.username,
        house.upgradesCount || 0,
        house.flag || null
      );
      hGroup.position.set(hx, 0, hz);
      hGroup.lookAt(0, 0, 0);
      housesGroup.add(hGroup);

      const hitHeight = (1 + (house.extraFloors || 0)) * 1.65 + 2.0;
      const hitBox = new THREE.Mesh(
        new THREE.BoxGeometry(3.8, hitHeight, 3.8),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitBox.position.set(hx, hitHeight / 2, hz);
      hitBox.userData = { house };
      housesGroup.add(hitBox);
      clickableMeshes.push(hitBox);
    });
  }

  if (typeof listenToVerifiedHouses === 'function') {
    listenToVerifiedHouses((liveList) => {
      rebuildVillageHouses(liveList);
    });
  } else {
    rebuildVillageHouses([]);
  }

  const marker = new THREE.Mesh(
    new THREE.RingGeometry(2.5, 3.2, 32),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
  );
  marker.rotation.x = -Math.PI / 2;
  marker.position.y = 0.25;
  marker.visible = false;
  scene.add(marker);

  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  let downPos = { x: 0, y: 0 };

  renderer.domElement.addEventListener('pointerdown', e => { downPos = { x: e.clientX, y: e.clientY }; });
  renderer.domElement.addEventListener('pointerup', e => {
    if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 8) return;
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);

    const houseHits = raycaster.intersectObjects(clickableMeshes);
    if (houseHits.length > 0) {
      const house = houseHits[0].object.userData.house;
      marker.position.set(house.x, 0.25, house.z);
      marker.visible = true;
      targetManPos = new THREE.Vector3(house.x > 0 ? house.x - 2.8 : house.x + 2.8, 0.25, house.z);
      document.getElementById('sel-house-owner').innerText = house.username;
      document.getElementById('sel-house-meta').innerText = `بيت رقم #${house.id} • ${1 + (house.extraFloors || 0)} طابق • ${config.villageName}`;
      document.getElementById('sel-house-enter').href = `../../house.html?user=${encodeURIComponent(house.username)}`;
      document.getElementById('hara-house-card').classList.remove('hidden');
      return;
    }

    const groundHits = raycaster.intersectObject(ground);
    if (groundHits.length > 0) {
      const pt = groundHits[0].point;
      targetManPos = new THREE.Vector3(pt.x, 0.25, pt.z);
      touchRing.position.set(pt.x, 0.28, pt.z);
      touchRing.visible = true;
    }
  });

  const chatRoomId = `village_${config.prefix}`;
  if (typeof listenToRealtimeChat === 'function') {
    listenToRealtimeChat(chatRoomId, (msg) => {
      const box = document.getElementById('hara-chat-box');
      box.innerHTML += `<div class="bg-slate-800/90 rounded-xl p-2"><strong class="text-amber-300">${msg.sender}:</strong> ${msg.text}</div>`;
      box.scrollTop = box.scrollHeight;
    });
  }

  window.sendHaraChat = function() {
    const inp = document.getElementById('hara-chat-input');
    const txt = inp.value.trim();
    if (!txt) return;
    if (typeof sendRealtimeChat === 'function' && db) {
      sendRealtimeChat(chatRoomId, loggedUser, txt);
    }
    inp.value = '';
  };

  let stepAnim = 0;
  function animate() {
    requestAnimationFrame(animate);
    if (targetManPos) {
      if (villageMan.position.distanceTo(targetManPos) > 0.25) {
        villageMan.position.lerp(targetManPos, 0.07);
        stepAnim += 0.25;
        villageMan.position.y = 0.25 + Math.abs(Math.sin(stepAnim)) * 0.2;
      } else {
        villageMan.position.copy(targetManPos);
        villageMan.position.y = 0.25;
        targetManPos = null;
        touchRing.visible = false;
      }
    }
    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}
