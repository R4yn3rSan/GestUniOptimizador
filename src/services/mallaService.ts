const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
const API_URL = isLocal ? 'http://localhost:3000/api/curriculum' : 'http://192.168.50.22:5002/api/curriculum';

export const mallaService = {
  async getCareers(studentRun?: string) {
    const response = await fetch(`${API_URL}/careers${studentRun ? `?run=${studentRun}` : ''}`);
    if (!response.ok) throw new Error('Error fetching careers');
    return await response.json();
  },
  async getCurriculum(careerId: string) {
    const response = await fetch(`${API_URL}/${careerId}`);
    if (!response.ok) throw new Error('Error fetching curriculum');
    return await response.json();
  },
  async createCareer(name: string, totalSemesters: number, studentRun?: string) {
    const response = await fetch(`${API_URL}/careers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, totalSemesters, run: studentRun })
    });
    if (!response.ok) throw new Error('Error creating career');
    return await response.json();
  },
  async createCourse(
    careerId: string, 
    name: string, 
    code: string, 
    credits: number, 
    semester: number, 
    prerequisites: string[],
    day_of_week?: number | null,
    start_time?: string | null,
    end_time?: string | null,
    classroom?: string | null,
    teacher?: string | null
  ) {
    const response = await fetch(`${API_URL}/courses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        careerId, name, code, credits, semester, prerequisites,
        day_of_week, start_time, end_time, classroom, teacher
      })
    });
    if (!response.ok) throw new Error('Error creating course');
    return await response.json();
  },
  async updateCourse(
    courseId: string, 
    name: string, 
    code: string, 
    credits: number, 
    semester: number, 
    prerequisites: string[],
    day_of_week?: number | null,
    start_time?: string | null,
    end_time?: string | null,
    classroom?: string | null,
    teacher?: string | null
  ) {
    const response = await fetch(`${API_URL}/courses/${courseId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        name, code, credits, semester, prerequisites,
        day_of_week, start_time, end_time, classroom, teacher
      })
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
