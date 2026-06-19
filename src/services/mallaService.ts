const API_URL = 'https://192.168.50.22:5002/api/curriculum';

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
  },
  async createCareer(name: string, totalSemesters: number) {
    const response = await fetch(`${API_URL}/careers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, totalSemesters })
    });
    if (!response.ok) throw new Error('Error creating career');
    return await response.json();
  },
  async createCourse(careerId: string, name: string, code: string, credits: number, semester: number, prerequisites: string[]) {
    const response = await fetch(`${API_URL}/courses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ careerId, name, code, credits, semester, prerequisites })
    });
    if (!response.ok) throw new Error('Error creating course');
    return await response.json();
  },
  async updateCourse(courseId: string, name: string, code: string, credits: number, semester: number, prerequisites: string[]) {
    const response = await fetch(`${API_URL}/courses/${courseId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, code, credits, semester, prerequisites })
    });
    if (!response.ok) throw new Error('Error updating course');
    return await response.json();
  },
  async deleteCourse(courseId: string) {
    const response = await fetch(`${API_URL}/courses/${courseId}`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Error deleting course');
    return await response.json();
  }
};
