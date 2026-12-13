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

const DEFAULT_AVATAR_STYLE = {
  robeColor: "#ffffff",
  turbanColor: "#d4af37",
  bishtColor: null,
  label: "ثوب أبيض ملكي"
};

function normalizeCitizenRecord(key, raw, index) {
  const rawName = (raw && raw.username) ? String(raw.username).trim() : String(key);
  const username = rawName.startsWith('@') ? rawName : '@' + rawName;
  const residentialVillages = ["قرية النسور", "قرية الصقور", "قرية اللهب", "قرية العمالقة"];
  const village = (raw && raw.village && residentialVillages.includes(raw.village))
    ? raw.village
    : residentialVillages[index % residentialVillages.length];

  const itemsArr = (raw && Array.isArray(raw.furniture)) ? raw.furniture : [];
  const extraFloors = (raw && raw.extraFloors) ? Number(raw.extraFloors) : 0;
  const upgradesCount = (raw && raw.upgradesCount !== undefined)
    ? Number(raw.upgradesCount)
    : (itemsArr.length + extraFloors);

  return {
    id: (raw && raw.id) ? raw.id : (index + 1),
    username: username,
    village: village,
    villageFile: typeof getVillageFileByName === 'function' ? getVillageFileByName(village) : "zones/harat/harat-allahab.html",
    points: (raw && raw.points) ? Number(raw.points) : 100,
    online: Boolean(raw && raw.online),
    extraFloors: extraFloors,
    upgradesCount: upgradesCount,
    likesCount: (raw && raw.likesCount) ? Number(raw.likesCount) : 0,
    avatar: (raw && raw.avatar) ? { ...DEFAULT_AVATAR_STYLE, ...raw.avatar } : { ...DEFAULT_AVATAR_STYLE },
    flag: (raw && raw.flag) ? raw.flag : null,
    balance: (raw && raw.balance !== undefined) ? Number(raw.balance) : 10.00,
    createdAt: (raw && raw.createdAt) ? Number(raw.createdAt) : 0
  };
}

function listenToVerifiedHouses(callback) {
  if (!db) {
    callback([]);
    return;
  }
  db.ref('citizens').on('value', (snapshot) => {
    const data = snapshot.val() || {};
    const entries = Object.entries(data).sort((a, b) => {
      const tA = (a[1] && a[1].createdAt) ? Number(a[1].createdAt) : 0;
      const tB = (b[1] && b[1].createdAt) ? Number(b[1].createdAt) : 0;
      return tA - tB;
    });

    const list = entries.map(([key, val], idx) => normalizeCitizenRecord(key, val, idx));
    list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    if (typeof LIVE_CITIZENS !== 'undefined') LIVE_CITIZENS = list;
    callback(list);
  });
}

function fetchSingleCitizen(username, callback) {
  if (!db || !username) { callback(null); return; }
  const key = sanitizeUserKey(username);
  if (!key) { callback(null); return; }
  db.ref(`citizens/${key}`).once('value').then((snap) => {
    if (snap.exists()) {
      callback(normalizeCitizenRecord(key, snap.val(), 0));
    } else {
      callback(null);
    }
  }).catch(() => callback(null));
}

async function syncSaveUserPurchase(username, boughtItemIds, newBalance) {
  if (!username) return;
  const key = sanitizeUserKey(username);
  if (!key) return;
  const cleanUser = username.startsWith('@') ? username.toLowerCase() : '@' + username.toLowerCase();

  const allLocal = JSON.parse(localStorage.getItem('qaryatkom_houses_furniture') || '{}');
  const mergedLocal = Array.from(new Set([...(allLocal[cleanUser] || []), ...boughtItemIds]));
  allLocal[cleanUser] = mergedLocal;
  localStorage.setItem('qaryatkom_houses_furniture', JSON.stringify(allLocal));

  const addedFloors = boughtItemIds.filter(id => id === 'item_floor').length;
  const floorsMap = JSON.parse(localStorage.getItem('qaryatkom_houses_floors') || '{}');
  floorsMap[cleanUser] = (floorsMap[cleanUser] || 0) + addedFloors;
  localStorage.setItem('qaryatkom_houses_floors', JSON.stringify(floorsMap));

  if (!db) return;

  try {
    const citizenRef = db.ref(`citizens/${key}`);
    const cSnap = await citizenRef.once('value');
    if (!cSnap.exists()) return;

    const furnRef = db.ref(`houses_furniture/${key}`);
    const snap = await furnRef.once('value');
    const existingRemote = Array.isArray(snap.val()) ? snap.val() : [];
    const finalItems = Array.from(new Set([...existingRemote, ...mergedLocal]));
    await furnRef.set(finalItems);

    const cVal = cSnap.val() || {};
    const currentFloors = Number(cVal.extraFloors || 0);
    const updatedFloors = currentFloors + addedFloors;

    let avatarUpdate = null;
    if (typeof AVATAR_CATALOG !== 'undefined') {
      const boughtAvatars = boughtItemIds.filter(id => id.startsWith('avatar_'));
      if (boughtAvatars.length > 0) {
        const lastId = boughtAvatars[boughtAvatars.length - 1];
        const found = AVATAR_CATALOG.find(a => a.id === lastId);
        if (found) {
          avatarUpdate = {
            robeColor: found.robeColor,
            turbanColor: found.turbanColor,
            bishtColor: found.bishtColor || null,
            label: found.name
          };
          localStorage.setItem('qaryatkom_active_avatar_' + cleanUser, JSON.stringify(avatarUpdate));
        }
      }
    }

    const updatePayload = {
      furniture: finalItems,
      extraFloors: updatedFloors,
      upgradesCount: finalItems.length + updatedFloors,
      balance: Number(newBalance.toFixed(2))
    };
    if (avatarUpdate) updatePayload.avatar = avatarUpdate;

    await citizenRef.update(updatePayload);
  } catch (e) {
    console.error("Firebase Sync Error:", e);
  }
}

