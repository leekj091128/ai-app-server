const express = require("express");
const cors = require("cors");
const axios = require("axios");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

/* =========================
   🧠 OFFLINE AI ENGINE (UPGRADED)
========================= */

function localAI(text) {

    let score = 50;
    let features = [];

    const length = text.length;

    // 🔵 기본 길이 보정
    if (length < 5) score -= 10;
    if (length > 60) score += 5;

    // 🔵 감정 강화 패턴
    if (/(ㅋ{2,}|ㅎ{2,})/.test(text)) score += 10;
    if (/(ㅠ{2,}|ㅜ{2,})/.test(text)) score -= 10;

    // 🔵 규칙 시스템
    const rules = [
        { test: /거리감|서운|속상/, weight: -20 },
        { test: /다음에|바빠서|힘들|못/, weight: -35 },
        { test: /알겠어|ㅇㅇ|그래|응/, weight: -15 },
        { test: /마음대로|알아서 해|신경 안/, weight: -45 },
        { test: /ㅋㅋ+|ㅎㅎ+|좋아|오|대박/, weight: +25 },
        { test: /보고 싶|같이|언제|뭐해/, weight: +20 },
        { test: /왜|짜증|화나|진짜|미친/, weight: -50 }
    ];

    for (const r of rules) {
        if (r.test.test(text)) {
            score += r.weight;
            features.push(r.test.toString());
        }
    }

    // 🔵 감정 분류
    let emotion = "";

    if (score <= 20) emotion = "차가움 / 거리감";
    else if (score <= 40) emotion = "서운함 / 불안";
    else if (score <= 60) emotion = "중립";
    else if (score <= 80) emotion = "긍정";
    else emotion = "매우 친근";

    // 🔵 답장 생성
    let pool;

    if (score <= 40) {
        pool = [
            "혹시 내가 불편하게 했을까?",
            "우리 얘기 좀 해보자",
            "요즘 거리감 느껴지네"
        ];
    } else if (score <= 60) {
        pool = [
            "응 알겠어",
            "오케이 이해했어",
            "조금 더 이야기해보자"
        ];
    } else if (score <= 80) {
        pool = [
            "ㅋㅋㅋㅋ 재밌다",
            "좋다 같이 하자",
            "오 괜찮다"
        ];
    } else {
        pool = [
            "너랑 있으면 편해",
            "자주 보자",
            "같이 있자"
        ];
    }

    const pick = () => pool[Math.floor(Math.random() * pool.length)];

    return {
        analysis: features.length ? "감정 패턴 감지됨" : "특이 패턴 없음",
        emotion,
        reply1: pick(),
        reply2: pick(),
        reply3: pick()
    };
}

/* =========================
   🤖 GEMINI AI
========================= */

async function geminiAI(text) {
    const response = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${process.env.API_KEY}`,
        {
            contents: [{ parts: [{ text }] }]
        }
    );

    const raw = response.data.candidates[0].content.parts[0].text;

    try {
        return JSON.parse(raw.replace(/```json|```/g, ""));
    } catch {
        return localAI(text);
    }
}

/* =========================
   🚀 API ROUTE
========================= */

app.post("/analyze", async (req, res) => {

    const text = req.body.text || "";
    const mode = req.body.mode || "offline";

    // 🔵 OFFLINE MODE
    if (mode === "offline") {
        return res.json(localAI(text));
    }

    // 🤖 API MODE
    try {
        const result = await geminiAI(text);
        return res.json(result);
    } catch (err) {
        return res.json(localAI(text));
    }
});

app.listen(3000, () => {
    console.log("🚀 Server running on http://localhost:3000");
});