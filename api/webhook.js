// ملف: قريتكم/api/webhook.js
// يستقبل تعليقات إنستغرام مباشرة ويبني البيت في Firebase Realtime Database

const FIREBASE_DB_URL = "https://hara-engine-default-rtdb.asia-southeast1.firebasedatabase.app";
const VERIFY_TOKEN = "qaryatkom_secret_2026"; // كلمة سر للتحقق بينك وبين Meta

export default async function handler(req, res) {
  // 1. التحقق الأولي من الرابط عند ربطه في لوحة تحكم Meta (GET)
  if (req.method === "GET") {
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    if (mode === "subscribe" && token === VERIFY_TOKEN) {
      return res.status(200).send(challenge);
    }
    return res.status(403).send("Verification failed");
  }

  // 2. استقبال إشعار التعليق الجديد من إنستغرام (POST)
  if (req.method === "POST") {
    try {
      const body = req.body;

      if (body.object === "instagram" && Array.isArray(body.entry)) {
        for (const entry of body.entry) {
          const changes = entry.changes || [];
          for (const change of changes) {
            if (change.field === "comments" && change.value && change.value.from) {
              const rawUsername = change.value.from.username; // اسم حساب المعلق
              if (!rawUsername) continue;

              const cleanKey = rawUsername
                .trim()
                .toLowerCase()
                .replace(/^@/, "")
                .replace(/[.#$\[\]]/g, "_");

              // إرسال بيانات المواطن مباشرة إلى Firebase Realtime Database
              const citizenUrl = `${FIREBASE_DB_URL}/citizens/${cleanKey}.json`;
              
              // التحقق أولاً هل لديه بيت سابق حتى لا نعيد كتابته
              const checkRes = await fetch(citizenUrl);
              const existing = await checkRes.json();

              if (!existing) {
                await fetch(citizenUrl, {
                  method: "PUT",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    username: `@${rawUsername}`,
                    online: true,
                    points: 100,
                    createdAt: Date.now()
                  })
                });
              }
            }
          }
        }
      }

      return res.status(200).json({ status: "ok" });
    } catch (err) {
      console.error("Webhook Error:", err);
      return res.status(500).json({ error: "Internal Server Error" });
    }
  }

  return res.status(405).send("Method Not Allowed");
}