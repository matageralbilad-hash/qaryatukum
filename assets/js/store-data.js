// =========================================================
// بيانات متجر قريتكم بالدولار الحقيقي ($) + ربط الأثاث بكل مستخدم بشكل مستقل
// =========================================================

const STORE_ITEMS = [
  {
    id: "item_sofa",
    category: "أثاث المجلس",
    name: "كنب مجلس حضرمي فاخر",
    desc: "كنب ملكي مطرز بالذهب يظهر في مجلسك وحدك ويستقبل ضيوفك.",
    price: 4.99,
    icon: "🛋️",
    badge: "الأكثر طلباً"
  },
  {
    id: "item_bed",
    category: "غرف النوم",
    name: "سرير خشبي منحوت (VIP)",
    desc: "سرير تراثي فخم مع مفارش ملكية داخل غرفتك الخاصة.",
    price: 6.50,
    icon: "🛏️",
    badge: "فاخر"
  },
  {
    id: "item_floor",
    category: "توسعة البناء",
    name: "إضافة طابق علوي جديد",
    desc: "يرفع ارتفاع بيتك الطيني طابقاً إضافياً في القرية.",
    price: 9.99,
    icon: "🏛️",
    badge: "مميز"
  },
  {
    id: "item_dallah",
    category: "الضيافة",
    name: "طقم دلة قهوة وشاي بخاري",
    desc: "طقم ضيافة ذهبي يظهر في وسط مجلسك.",
    price: 2.50,
    icon: "🫖",
    badge: "ضيافة"
  },
  {
    id: "item_lantern",
    category: "الإضاءة والديكور",
    name: "فانوس سيئون المعلق",
    desc: "إضاءة دافئة ساحرة تضفي أجواء تراثية على مجلسك.",
    price: 3.00,
    icon: "🏮",
    badge: "ديكور"
  },
  {
    id: "item_carpet",
    category: "المفروشات",
    name: "سجادة ملكية منقوشة",
    desc: "سجادة حمراء بحواف ذهبية تغطي أرضية مجلسك.",
    price: 3.99,
    icon: "🧶",
    badge: "تراثي"
  }
];

function getDollarBalance() {
  return parseFloat(localStorage.getItem('qaryatkom_usd_balance') || '15.00');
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
}
