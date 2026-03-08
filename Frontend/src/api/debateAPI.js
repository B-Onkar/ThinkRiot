// Debate Database API helper
const API_BASE = 'http://localhost:8000/debates.php';

export const debateAPI = {
  // List all debates for a user
  async list(userId) {
    const res = await fetch(`${API_BASE}?action=list&user_id=${userId}`);
    return res.json();
  },

  // Create a new debate
  async create({ userId, title, topic, model, modelName, voiceName }) {
    const res = await fetch(`${API_BASE}?action=create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: userId,
        title,
        topic,
        model,
        model_name: modelName,
        voice_name: voiceName,
      }),
    });
    return res.json();
  },

  // Get a single debate with all messages
  async get(debateId) {
    const res = await fetch(`${API_BASE}?action=get&debate_id=${debateId}`);
    return res.json();
  },

  // Save a single message
  async saveMessage({ debateId, role, content, model, timestamp }) {
    const res = await fetch(`${API_BASE}?action=save_message`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        debate_id: debateId,
        role,
        content,
        model: model || '',
        timestamp: timestamp || '',
      }),
    });
    return res.json();
  },

  // Update debate (rename/pin)
  async update(debateId, updates) {
    const res = await fetch(`${API_BASE}?action=update`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ debate_id: debateId, ...updates }),
    });
    return res.json();
  },

  // Delete a debate
  async delete(debateId) {
    const res = await fetch(`${API_BASE}?action=delete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ debate_id: debateId }),
    });
    return res.json();
  },
};
