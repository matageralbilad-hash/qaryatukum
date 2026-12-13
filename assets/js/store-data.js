const AVATAR_CATALOG = [
  {
    id: "avatar_default",
    name: "الثوب الأبيض والعمامة الذهبية (مجاني)",
    desc: "الزي الحضرمي الأساسي الأنيق.",
    price: 0,
    icon: "🤍",
    robeColor: "#ffffff",
    turbanColor: "#d4af37",
    bishtColor: null,
    isFree: true
  },
  {
    id: "avatar_royal_bisht",
    name: "بشت الشيوخ الأسود المطرز بالذهب",
    desc: "ثوب أبيض فاخر يعلوه بشت أسود بحواف ذهبية ملكية.",
    price: 4.00,
    icon: "🧥",
    robeColor: "#ffffff",
    turbanColor: "#facc15",
    bishtColor: "#111827",
    isFree: false
  },
  {
    id: "avatar_navy_thobe",
    name: "ثوب كحلي ليلي مع غترة حمراء",
    desc: "إطلالة عصرية فخمة باللون الكحلي العميق والغترة الحمراء.",
    price: 3.00,
    icon: "👔",
    robeColor: "#1e3a8a",
    turbanColor: "#dc2626",
    bishtColor: null,
    isFree: false
  },
  {
    id: "avatar_emerald_lord",
    name: "ثوب زمردي وبشت بني تراثي",
    desc: "زي تراثي مميز باللون الزمردي مع بشت بني دافئ.",
    price: 3.50,
    icon: "👘",
    robeColor: "#065f46",
    turbanColor: "#fde047",
    bishtColor: "#78350f",
    isFree: false
  },
  {
    id: "avatar_cyber_gamer",
    name: "بدلة القيمرز الزرقاء النيون",
    desc: "زي أسطوري باللون الأزرق المضيء لعشاق غرفة القيمز!",
    price: 5.00,
    icon: "🦸‍♂️",
    robeColor: "#0284c7",
    turbanColor: "#00d2ff",
    bishtColor: "#0f172a",
    isFree: false
  }
];

const STORE_ITEMS = [
  {
    id: "item_bed",
    category: "غرف النوم",
    name: "سرير نوم مريح",
    desc: "سرير نوم مريح بوسائد ناعمة وغطاء فاخر داخل غرفتك الخاصة.",
    price: 5.00,
    icon: "🛏️",
    badge: "مريح"
  },
  {
    id: "item_sofa",
    category: "أثاث المجلس",
    name: "كنبة مريحة لنفرين",
    desc: "كنبة كبيرة وفخمة لنفرين يمكنك توجيه الرجل للجلوس عليها والاستراحة!",
    price: 7.00,
    icon: "🛋️",
    badge: "قابلة للجلوس"
  },
  {
    id: "item_floor",
    category: "توسعة البناء",
    name: "إضافة طابق",
    desc: "يرفع بناء بيتك طابقاً إضافياً في القرية ويقرّب بيتك من مركز القرية!",
    price: 10.00,
    icon: "🏛️",
    badge: "توسعة VIP"
  },
  {
    id: "item_flag",
    category: "الهوية والأعلام",
    name: "إضافة علم",
    desc: "اختر علم دولتك ليُرفع في غرفتك وفوق بيتك في القرية (اضغط لاختيار الدولة).",
    price: 2.00,
    icon: "🚩",
    badge: "اختر دولتك"
  },
  {
    id: "item_carpet",
    category: "المفروشات",
    name: "سجادة على طول الغرفة",
    desc: "سجادة فاخرة ممتدة على طول أرضية الغرفة بالكامل.",
    price: 6.00,
    icon: "🧶",
    badge: "طول كامل"
  },
  {
    id: "item_secret_led",
    category: "الإضاءة والديكور",
    name: "إضاءة وسري",
    desc: "إضاءة ليد مخفية وسرية تضفي توهجاً ساحراً على زوايا وسقف الغرفة.",
    price: 3.00,
    icon: "💡",
    badge: "إضاءة سرية"
  },
  {
    id: "item_gaming_room",
    category: "غرف الألعاب",
    name: "إنشاء غرفة قيمز ولادية زرقاء خيالية للعب البلايستيشن",
    desc: "غرفة مستقلة كاملة باللون الأزرق بجانب غرفتك، مجهزة بشاشة وجهاز PlayStation!",
    price: 20.00,
    icon: "🎮",
    badge: "غرفة مستقلة"
  },
  ...AVATAR_CATALOG.filter(a => !a.isFree).map(a => ({
    id: a.id,
    category: "ملابس الشخصية",
    name: a.name,
    desc: a.desc,
    price: a.price,
    icon: a.icon,
    badge: "ملابس وإكسسوار"
  }))
];

