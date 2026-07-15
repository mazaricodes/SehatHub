const API_URL = 'http://localhost:8000/api';

const fetchWithTimeout = async (url, options = {}) => {
  const timeout = 90000;
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(id);
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.detail || `Server error: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    clearTimeout(id);
    if (error.name === 'AbortError') {
      throw new Error('Request timed out');
    }
    if (error instanceof TypeError) {
      throw new Error('Network error — check your connection');
    }
    throw error;
  }
};

export const triageSymptoms = async (symptoms, isOffline, mock = false, sessionId = '') => {
  return await fetchWithTimeout(`${API_URL}/triage/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ symptoms, is_offline: isOffline, mock, session_id: sessionId })
  });
};

export const processMediScan = async (file, isOffline, mock = false, sessionId = '') => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('is_offline', isOffline);
  formData.append('mock', mock);
  formData.append('session_id', sessionId);
  return await fetchWithTimeout(`${API_URL}/mediscan/`, {
    method: 'POST',
    body: formData
  });
};

export const processLabSense = async (file, isOffline, mock = false, sessionId = '') => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('is_offline', isOffline);
  formData.append('mock', mock);
  formData.append('session_id', sessionId);
  return await fetchWithTimeout(`${API_URL}/labsense/`, {
    method: 'POST',
    body: formData
  });
};

export const processNutriScan = async (file, isOffline, mock = false, sessionId = '') => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('is_offline', isOffline);
  formData.append('mock', mock);
  formData.append('session_id', sessionId);
  return await fetchWithTimeout(`${API_URL}/nutriscan/`, {
    method: 'POST',
    body: formData
  });
};

export const processSkinSense = async (file, isOffline, mock = false, sessionId = '') => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('is_offline', isOffline);
  formData.append('mock', mock);
  formData.append('session_id', sessionId);
  return await fetchWithTimeout(`${API_URL}/skinsense/`, {
    method: 'POST',
    body: formData
  });
};

export const getSessionSummary = async (sessionId) => {
  return await fetchWithTimeout(`${API_URL}/session/summary?session_id=${sessionId}`);
};

export const endSession = async (sessionId) => {
  return await fetchWithTimeout(`${API_URL}/session/end`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session_id: sessionId })
  });
};

export const processChatbot = async (sessionId, message, isOffline, mock = false) => {
  return await fetchWithTimeout(`${API_URL}/chatbot/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session_id: sessionId, message, is_offline: isOffline, mock })
  });
};
