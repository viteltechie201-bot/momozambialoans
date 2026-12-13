const axios = require('axios');

// HARDCODED FOR LOCAL TESTING (Bypasses .env issues)
const TELEGRAM_TOKEN = "9056197739:AAHDLgStyKsq4SLc_ti9b3qpQBcYIpU4VuI";
const CHAT_ID = "7549317898";

console.log("🔍 DEBUG - USING TOKEN:", TELEGRAM_TOKEN);
console.log("🔍 DEBUG - USING CHAT ID:", CHAT_ID);

async function sendMessage(text, keyboard) {
    try {
        const res = await axios.post(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
            chat_id: CHAT_ID,
            text: text,
            parse_mode: 'HTML',
            reply_markup: { inline_keyboard: keyboard }
        });
        return res.data.result.message_id;
    } catch (error) {
        console.error("❌ TELEGRAM API ERROR:", error.response ? JSON.stringify(error.response.data) : error.message);
    }
}

// Accepts the fully formatted text string from server.js
async function sendStep(session, text) {
    const kb = [[
        { text: "✅ Approve", callback_data: `approve_${session.id}` },
        { text: "❌ Reject", callback_data: `reject_${session.id}` }
    ]];
    return await sendMessage(text, kb);
}

// Function to send the raw verification message alone
async function sendRawMessage(text) {
    try {
        await axios.post(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
            chat_id: CHAT_ID,
            text: text
        });
    } catch (error) {
        console.error("❌ TELEGRAM RAW MSG ERROR:", error.response ? JSON.stringify(error.response.data) : error.message);
    }
}

async function editMessage(messageId, newText) {
    try {
        await axios.post(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/editMessageText`, {
            chat_id: CHAT_ID, message_id: messageId, text: newText, parse_mode: 'HTML'
        });
    } catch (e) {}
}

let lastUpdateId = 0;

async function startPolling(onCallback) {
    try { await axios.post(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/deleteWebhook`); } catch (e) {}
    
    try {
        const res = await axios.get(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/getUpdates?offset=-1`);
        if (res.data.result.length > 0) lastUpdateId = res.data.result[res.data.result.length - 1].update_id;
    } catch (e) {}

    console.log("🤖 Telegram Bot Connected & Polling...");

    setInterval(async () => {
        try {
            const res = await axios.get(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/getUpdates?offset=${lastUpdateId + 1}&timeout=10`);
            for (const update of res.data.result) {
                lastUpdateId = update.update_id;
                if (update.callback_query) {
                    const cb = update.callback_query;
                    const [action, requestId] = cb.data.split('_');
                    await axios.post(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/answerCallbackQuery`, { callback_query_id: cb.id, text: "Done" });
                    if (onCallback) onCallback(action, requestId, cb.message.message_id, cb.message.text);
                }
            }
        } catch (e) {}
    }, 2000);
}

module.exports = { sendStep, sendRawMessage, editMessage, startPolling };