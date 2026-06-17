const API_URL = 'http://localhost:3000/api/preferences';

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
