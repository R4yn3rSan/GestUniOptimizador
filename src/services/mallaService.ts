import { supabase } from './supabaseClient';

export const mallaService = {
  async getCareers(studentRun?: string) {
    // Por ahora, como la malla insertada es específicamente de Civil Informática,
    // retornamos esa carrera fija tal como solicitó el usuario.
    return [
      { id: 'ing_civil_info', name: 'Ingeniería Civil Informática', total_semesters: 10 }
    ];
  },
  
  async getCurriculum(careerId: string) {
    if (careerId === 'ing_civil_info') {
      const { data, error } = await supabase
        .from('institutional_subjects')
        .select('*')
        .order('semester', { ascending: true })
        .order('name', { ascending: true });
        
      if (error) {
        console.error('Error fetching curriculum from Supabase:', error);
        throw new Error(error.message);
      }
      return data || [];
    }
    return [];
  },
  
  async createCareer(name: string, totalSemesters: number, studentRun?: string) {
    console.warn('createCareer no está implementado en la migración Serverless todavía');
    return null;
  },
  async createCourse(careerId: string, courseData: any) {
    console.warn('createCourse no está implementado en la migración Serverless todavía');
    return null;
  },
  async updateCourse(courseId: string, courseData: any) {
    console.warn('updateCourse no está implementado en la migración Serverless todavía');
    return null;
  },
  async deleteCourse(courseId: string) {
    console.warn('deleteCourse no está implementado en la migración Serverless todavía');
    return null;
  }
};