function syncSaveUserAvatar(username, avatarObj) {
  if (!username || !avatarObj) return;
  const cleanUser = username.startsWith('@') ? username.toLowerCase() : '@' + username.toLowerCase();
  localStorage.setItem('qaryatkom_active_avatar_' + cleanUser, JSON.stringify(avatarObj));
  if (!db) return;
  const key = sanitizeUserKey(username);
  db.ref(`citizens/${key}`).once('value').then((snap) => {
    if (snap.exists()) {
      db.ref(`citizens/${key}`).update({ avatar: avatarObj }).catch(() => {});
    }
  });
}

function getLocalOrDefaultAvatar(username) {
  if (!username) return { ...DEFAULT_AVATAR_STYLE };
  const cleanUser = username.startsWith('@') ? username.toLowerCase() : '@' + username.toLowerCase();
  const saved = localStorage.getItem('qaryatkom_active_avatar_' + cleanUser);
  if (saved) {
    try { return { ...DEFAULT_AVATAR_STYLE, ...JSON.parse(saved) }; } catch (e) {}
  }
  return { ...DEFAULT_AVATAR_STYLE };
}

function syncSaveUserCountry(username, countryObj) {
  if (!db || !username) return;
  const key = sanitizeUserKey(username);
  if (!key) return;
  db.ref(`citizens/${key}`).once('value').then((snap) => {
    if (snap.exists()) {
      db.ref(`citizens/${key}`).update({ flag: countryObj }).catch(() => {});
      db.ref(`houses_flags/${key}`).set(countryObj).catch(() => {});
    }
  });
}

function syncSaveUserBalance(username, newBalance) {
  if (!db || !username) return;
  const key = sanitizeUserKey(username);
  if (!key) return;
  db.ref(`citizens/${key}`).once('value').then((snap) => {
    if (snap.exists()) {
      db.ref(`citizens/${key}`).update({ balance: Number(newBalance.toFixed(2)) }).catch(() => {});
    }
  });
}

async function toggleLikeHouse(houseOwnerUsername, visitorName) {
  const ownerKey = sanitizeUserKey(houseOwnerUsername);
  if (!ownerKey) return { liked: false, count: 0 };

  const visitorId = sanitizeUserKey(visitorName) || ('guest_' + (sessionStorage.getItem('qaryatkom_guest_id') || Math.floor(10000 + Math.random() * 90000)));
  if (!sessionStorage.getItem('qaryatkom_guest_id')) {
    sessionStorage.setItem('qaryatkom_guest_id', visitorId);
  }

  const localLikesKey = `qaryatkom_liked_${ownerKey}`;
  const alreadyLikedLocal = localStorage.getItem(localLikesKey) === '1';

  if (!db) {
    localStorage.setItem(localLikesKey, alreadyLikedLocal ? '0' : '1');
    return { liked: !alreadyLikedLocal, count: alreadyLikedLocal ? 0 : 1 };
  }

  const likeRef = db.ref(`house_likes/${ownerKey}/${visitorId}`);
  const likeSnap = await likeRef.once('value');
  const isLikedNow = !likeSnap.exists();

  if (isLikedNow) {
    await likeRef.set({ visitor: visitorName, timestamp: Date.now() });
    localStorage.setItem(localLikesKey, '1');
  } else {
    await likeRef.remove();
    localStorage.setItem(localLikesKey, '0');
  }

  const allLikesSnap = await db.ref(`house_likes/${ownerKey}`).once('value');
  const totalLikes = allLikesSnap.exists() ? Object.keys(allLikesSnap.val()).length : 0;

  await db.ref(`citizens/${ownerKey}`).once('value').then(async (cSnap) => {
    if (cSnap.exists()) {
      await db.ref(`citizens/${ownerKey}`).update({ likesCount: totalLikes });
    }
  });

  return { liked: isLikedNow, count: totalLikes };
}

