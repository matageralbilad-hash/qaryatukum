const firebaseConfig = {
  apiKey: "AIzaSyCiK3ZOCTZihr3ZbsJM4b3P3DmpPauCM1M",
  authDomain: "hara-engine.firebaseapp.com",
  databaseURL: "https://hara-engine-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "hara-engine",
  storageBucket: "hara-engine.firebasestorage.app",
  messagingSenderId: "736367610814",
  appId: "1:736367610814:web:e956872b0ff8200a2f87ef"
};

let db = null;
if (typeof firebase !== 'undefined') {
  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
  }
  db = firebase.database();
}

function sanitizeUserKey(username) {
  return (username || "")
    .trim()
    .toLowerCase()
    .replace(/^@/, '')
    .replace(/[.#$\[\]]/g, '_');
}

function normalizeCitizenRecord(key, raw, index) {
  const rawName = (raw && raw.username) ? String(raw.username).trim() : String(key);
  const username = rawName.startsWith('@') ? rawName : '@' + rawName;
  const residentialVillages = ["قرية النسور", "قرية الصقور", "قرية اللهب", "قرية العمالقة"];
  const village = (raw && raw.village && residentialVillages.includes(raw.village))
    ? raw.village
    : residentialVillages[index % residentialVillages.length];

  return {
    id: (raw && raw.id) ? raw.id : (index + 1),
    username: username,
    village: village,
    villageFile: typeof getVillageFileByName === 'function' ? getVillageFileByName(village) : "zones/harat/harat-allahab.html",
    points: (raw && raw.points) ? Number(raw.points) : 100,
    online: Boolean(raw && raw.online),
    extraFloors: (raw && raw.extraFloors) ? Number(raw.extraFloors) : 0,
    createdAt: (raw && raw.createdAt) ? Number(raw.createdAt) : Date.now()
  };
}

function listenToVerifiedHouses(callback) {
  if (!db) {
    callback([]);
    return;
  }
  db.ref('citizens').on('value', (snapshot) => {
    const data = snapshot.val() || {};
    const entries = Object.entries(data);
    const list = entries.map(([key, val], idx) => normalizeCitizenRecord(key, val, idx));
    list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    if (typeof LIVE_CITIZENS !== 'undefined') LIVE_CITIZENS = list;
    callback(list);
  });
}

function fetchSingleCitizen(username, callback) {
  if (!db) { callback(null); return; }
  const key = sanitizeUserKey(username);
  db.ref(`citizens/${key}`).once('value').then((snap) => {
    if (snap.exists()) {
      callback(normalizeCitizenRecord(key, snap.val(), 0));
    } else {
      callback(null);
    }
  }).catch(() => callback(null));
}

function syncSaveUserFurniture(username, itemIds) {
  const key = sanitizeUserKey(username);
  const allLocal = JSON.parse(localStorage.getItem('qaryatkom_houses_furniture') || '{}');
  const cleanUser = username.startsWith('@') ? username.toLowerCase() : '@' + username.toLowerCase();
  allLocal[cleanUser] = Array.from(new Set([...(allLocal[cleanUser] || []), ...itemIds]));
  localStorage.setItem('qaryatkom_houses_furniture', JSON.stringify(allLocal));

  if (db) {
    db.ref(`houses_furniture/${key}`).set(allLocal[cleanUser]);
    if (allLocal[cleanUser].includes('item_floor')) {
      db.ref(`citizens/${key}/extraFloors`).set(1);
    }
  }
}

function listenToUserHouseFurniture(username, callback) {
  const cleanUser = username.startsWith('@') ? username.toLowerCase() : '@' + username.toLowerCase();
  const allLocal = JSON.parse(localStorage.getItem('qaryatkom_houses_furniture') || '{}');
  callback(allLocal[cleanUser] || []);

  if (db) {
    const key = sanitizeUserKey(username);
    db.ref(`houses_furniture/${key}`).on('value', (snap) => {
      if (snap.exists()) {
        const items = snap.val() || [];
        allLocal[cleanUser] = items;
        localStorage.setItem('qaryatkom_houses_furniture', JSON.stringify(allLocal));
        callback(items);
      }
    });
  }
}

function sendRealtimeChat(roomPath, sender, text) {
  if (!db || !text.trim()) return;
  db.ref(`chats/${roomPath}`).push({
    sender: sender,
    text: text.trim(),
    timestamp: Date.now()
  });
}

function listenToRealtimeChat(roomPath, callback) {
  if (!db) return;
  db.ref(`chats/${roomPath}`).limitToLast(25).on('child_added', (snap) => {
    callback(snap.val());
  });
}
