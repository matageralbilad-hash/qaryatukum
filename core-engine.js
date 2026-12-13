const VILLAGES_LIST = [
  { id: "alnusoor", name: "قرية النسور", icon: "👑", file: "zones/harat/harat-alnusoor.html", desc: "قرية النخبة والمجالس العامرة", locked: false },
  { id: "alsuqoor", name: "قرية الصقور", icon: "🦅", file: "zones/harat/harat-alsuqoor.html", desc: "قرية التحدي والهمم العالية", locked: false },
  { id: "allahab", name: "قرية اللهب", icon: "🔥", file: "zones/harat/harat-allahab.html", desc: "القرية المتصدرة في النشاط والتفاعل", locked: false },
  { id: "alamaliqa", name: "قرية العمالقة", icon: "⚡", file: "zones/harat/harat-4.html", desc: "قرية أصحاب الإنجازات الكبيرة", locked: false },
  { id: "altafaul", name: "قرية التفاعل", icon: "🔒", file: "zones/harat/harat-5.html", desc: "مغلقة حالياً حتى مسابقة الافتتاح", locked: true }
];

let LIVE_CITIZENS = [];

function getVillageFileByName(villageName) {
  const found = VILLAGES_LIST.find(v => v.name === villageName);
  return found ? found.file : "zones/harat/harat-allahab.html";
}

function getLoggedUser() {
  return localStorage.getItem('qaryatkom_user') || null;
}

function getActiveDisplayName() {
  const saved = getLoggedUser();
  if (saved) return saved;
  let guestId = sessionStorage.getItem('qaryatkom_guest_name');
  if (!guestId) {
    guestId = 'ضيف #' + Math.floor(1000 + Math.random() * 9000);
    sessionStorage.setItem('qaryatkom_guest_name', guestId);
  }
  return guestId;
}

function isGuestUser() {
  return !getLoggedUser();
}

function buildCustomManMesh(avatarStyle) {
  const style = avatarStyle || { robeColor: "#ffffff", turbanColor: "#d4af37", bishtColor: null };
  const man = new THREE.Group();

  const robe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.65, 2.1, 16),
    new THREE.MeshLambertMaterial({ color: style.robeColor || "#ffffff" })
  );
  robe.position.y = 1.25;
  man.add(robe);

  if (style.bishtColor) {
    const bisht = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.72, 1.95, 16, 1, false, 0.35, Math.PI * 1.78),
      new THREE.MeshLambertMaterial({ color: style.bishtColor, side: THREE.DoubleSide })
    );
    bisht.position.y = 1.22;
    man.add(bisht);

    const goldCollar = new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.05, 8, 20),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    goldCollar.rotation.x = Math.PI / 2;
    goldCollar.position.y = 2.18;
    man.add(goldCollar);
  }

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 16, 16),
    new THREE.MeshLambertMaterial({ color: 0xfde68a })
  );
  head.position.y = 2.65;
  man.add(head);

  const turban = new THREE.Mesh(
    new THREE.TorusGeometry(0.36, 0.14, 10, 20),
    new THREE.MeshLambertMaterial({ color: style.turbanColor || "#d4af37" })
  );
  turban.rotation.x = Math.PI / 2;
  turban.position.y = 2.9;
  man.add(turban);

  return man;
}

