const API_URL = 'http://localhost:3000/api/curriculum';

export const mallaService = {
  async getCareers() {
    const response = await fetch(`${API_URL}/careers`);
    if (!response.ok) throw new Error('Error fetching careers');
    return await response.json();
  },
  async getCurriculum(careerId: string) {
    const response = await fetch(`${API_URL}/${careerId}`);
    if (!response.ok) throw new Error('Error fetching curriculum');
    return await response.json();
  }
};
