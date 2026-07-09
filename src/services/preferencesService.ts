const isLocal = typeof globalThis.window !== 'undefined' && (globalThis.window.location.hostname === 'localhost' || globalThis.window.location.hostname === '127.0.0.1');
const API_URL = isLocal ? 'http://localhost:3000/api/preferences' : 'http://192.168.50.22:5002/api/preferences';

export const preferencesService = {
  async getPreferences(userRun: string) {
    const response = await fetch(`${API_URL}/${userRun}`);
    if (!response.ok) throw new Error('Error fetching preferences');
    return await response.json();
  },
  async updatePreferences(userRun: string, preferences: any) {
    const response = await fetch(`${API_URL}/${userRun}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(preferences)
    });
    if (!response.ok) throw new Error('Error updating preferences');
    return await response.json();
  }
};
