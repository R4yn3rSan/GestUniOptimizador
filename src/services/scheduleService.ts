import { getAuthHeaders } from './apiService';

const isLocal = globalThis.window !== undefined && (globalThis.window.location.hostname === 'localhost' || globalThis.window.location.hostname === '127.0.0.1');
const API_URL = isLocal ? 'http://localhost:3000/api/schedule' : 'http://192.168.50.22:5002/api/schedule';

export const scheduleService = {
  async getAvailableSections() {
    const response = await fetch(`${API_URL}/sections`, {
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Error fetching sections');
    return await response.json();
  },
  async getUserSchedule(userRun: string) {
    const response = await fetch(`${API_URL}/${userRun}`, {
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Error fetching user schedule');
    return await response.json();
  },
  async enrollSection(userRun: string, sectionId: string) {
    const response = await fetch(`${API_URL}/${userRun}/enroll`, {
      method: 'POST',
      headers: getAuthHeaders('application/json'),
      body: JSON.stringify({ sectionId })
    });
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || 'Error enrolling');
    }
    return await response.json();
  },
  async dropSection(userRun: string, sectionId: string) {
    const response = await fetch(`${API_URL}/${userRun}/drop/${sectionId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Error dropping section');
    return await response.json();
  }
};