function createFairHadramiHouse(extraFloors = 0, isOnline = false, username = "", upgradesCount = 0, flagObj = null, likesCount = 0) {
  const group = new THREE.Group();
  const floors = Math.max(1, 1 + Number(extraFloors || 0));
  const isVipTower = floors >= 3 || upgradesCount >= 4;

  const width = 3.2;
  const floorHeight = 1.65;
  const totalHeight = floors * floorHeight + 0.8;

  const mudMat = new THREE.MeshLambertMaterial({ color: isVipTower ? 0xc2986b : 0xcfa97e });
  const roofFloorMat = new THREE.MeshLambertMaterial({ color: 0xe6cfa8 });
  const windowMat = new THREE.MeshLambertMaterial({ color: 0x472410 });
  const merlonMat = new THREE.MeshLambertMaterial({ color: 0xd9b88f });

  const body = new THREE.Mesh(new THREE.BoxGeometry(width, totalHeight, width), mudMat);
  body.position.y = totalHeight / 2;
  group.add(body);

  const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(width - 0.25, 0.14, width - 0.25), roofFloorMat);
  roofSlab.position.y = totalHeight + 0.04;
  group.add(roofSlab);

  const merlonGeo = new THREE.BoxGeometry(0.42, 0.45, 0.34);
  const edgeOffset = width / 2 - 0.17;
  [-1.25, -0.42, 0.42, 1.25].forEach(p => {
    const mFront = new THREE.Mesh(merlonGeo, merlonMat);
    mFront.position.set(p, totalHeight + 0.22, edgeOffset);
    group.add(mFront);

    const mBack = new THREE.Mesh(merlonGeo, merlonMat);
    mBack.position.set(p, totalHeight + 0.22, -edgeOffset);
    group.add(mBack);

    const mLeft = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.45, 0.42), merlonMat);
    mLeft.position.set(-edgeOffset, totalHeight + 0.22, p);
    group.add(mLeft);

    const mRight = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.45, 0.42), merlonMat);
    mRight.position.set(edgeOffset, totalHeight + 0.22, p);
    group.add(mRight);
  });

  for (let f = 0; f < floors; f++) {
    const wy = 1.05 + f * floorHeight;
    [-0.75, 0.75].forEach(wx => {
      const wFront = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.62, 0.1), windowMat);
      wFront.position.set(wx, wy, width / 2 + 0.02);
      group.add(wFront);

      const wBack = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.62, 0.1), windowMat);
      wBack.position.set(wx, wy, -width / 2 - 0.02);
      group.add(wBack);

      const wLeft = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.62, 0.48), windowMat);
      wLeft.position.set(-width / 2 - 0.02, wy, wx);
      group.add(wLeft);

      const wRight = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.62, 0.48), windowMat);
      wRight.position.set(width / 2 + 0.02, wy, wx);
      group.add(wRight);
    });

    if (f > 0) {
      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.08, 0.12, width + 0.08),
        new THREE.MeshLambertMaterial({ color: isVipTower ? 0xd4af37 : 0xefe3ce })
      );
      trim.position.y = f * floorHeight + 0.25;
      group.add(trim);
    }
  }

  const door = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.15, 0.12), windowMat);
  door.position.set(0, 0.58, width / 2 + 0.03);
  group.add(door);

  if (username) {
    const nameCanvas = document.createElement('canvas');
    nameCanvas.width = 280;
    nameCanvas.height = 84;
    const ctx = nameCanvas.getContext('2d');
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.roundRect(6, 6, 268, 72, 26);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#cbd5e1";
    ctx.stroke();
    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 22px Cairo, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const cleanTxt = username.length > 13 ? username.slice(0, 13) : username;
    ctx.fillText(cleanTxt, 140, 32);

    ctx.fillStyle = "#e11d48";
    ctx.font = "bold 18px Cairo, sans-serif";
    ctx.fillText(`❤️ ${likesCount || 0}`, 140, 60);

    const roofLabel = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 0.8),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(nameCanvas), transparent: true })
    );
    roofLabel.rotation.x = -Math.PI / 2;
    roofLabel.position.set(0, totalHeight + 0.16, 0);
    group.add(roofLabel);
  }

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 1.35, 8),
    new THREE.MeshLambertMaterial({ color: 0x3f2412 })
  );
  pole.position.set(-width / 2 - 0.18, 0.9, width / 2 - 0.2);
  pole.rotation.z = 0.45;
  group.add(pole);

  const flagColor = (flagObj && flagObj.colors && flagObj.colors[0]) ? flagObj.colors[0] : "#0e7490";
  const miniFlag = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.42, 0.08),
    new THREE.MeshLambertMaterial({ color: flagColor })
  );
  miniFlag.position.set(-width / 2 - 0.42, 1.35, width / 2 - 0.2);
  group.add(miniFlag);

  if (isVipTower) {
    const crownBase = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.65, 2.1),
      new THREE.MeshLambertMaterial({ color: 0x1e3a8a })
    );
    crownBase.position.y = totalHeight + 0.55;
    group.add(crownBase);

    const goldTrim = new THREE.Mesh(
      new THREE.BoxGeometry(2.25, 0.18, 2.25),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    goldTrim.position.y = totalHeight + 0.9;
    group.add(goldTrim);

    const spire = new THREE.Mesh(
      new THREE.ConeGeometry(0.42, 1.8, 12),
      new THREE.MeshLambertMaterial({ color: 0xd4af37 })
    );
    spire.position.y = totalHeight + 1.85;
    group.add(spire);

    const vipRing = new THREE.Mesh(
      new THREE.RingGeometry(2.35, 2.65, 36),
      new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide })
    );
    vipRing.rotation.x = -Math.PI / 2;
    vipRing.position.y = 0.06;
    group.add(vipRing);

    const palm = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 2.1, 8), new THREE.MeshLambertMaterial({ color: 0x78350f }));
    trunk.position.y = 1.05; palm.add(trunk);
    for (let a = 0; a < 5; a++) {
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.3), new THREE.MeshLambertMaterial({ color: 0x16a34a }));
      leaf.position.set(Math.cos(a * 1.25) * 0.5, 2.15, Math.sin(a * 1.25) * 0.5);
      leaf.rotation.y = a * 1.25;
      leaf.rotation.z = -0.35;
      palm.add(leaf);
    }
    palm.position.set(width / 2 + 0.65, 0, width / 2 - 0.3);
    group.add(palm);
  }

  if (isOnline) {
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x22c55e })
    );
    dot.position.set(width / 2 - 0.3, totalHeight + (isVipTower ? 2.8 : 0.9), -width / 2 + 0.3);
    group.add(dot);
  }

  return group;
}