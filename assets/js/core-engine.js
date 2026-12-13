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

// رسم البيت الحضرمي بالشرفات (الأسنان) + لوحة الاسم البيضاء فوق السطح + العلم + الطوابق المتعددة (مثل النموذج المرفق)
function createFairHadramiHouse(extraFloors = 0, isOnline = false, username = "", upgradesCount = 0, flagObj = null) {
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

  // جسم المبنى الرئيسي
  const body = new THREE.Mesh(new THREE.BoxGeometry(width, totalHeight, width), mudMat);
  body.position.y = totalHeight / 2;
  group.add(body);

  // سطح البيت الداخلي الفاتح
  const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(width - 0.25, 0.14, width - 0.25), roofFloorMat);
  roofSlab.position.y = totalHeight + 0.04;
  group.add(roofSlab);

  // الشرفات / الأسنان الطينية حول حواف السطح الأربعة (تماماً مثل الصورة المرفقة)
  const merlonGeo = new THREE.BoxGeometry(0.42, 0.45, 0.34);
  const edgeOffset = width / 2 - 0.17;
  const positions = [-1.25, -0.42, 0.42, 1.25];
  positions.forEach(p => {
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

  // النوافذ الخشبية البنية لكل طابق + الباب الأرضي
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

    // حزام فواصل الطوابق
    if (f > 0) {
      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.08, 0.12, width + 0.08),
        new THREE.MeshLambertMaterial({ color: isVipTower ? 0xd4af37 : 0xefe3ce })
      );
      trim.position.y = f * floorHeight + 0.25;
      group.add(trim);
    }
  }

  // باب خشبي أرضي
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.15, 0.12), windowMat);
  door.position.set(0, 0.58, width / 2 + 0.03);
  group.add(door);

  // لوحة الاسم البيضاء الدائرية فوق سطح البيت (مثل النموذج المرفق)
  if (username) {
    const nameCanvas = document.createElement('canvas');
    nameCanvas.width = 256;
    nameCanvas.height = 72;
    const ctx = nameCanvas.getContext('2d');
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.roundRect(6, 6, 244, 60, 26);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#cbd5e1";
    ctx.stroke();
    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 24px Cairo, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const cleanTxt = username.length > 14 ? username.slice(0, 14) : username;
    ctx.fillText(cleanTxt, 128, 38);

    const roofLabel = new THREE.Mesh(
      new THREE.PlaneGeometry(2.3, 0.72),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(nameCanvas), transparent: true })
    );
    roofLabel.rotation.x = -Math.PI / 2;
    roofLabel.position.set(0, totalHeight + 0.16, 0);
    group.add(roofLabel);
  }

  // العلم الجانبي الصغير (أزرق افتراضياً مثل الصورة، أو بألوان دولة المستخدم إذا اشترى العلم)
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

  // إضافات VIP للبيوت ذات الطوابق المتعددة (تاج ذهبي + هالة ذهبية + نخلة بجانب البيت كما في الصورة الثانية)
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

    // نخلة صغيرة فخمة بجانب البيت المطوّر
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