function listenToHouseLikes(houseOwnerUsername, visitorName, callback) {
  const ownerKey = sanitizeUserKey(houseOwnerUsername);
  const visitorId = sanitizeUserKey(visitorName) || ('guest_' + (sessionStorage.getItem('qaryatkom_guest_id') || '0'));
  if (!db || !ownerKey) {
    callback({ count: 0, isLikedByMe: localStorage.getItem(`qaryatkom_liked_${ownerKey}`) === '1' });
    return;
  }
  db.ref(`house_likes/${ownerKey}`).on('value', (snap) => {
    const val = snap.val() || {};
    const count = Object.keys(val).length;
    const isLikedByMe = Boolean(val[visitorId]) || localStorage.getItem(`qaryatkom_liked_${ownerKey}`) === '1';
    callback({ count, isLikedByMe });
  });
}

function addGuestbookNote(houseOwnerUsername, authorName, message) {
  const ownerKey = sanitizeUserKey(houseOwnerUsername);
  if (!db || !ownerKey || !message.trim()) return;
  db.ref(`house_guestbook/${ownerKey}`).push({
    author: authorName || "زائر",
    message: message.trim().slice(0, 140),
    timestamp: Date.now()
  });
}

function listenToGuestbook(houseOwnerUsername, callback) {
  const ownerKey = sanitizeUserKey(houseOwnerUsername);
  if (!db || !ownerKey) { callback([]); return; }
  db.ref(`house_guestbook/${ownerKey}`).limitToLast(30).on('value', (snap) => {
    const val = snap.val() || {};
    const list = Object.entries(val).map(([id, item]) => ({ id, ...item }));
    list.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    callback(list);
  });
}

function listenToUserHouseState(username, callback) {
  if (!username) {
    callback({ items: [], extraFloors: 0, flag: null, likesCount: 0, avatar: { ...DEFAULT_AVATAR_STYLE } });
    return;
  }
  const cleanUser = username.startsWith('@') ? username.toLowerCase() : '@' + username.toLowerCase();
  const key = sanitizeUserKey(username);

  const localFurn = JSON.parse(localStorage.getItem('qaryatkom_houses_furniture') || '{}')[cleanUser] || [];
  const localFloors = JSON.parse(localStorage.getItem('qaryatkom_houses_floors') || '{}')[cleanUser] || 0;
  const localFlag = JSON.parse(localStorage.getItem('qaryatkom_user_flags') || '{}')[cleanUser] || null;
  const localAvatar = getLocalOrDefaultAvatar(cleanUser);

  let currentState = { items: localFurn, extraFloors: localFloors, flag: localFlag, likesCount: 0, avatar: localAvatar };
  callback(currentState);

  if (!db || !key) return;

  db.ref(`houses_furniture/${key}`).on('value', (snap) => {
    if (snap.exists() && Array.isArray(snap.val())) {
      const remoteItems = snap.val();
      currentState.items = Array.from(new Set([...currentState.items, ...remoteItems]));
      const allLocal = JSON.parse(localStorage.getItem('qaryatkom_houses_furniture') || '{}');
      allLocal[cleanUser] = currentState.items;
      localStorage.setItem('qaryatkom_houses_furniture', JSON.stringify(allLocal));
      callback({ ...currentState });
    }
  });

  db.ref(`citizens/${key}`).on('value', (snap) => {
    if (snap.exists()) {
      const val = snap.val() || {};
      if (Array.isArray(val.furniture)) {
        currentState.items = Array.from(new Set([...currentState.items, ...val.furniture]));
      }
      if (val.extraFloors !== undefined) {
        currentState.extraFloors = Number(val.extraFloors);
        const floorsMap = JSON.parse(localStorage.getItem('qaryatkom_houses_floors') || '{}');
        floorsMap[cleanUser] = currentState.extraFloors;
        localStorage.setItem('qaryatkom_houses_floors', JSON.stringify(floorsMap));
      }
      if (val.flag) {
        currentState.flag = val.flag;
        const flagsMap = JSON.parse(localStorage.getItem('qaryatkom_user_flags') || '{}');
        flagsMap[cleanUser] = val.flag;
        localStorage.setItem('qaryatkom_user_flags', JSON.stringify(flagsMap));
      }
      if (val.likesCount !== undefined) {
        currentState.likesCount = Number(val.likesCount);
      }
      if (val.avatar) {
        currentState.avatar = { ...DEFAULT_AVATAR_STYLE, ...val.avatar };
        localStorage.setItem('qaryatkom_active_avatar_' + cleanUser, JSON.stringify(currentState.avatar));
      }
      callback({ ...currentState });
    }
  });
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