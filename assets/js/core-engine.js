// =========================================================
// المحرك المشترك لمشروع قريتكم (نسخة الإنتاج النظيفة — بدون أي بيانات تجريبية)
// =========================================================

const VILLAGES_LIST = [
  { id: "alnusoor", name: "قرية النسور", icon: "👑", file: "zones/harat/harat-alnusoor.html", desc: "قرية النخبة والمجالس العامرة" },
  { id: "alsuqoor", name: "قرية الصقور", icon: "🦅", file: "zones/harat/harat-alsuqoor.html", desc: "قرية التحدي والهمم العالية" },
  { id: "allahab", name: "قرية اللهب", icon: "🔥", file: "zones/harat/harat-allahab.html", desc: "القرية المتصدرة في النشاط والتفاعل" },
  { id: "alamaliqa", name: "قرية العمالقة", icon: "⚡", file: "zones/harat/harat-4.html", desc: "قرية أصحاب الإنجازات الكبيرة" },
  { id: "altafaul", name: "قرية التفاعل", icon: "🎯", file: "zones/harat/harat-5.html", desc: "مقر المسابقات والفعاليات الكبرى" }
];

// مصفوفة فارغة تماماً — يتم تعبئتها لحظياً من Firebase Realtime Database فقط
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

// رسم بيت حضرمي موحد وعادل لجميع الأعضاء الحقيقيين
function createFairHadramiHouse(extraFloors = 0, isOnline = false) {
  const group = new THREE.Group();
  const totalFloors = 3 + extraFloors;
  const height = totalFloors * 1.35;

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, height, 2.8),
    new THREE.MeshLambertMaterial({ color: 0xa66e38 })
  );
  body.position.y = height / 2;
  group.add(body);

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(2.96, 0.42, 2.96),
    new THREE.MeshLambertMaterial({ color: 0xf8fafc })
  );
  roof.position.y = height + 0.2;
  group.add(roof);

  for (let f = 1; f < totalFloors; f++) {
    const belt = new THREE.Mesh(
      new THREE.BoxGeometry(2.86, 0.14, 2.86),
      new THREE.MeshLambertMaterial({ color: 0xf1f5f9 })
    );
    belt.position.y = f * 1.35;
    group.add(belt);
  }

  if (isOnline) {
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x22c55e })
    );
    dot.position.y = height + 1.25;
    group.add(dot);
  }

  return group;
}
