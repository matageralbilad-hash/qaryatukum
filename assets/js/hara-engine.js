// =========================================================
// محرك القرى المشترك (نسخة حقيقية 100% — بدون أي بيوت تجريبية)
// =========================================================

function initVillageWorld(config) {
  const loggedUser = getActiveDisplayName();
  document.getElementById('village-usd').innerText = `$${getDollarBalance().toFixed(2)}`;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(config.skyColor || 0x090d16);
  scene.fog = new THREE.FogExp2(config.skyColor || 0x090d16, 0.0042);

  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.5, 450);
  camera.position.set(0, 42, 65);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  document.getElementById('hara-canvas').appendChild(renderer.domElement);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI / 2.1;

  scene.add(new THREE.AmbientLight(0xffeedd, 0.78));
  const sun = new THREE.DirectionalLight(0xffe4b5, 0.95);
  sun.position.set(60, 110, 50);
  scene.add(sun);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    new THREE.MeshLambertMaterial({ color: 0xc8a47e })
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  const roadMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
  const mainRoad = new THREE.Mesh(new THREE.PlaneGeometry(10, 230), roadMat);
  mainRoad.rotation.x = -Math.PI / 2;
  mainRoad.position.y = 0.04;
  scene.add(mainRoad);

  // مجسم الرجل الذي يتجول في القرية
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
  villageMan.position.set(0, 0, 35);
  scene.add(villageMan);

  const touchRing = new THREE.Mesh(
    new THREE.RingGeometry(0.8, 1.2, 24),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
  );
  touchRing.rotation.x = -Math.PI / 2;
  touchRing.position.y = 0.08;
  touchRing.visible = false;
  scene.add(touchRing);

  let targetManPos = null;
  window.moveVillageManStep = function(dx, dz) {
    targetManPos = null;
    touchRing.visible = false;
    villageMan.position.x = Math.max(-100, Math.min(100, villageMan.position.x + dx));
    villageMan.position.z = Math.max(-100, Math.min(100, villageMan.position.z + dz));
  };

  window.addEventListener('keydown', (e) => {
    if (document.activeElement.tagName === 'INPUT') return;
    if (e.key === 'ArrowUp' || e.key === 'w') moveVillageManStep(0, -3);
    if (e.key === 'ArrowDown' || e.key === 's') moveVillageManStep(0, 3);
    if (e.key === 'ArrowLeft' || e.key === 'a') moveVillageManStep(-3, 0);
    if (e.key === 'ArrowRight' || e.key === 'd') moveVillageManStep(3, 0);
  });

  // مجموعة البيوت الحقيقية فقط من Firebase
  const housesGroup = new THREE.Group();
  scene.add(housesGroup);
  let clickableMeshes = [];

  function rebuildVillageHouses(liveCitizens = []) {
    while (housesGroup.children.length > 0) {
      housesGroup.remove(housesGroup.children[0]);
    }
    clickableMeshes = [];

    // تصفية المواطنين الحقيقيين التابعين لهذه القرية فقط
    const houses = liveCitizens.filter(c => c.village === config.villageName);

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
      listBox.innerHTML = houses.map(p => `
        <div class="glass-card rounded-xl p-2.5 flex items-center justify-between">
          <div>
            <p class="font-bold text-white flex items-center gap-1.5">
              <span class="w-2 h-2 rounded-full ${p.online ? 'bg-emerald-400 online-dot' : 'bg-slate-500'} inline-block"></span>
              ${p.username}
            </p>
            <p class="text-[10px] text-slate-400">بيت رقم #${p.id}</p>
          </div>
          <a href="../../house.html?user=${encodeURIComponent(p.username)}" class="px-2.5 py-1 rounded-lg gold-gradient text-slate-950 font-black text-[10px]">دخول البيت 🚪</a>
        </div>
      `).join('');
    }

    const colsPerSide = 6;
    houses.forEach((house, idx) => {
      const side = idx % 2 === 0 ? 1 : -1;
      const localIdx = Math.floor(idx / 2);
      const col = localIdx % colsPerSide;
      const row = Math.floor(localIdx / colsPerSide);

      const x = side * (11 + col * 6.5);
      const z = -42 + row * 7.2;

      house.x = x;
      house.z = z;

      const hGroup = createFairHadramiHouse(house.extraFloors || 0, house.online);
      hGroup.position.set(x, 0, z);
      housesGroup.add(hGroup);

      const hitBox = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 5.2, 3.4),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitBox.position.set(x, 2.5, z);
      hitBox.userData = { house };
      housesGroup.add(hitBox);
      clickableMeshes.push(hitBox);
    });
  }

  // الاستماع اللحظي لقاعدة بيانات Firebase
  if (typeof listenToVerifiedHouses === 'function') {
    listenToVerifiedHouses((liveList) => {
      rebuildVillageHouses(liveList);
    });
  } else {
    rebuildVillageHouses([]);
  }

  const marker = new THREE.Mesh(
    new THREE.RingGeometry(2.3, 3.0, 32),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
  );
  marker.rotation.x = -Math.PI / 2;
  marker.position.y = 0.12;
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
      marker.position.set(house.x, 0.12, house.z);
      marker.visible = true;
      targetManPos = new THREE.Vector3(house.x > 0 ? house.x - 3 : house.x + 3, 0, house.z);
      document.getElementById('sel-house-owner').innerText = house.username;
      document.getElementById('sel-house-meta').innerText = `بيت رقم #${house.id} • ${config.villageName}`;
      document.getElementById('sel-house-enter').href = `../../house.html?user=${encodeURIComponent(house.username)}`;
      document.getElementById('hara-house-card').classList.remove('hidden');
      return;
    }

    const groundHits = raycaster.intersectObject(ground);
    if (groundHits.length > 0) {
      const pt = groundHits[0].point;
      targetManPos = new THREE.Vector3(pt.x, 0, pt.z);
      touchRing.position.set(pt.x, 0.08, pt.z);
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
        villageMan.position.y = Math.abs(Math.sin(stepAnim)) * 0.2;
      } else {
        villageMan.position.copy(targetManPos);
        villageMan.position.y = 0;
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
