const sessions = new Map();

function createSession() {
    const id = Math.random().toString(36).substring(2, 10);
    sessions.set(id, { id, phone: null, step: null, data: null, status: 'pending' });
    return id;
}

function getSession(id) {
    return sessions.get(id);
}

function updateSession(id, updates) {
    const session = sessions.get(id);
    if (session) {
        sessions.set(id, { ...session, ...updates });
    }
}

module.exports = {
    createSession,
    getSession,
    updateSession
};