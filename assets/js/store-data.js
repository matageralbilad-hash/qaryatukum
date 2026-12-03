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
    desc: "كنبة مزدوجة مريحة بتصميم عصري أنيق لاستقبال ضيفك.",
    price: 7.00,
    icon: "🛋️",
    badge: "نفرين"
  },
  {
    id: "item_floor",
    category: "توسعة البناء",
    name: "إضافة طابق",
    desc: "يرفع بناء بيتك طابقاً إضافياً في القرية وعلى الخريطة العامة.",
    price: 10.00,
    icon: "🏛️",
    badge: "توسعة"
  },
  {
    id: "item_flag",
    category: "الهوية والأعلام",
    name: "إضافة علم",
    desc: "اختر علم دولتك ليُرفع في غرفتك وفوق سطح بيتك (اضغط لاختيار الدولة).",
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
    desc: "ركن قيمز متكامل بإضاءة زرقاء خيالية، شاشة عريضة، مكتب، وجهاز PlayStation.",
    price: 20.00,
    icon: "🎮",
    badge: "أسطوري"
  }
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
  localStorage.setItem('qaryatkom_usd_balance', Number(val).toFixed(2));
}

function getCart() {
  return JSON.parse(localStorage.getItem('qaryatkom_cart') || '[]');
}

function addToCart(itemId) {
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
  const clean = (username || "@ali_dev").trim().toLowerCase();
  const allHousesData = JSON.parse(localStorage.getItem('qaryatkom_houses_furniture') || '{}');
  return allHousesData[clean] || [];
}

function addFurnitureToUserHouse(username, itemIds) {
  const clean = (username || "@ali_dev").trim().toLowerCase();
  const allHousesData = JSON.parse(localStorage.getItem('qaryatkom_houses_furniture') || '{}');
  const current = allHousesData[clean] || [];
  allHousesData[clean] = Array.from(new Set([...current, ...itemIds]));
  localStorage.setItem('qaryatkom_houses_furniture', JSON.stringify(allHousesData));

  if (typeof syncSaveUserFurniture === 'function') {
    syncSaveUserFurniture(username, itemIds);
  }
}

function getUserSelectedCountry(username) {
  const clean = (username || "@ali_dev").trim().toLowerCase();
  const flagsMap = JSON.parse(localStorage.getItem('qaryatkom_user_flags') || '{}');
  return flagsMap[clean] || AVAILABLE_COUNTRIES[0];
}

function setUserSelectedCountry(username, countryCode) {
  const clean = (username || "@ali_dev").trim().toLowerCase();
  const country = AVAILABLE_COUNTRIES.find(c => c.code === countryCode) || AVAILABLE_COUNTRIES[0];
  const flagsMap = JSON.parse(localStorage.getItem('qaryatkom_user_flags') || '{}');
  flagsMap[clean] = country;
  localStorage.setItem('qaryatkom_user_flags', JSON.stringify(flagsMap));
  return country;
}