const AVAILABLE_COUNTRIES = [
  { code: "YE", name: "اليمن", flag: "🇾🇪", colors: ["#ce1126", "#ffffff", "#000000"] },
  { code: "SA", name: "السعودية", flag: "🇸🇦", colors: ["#006c35", "#ffffff", "#006c35"] },
  { code: "AE", name: "الإمارات", flag: "🇦🇪", colors: ["#00732f", "#ffffff", "#000000"] },
  { code: "EG", name: "مصر", flag: "🇪🇬", colors: ["#ce1126", "#ffffff", "#000000"] },
  { code: "JO", name: "الأردن", flag: "🇯🇴", colors: ["#000000", "#ffffff", "#007a3d"] },
  { code: "IQ", name: "العراق", flag: "🇮🇶", colors: ["#ce1126", "#ffffff", "#000000"] },
  { code: "KW", name: "الكويت", flag: "🇰🇼", colors: ["#007a3d", "#ffffff", "#ce1126"] },
  { code: "QA", name: "قطر", flag: "🇶🇦", colors: ["#8d1b3d", "#ffffff", "#8d1b3d"] },
  { code: "OM", name: "عُمان", flag: "🇴🇲", colors: ["#ffffff", "#db161b", "#008000"] },
  { code: "PS", name: "فلسطين", flag: "🇵🇸", colors: ["#000000", "#ffffff", "#007a3d"] },
  { code: "SY", name: "سوريا", flag: "🇸🇾", colors: ["#ce1126", "#ffffff", "#000000"] },
  { code: "MA", name: "المغرب", flag: "🇲🇦", colors: ["#c1272d", "#006233", "#c1272d"] },
  { code: "DZ", name: "الجزائر", flag: "🇩🇿", colors: ["#006233", "#ffffff", "#d21034"] }
];

function getDollarBalance() {
  if (localStorage.getItem('qaryatkom_usd_balance') === null) {
    localStorage.setItem('qaryatkom_usd_balance', '10.00');
  }
  return parseFloat(localStorage.getItem('qaryatkom_usd_balance') || '10.00');
}

function setDollarBalance(val) {
  const num = Number(val);
  localStorage.setItem('qaryatkom_usd_balance', num.toFixed(2));
  const savedUser = localStorage.getItem('qaryatkom_user');
  if (savedUser && typeof syncSaveUserBalance === 'function') {
    syncSaveUserBalance(savedUser, num);
  }
}

function getCart() {
  return JSON.parse(localStorage.getItem('qaryatkom_cart') || '[]');
}

function addToCart(itemId) {
  if (!localStorage.getItem('qaryatkom_user')) return false;
  const item = STORE_ITEMS.find(i => i.id === itemId);
  if (!item) return false;
  const cart = getCart();
  cart.push(item);
  localStorage.setItem('qaryatkom_cart', JSON.stringify(cart));
  return true;
}

function removeFromCart(index) {
  const cart = getCart();
  cart.splice(index, 1);
  localStorage.setItem('qaryatkom_cart', JSON.stringify(cart));
}

function clearCart() {
  localStorage.setItem('qaryatkom_cart', '[]');
}

function getHouseFurnitureForUser(username) {
  if (!username) return [];
  const clean = username.trim().toLowerCase();
  const formatted = clean.startsWith('@') ? clean : '@' + clean;
  const allHousesData = JSON.parse(localStorage.getItem('qaryatkom_houses_furniture') || '{}');
  return allHousesData[formatted] || allHousesData[clean] || [];
}

async function addFurnitureToUserHouse(username, itemIds, newBalance) {
  if (!username) return;
  const clean = username.trim().toLowerCase();
  const formatted = clean.startsWith('@') ? clean : '@' + clean;
  const allHousesData = JSON.parse(localStorage.getItem('qaryatkom_houses_furniture') || '{}');
  const current = allHousesData[formatted] || [];
  allHousesData[formatted] = Array.from(new Set([...current, ...itemIds]));
  localStorage.setItem('qaryatkom_houses_furniture', JSON.stringify(allHousesData));

  if (typeof syncSaveUserPurchase === 'function') {
    await syncSaveUserPurchase(formatted, itemIds, newBalance !== undefined ? newBalance : getDollarBalance());
  }
}

function getUserSelectedCountry(username) {
  if (!username) return AVAILABLE_COUNTRIES[0];
  const clean = username.trim().toLowerCase();
  const formatted = clean.startsWith('@') ? clean : '@' + clean;
  const flagsMap = JSON.parse(localStorage.getItem('qaryatkom_user_flags') || '{}');
  return flagsMap[formatted] || flagsMap[clean] || AVAILABLE_COUNTRIES[0];
}

function setUserSelectedCountry(username, countryCode) {
  if (!username) return AVAILABLE_COUNTRIES[0];
  const clean = username.trim().toLowerCase();
  const formatted = clean.startsWith('@') ? clean : '@' + clean;
  const country = AVAILABLE_COUNTRIES.find(c => c.code === countryCode) || AVAILABLE_COUNTRIES[0];
  const flagsMap = JSON.parse(localStorage.getItem('qaryatkom_user_flags') || '{}');
  flagsMap[formatted] = country;
  localStorage.setItem('qaryatkom_user_flags', JSON.stringify(flagsMap));
  if (typeof syncSaveUserCountry === 'function') {
    syncSaveUserCountry(formatted, country);
  }
  return country;
}