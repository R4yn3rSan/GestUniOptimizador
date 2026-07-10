import { getAuthHeaders } from './apiService';

const isLocal = globalThis.window !== undefined && (globalThis.window.location.hostname === 'localhost' || globalThis.window.location.hostname === '127.0.0.1');
const API_URL = isLocal ? 'http://localhost:3000/api/curriculum' : 'http://192.168.50.22:5002/api/curriculum';

export const mallaService = {
  async getCareers(studentRun?: string) {
    const query = studentRun ? '?run=' + studentRun : '';
    const response = await fetch(`${API_URL}/careers${query}`, {
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Error fetching careers');
    return await response.json();
  },
  async getCurriculum(careerId: string) {
    const response = await fetch(`${API_URL}/${careerId}`, {
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Error fetching curriculum');
    return await response.json();
  },
  async createCareer(name: string, totalSemesters: number, studentRun?: string) {
    const response = await fetch(`${API_URL}/careers`, {
      method: 'POST',
      headers: getAuthHeaders('application/json'),
      body: JSON.stringify({ name, totalSemesters, run: studentRun })
    });
    if (!response.ok) throw new Error('Error creating career');
    return await response.json();
  },
  async createCourse(careerId: string, courseData: any) {
    const response = await fetch(`${API_URL}/courses`, {
      method: 'POST',
      headers: getAuthHeaders('application/json'),
      body: JSON.stringify({ careerId, ...courseData })
    });
    if (!response.ok) throw new Error('Error creating course');
    return await response.json();
  },
  async updateCourse(courseId: string, courseData: any) {
    const response = await fetch(`${API_URL}/courses/${courseId}`, {
      method: 'PUT',
      headers: getAuthHeaders('application/json'),
      body: JSON.stringify(courseData)
    });
    if (!response.ok) throw new Error('Error updating course');
    return await response.json();
  },
  async deleteCourse(courseId: string) {
    const response = await fetch(`${API_URL}/courses/${courseId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (!response.ok) throw new Error('Error deleting course');
    return await response.json();
  }
};
