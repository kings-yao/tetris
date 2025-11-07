const express = require('express');
const crypto = require('crypto');
const app = express();
app.use(express.json());

// 替换为你的 Bot Token
const BOT_TOKEN = process.env.BOT_TOKEN || 'YOUR_BOT_TOKEN';

// 验证 initData（官方方法）
function validateInitData(initData) {
    const data = {};
    initData.split('&').forEach(pair => {
        const [key, value] = pair.split('=');
        data[key] = decodeURIComponent(value);
    });
    const hash = data.hash;
    delete data.hash;
    const dataCheckString = Object.keys(data).sort().map(k => `${k}=${data[k]}`).join('\n');
    const secret = crypto.createHmac('sha256', 'WebAppData').update(BOT_TOKEN).digest();
    const calculatedHash = crypto.createHmac('sha256', secret).update(dataCheckString).digest('hex');
    return calculatedHash === hash;
}

// 内存存储排行榜（生产用数据库）
let leaderboard = [];

// 提交分数
app.post('/api/submit', (req, res) => {
    const { userId, username, score, initData } = req.body;
    if (!validateInitData(initData)) {
        return res.json({ success: false, error: 'Invalid data' });
    }
    leaderboard.push({ userId, username, score: Number(score) });
    leaderboard.sort((a, b) => b.score - a.score);
    leaderboard = leaderboard.slice(0, 50);  // Top 50
    res.json({ success: true });
});

// 获取排行榜
app.get('/api/leaderboard', (req, res) => {
    res.json(leaderboard.slice(0, 10));
});

app.listen(3000, () => console.log('Backend running on port 3000'));