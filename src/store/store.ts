import { reactive, watch } from 'vue';
import type {
  Subject,
  Task,
  GradeEvaluation,
  ScheduleItem,
  Classroom,
  AppState,
  UserAccount
} from '../types/models';
import {
  apiRegisterUser,
  apiLogin,
  apiLoadUserData,
  apiSyncUserData
} from '../services/apiService';

// Re-export type definitions so views can still import them if needed
export type { Subject, Task, GradeEvaluation, ScheduleItem, Classroom, AppState, UserAccount };

// Storage Keys
const STORAGE_KEY = 'gestuni_state_v2';

// Global Toast State
export const toastState = reactive({
  visible: false,
  message: '',
  type: 'success' as 'success' | 'error'
});

export function showToast(message: string, type: 'success' | 'error' = 'success'): void {
  toastState.message = message;
  toastState.type = type;
  toastState.visible = true;
  setTimeout(() => {
    toastState.visible = false;
  }, 4500); // Hide after 4.5s
}

// Reactive Store State
export const store = reactive<AppState>({
  session: {
    isLoggedIn: false,
    studentName: '',
    studentRun: '',
    career: '',
    avatarSeed: ''
  },
  subjects: [],
  tasks: [],
  grades: [],
  schedule: [],
  classrooms: []
});

// Helper to check if subject has all prerequisites approved
export function isPrerequisitesApproved(subject: Subject, allSubjects: Subject[]): boolean {
  if (!subject.prerequisites?.length) return true;
  return subject.prerequisites.every(prereqCode => {
    const prereq = allSubjects.find(s => s.code === prereqCode);
    return prereq?.status === 'Approved';
  });
}

function checkPrerequisitesStatus(): void {
  // Simple check: if a subject's prerequisites are no longer approved, and it is Cursando/Approved, warn or change its status if required.
  // We won't forcefully reset the user's status to prevent data loss, but we can update it logic-wise or mark it in UI.
  // However, we should verify that we don't allow approving a subject if prerequisites are not approved.
}

// Grades Calculations
export function calculateSubjectAverage(subjectId: string): number {
  const subjectGrades = store.grades.filter(g => g.subjectId === subjectId);
  if (subjectGrades.length === 0) return 0;
  
  let totalGradeWeight = 0;
  let totalWeight = 0;
  
  subjectGrades.forEach(g => {
    totalGradeWeight += g.grade * (g.weight / 100);
    totalWeight += g.weight;
  });
  
  if (totalWeight === 0) return 0;
  
  // Proportional average of graded items
  return totalGradeWeight / (totalWeight / 100);
}

export function updateSubjectRunningAverage(subjectId: string): void {
  const subject = store.subjects.find(s => s.id === subjectId);
  if (!subject) return;
  
  if (subject.status === 'Approved' && subject.grade !== null) {
    // Keep the actual final grade
    return;
  }
  
  const avg = calculateSubjectAverage(subjectId);
  if (avg > 0) {
    subject.grade = Number.parseFloat(avg.toFixed(2));
  } else {
    subject.grade = null;
  }
}

export function updateAllSubjectRunningAverages(): void {
  store.subjects.forEach(s => {
    updateSubjectRunningAverage(s.id);
  });
}

// Guardar estado en localStorage y sincronizar en MySQL si está logueado
export async function saveState(): Promise<void> {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    session: store.session,
    subjects: store.subjects,
    tasks: store.tasks,
    grades: store.grades,
    schedule: store.schedule,
    classrooms: store.classrooms
  }));

  // Sincronizar en base de datos si hay sesión activa
  if (store.session.isLoggedIn && store.session.studentRun) {
    try {
      const run = store.session.studentRun;
      const data = await apiSyncUserData(run, {
        subjects: store.subjects,
        tasks: store.tasks,
        grades: store.grades,
        schedule: store.schedule
      });
      if (data.success) {
        console.log('🔄 Sincronización exitosa con MySQL.');
        // Si el backend envía un mensaje de notificación de correo, lo mostramos
        if (data.message?.includes('correo electrónico')) {
          showToast(data.message, 'success');
        }
      } else {
        console.error('❌ Error en sincronización MySQL:', data.message);
        // Mostrar error de sincronización o envío de correo fallido
        showToast(data.message || 'Error al guardar los cambios en el servidor.', 'error');
      }
    } catch (error: any) {
      console.error('❌ Error al conectar con servidor para sincronizar:', error);
    }
  }
}

// Descargar datos académicos del alumno desde el servidor MySQL
export async function loadDataFromServer(run: string): Promise<boolean> {
  try {
    const data = await apiLoadUserData(run);
    if (data.success) {
      store.subjects = data.subjects || [];
      store.tasks = data.tasks || [];
      store.grades = data.grades || [];
      store.schedule = data.schedule || [];
      
      updateAllSubjectRunningAverages();
      
      // Guardar respaldo local
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        session: store.session,
        subjects: store.subjects,
        tasks: store.tasks,
        grades: store.grades,
        schedule: store.schedule,
        classrooms: store.classrooms
      }));
      console.log('✅ Datos académicos cargados desde MySQL con éxito.');
      return true;
    }
  } catch (error: any) {
    console.error('❌ Error al cargar datos desde el servidor MySQL:', error);
  }
  return false;
}

// Load state from localStorage or load default data
export function loadState(): void {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      const data = JSON.parse(stored);
      store.session = data.session || store.session;
      store.subjects = data.subjects || [];
      store.tasks = data.tasks || [];
      store.grades = data.grades || [];
      store.schedule = data.schedule || [];
      store.classrooms = data.classrooms || [];
      
      // Si el usuario ya estaba logueado, sincroniza los datos más recientes de MySQL en segundo plano
      if (store.session.isLoggedIn && store.session.studentRun) {
        loadDataFromServer(store.session.studentRun).catch(e => console.error(e));
      }
      
      // Sync grade averages just in case
      updateAllSubjectRunningAverages();
      return;
    } catch (e: any) {
      console.error('Error loading stored state:', e);
    }
  }
  
  // Set clean defaults
  store.subjects = [];
  store.grades = [];
  store.tasks = [];
  store.schedule = [];
  store.classrooms = [];
  
  updateAllSubjectRunningAverages();
  saveState().catch(e => console.error(e));
}

// Watch changes to save state automatically
watch(
  () => [store.session, store.subjects, store.tasks, store.grades, store.schedule, store.classrooms],
  () => {
    saveState().catch(e => console.error(e));
  },
  { deep: true }
);

// Account Actions
export async function registerUser(user: UserAccount): Promise<any> {
  try {
    const data = await apiRegisterUser(user);
    return data;
  } catch (error: any) {
    console.error('Error en registerUser:', error);
    return { success: false, message: 'No se pudo conectar con el servidor backend. Asegúrate de que esté corriendo.' };
  }
}

export async function login(run: string, passwordEntered: string): Promise<any> {
  try {
    // MOCK PARA PRUEBAS (Permite ingresar sin backend de Node)
    if (run.replace(/[^0-9kK]/g, '').toUpperCase() === '123456789') {
      store.session.studentName = 'Usuario de Prueba';
      store.session.studentRun = run;
      store.session.career = 'Ingeniería de Prueba';
      store.session.isLoggedIn = true;
      return { success: true };
    }

    const data = await apiLogin({ run, password: passwordEntered });
    if (data.success && data.user) {
      store.session.studentName = data.user.name;
      store.session.studentRun = data.user.run;
      store.session.career = data.user.career;
      store.session.token = data.token;
      store.session.isLoggedIn = true;
      
      // Cargar datos de MySQL antes de completar login
      await loadDataFromServer(data.user.run);
      
      saveState().catch(e => console.error(e));
      return { success: true };
    } else {
      return { success: false, message: data.message || 'Error al iniciar sesión.' };
    }
  } catch (error: any) {
    console.error('Error en login:', error);
    return { success: false, message: 'No se pudo conectar con el servidor backend. Asegúrate de que esté corriendo.' };
  }
}

export function logout(): void {
  store.session.isLoggedIn = false;
  store.session.studentName = '';
  store.session.studentRun = '';
  store.session.career = '';
  store.session.token = undefined;
  
  // Limpiar datos académicos al cerrar sesión por seguridad
  store.subjects = [];
  store.tasks = [];
  store.grades = [];
  store.schedule = [];
  
  saveState().catch(e => console.error(e));
}

// Subject CRUD
export function addSubject(subject: Omit<Subject, 'id' | 'grade'> & { grade?: number | null }): void {
  const id = Date.now().toString();
  const newSubject: Subject = {
    ...subject,
    id,
    grade: subject.status === 'Approved' ? (subject.grade ?? null) : null
  };
  store.subjects.push(newSubject);
  updateSubjectRunningAverage(id);
  saveState().catch(e => console.error(e));
}

export function updateSubject(id: string, updated: Partial<Subject>): void {
  const index = store.subjects.findIndex(s => s.id === id);
  if (index !== -1) {
    store.subjects[index] = { ...store.subjects[index], ...updated } as Subject;
    
    // If status changed to Approved, make sure grade has a value (e.g. 4.0 if null)
    if (updated.status === 'Approved' && store.subjects[index].grade === null) {
      store.subjects[index].grade = 4;
    }
    
    // If status is not approved, recalculate average
    if (updated.status !== 'Approved') {
      updateSubjectRunningAverage(id);
    }
    
    // Check prerequisites constraint cascade: if a prerequisite was unapproved, dependent subjects in current or approved state might need check
    checkPrerequisitesStatus();
    saveState().catch(e => console.error(e));
  }
}

export function deleteSubject(id: string): void {
  const codeToDelete = store.subjects.find(s => s.id === id)?.code;
  
  // Remove grades
  store.grades = store.grades.filter(g => g.subjectId !== id);
  // Remove tasks
  store.tasks = store.tasks.filter(t => t.subjectId !== id);
  // Remove schedule
  store.schedule = store.schedule.filter(s => s.subjectId !== id);
  // Remove subject
  store.subjects = store.subjects.filter(s => s.id !== id);
  
  // Cascade remove this code from prerequisites of others
  if (codeToDelete) {
    store.subjects.forEach(s => {
      s.prerequisites = s.prerequisites.filter(p => p !== codeToDelete);
    });
  }
  
  checkPrerequisitesStatus();
  saveState().catch(e => console.error(e));
}

export function finishSemester(): { approved: number, failed: number } {
  const currentSubjects = store.subjects.filter(s => s.status === 'Current');
  let approvedCount = 0;
  let failedCount = 0;
  let changed = false;

  currentSubjects.forEach(subject => {
    // Force average update in case it was out of sync
    const average = calculateSubjectAverage(subject.id);
    const isApproved = average >= 4.0;
    
    subject.status = isApproved ? 'Approved' : 'Failed';
    subject.grade = average;
    
    if (isApproved) {
      approvedCount++;
    } else {
      failedCount++;
    }
    changed = true;
  });

  if (changed) {
    checkPrerequisitesStatus();
    saveState().catch(e => console.error(e));
  }

  return { approved: approvedCount, failed: failedCount };
}

// Grades CRUD
export function addGrade(grade: Omit<GradeEvaluation, 'id'>): void {
  const id = Date.now().toString();
  store.grades.push({ ...grade, id });
  updateSubjectRunningAverage(grade.subjectId);
  saveState().catch(e => console.error(e));
}

export function deleteGrade(id: string): void {
  const grade = store.grades.find(g => g.id === id);
  if (grade) {
    store.grades = store.grades.filter(g => g.id !== id);
    updateSubjectRunningAverage(grade.subjectId);
    saveState().catch(e => console.error(e));
  }
}

export function updateGrade(id: string, updated: Partial<GradeEvaluation>): void {
  const index = store.grades.findIndex(g => g.id === id);
  if (index !== -1) {
    store.grades[index] = { ...store.grades[index], ...updated } as GradeEvaluation;
    updateSubjectRunningAverage(store.grades[index].subjectId);
    saveState().catch(e => console.error(e));
  }
}

// Tasks CRUD
export function addTask(task: Omit<Task, 'id'>): void {
  const id = Date.now().toString();
  store.tasks.push({ ...task, id });
  saveState().catch(e => console.error(e));
}

export function updateTask(id: string, updated: Partial<Task>): void {
  const index = store.tasks.findIndex(t => t.id === id);
  if (index !== -1) {
    store.tasks[index] = { ...store.tasks[index], ...updated } as Task;
    saveState().catch(e => console.error(e));
  }
}

export function deleteTask(id: string): void {
  store.tasks = store.tasks.filter(t => t.id !== id);
  saveState().catch(e => console.error(e));
}

// Schedule CRUD
export function addScheduleItem(item: Omit<ScheduleItem, 'id'>): void {
  const id = Date.now().toString();
  store.schedule.push({ ...item, id });
  saveState().catch(e => console.error(e));
}

export function deleteScheduleItem(id: string): void {
  store.schedule = store.schedule.filter(s => s.id !== id);
  saveState().catch(e => console.error(e));
}

// Career stats selectors
export function getApprovedCredits(): number {
  return store.subjects
    .filter(s => s.status === 'Approved')
    .reduce((sum, s) => sum + s.credits, 0);
}

export function getTotalCredits(): number {
  return store.subjects.reduce((sum, s) => sum + s.credits, 0);
}

export function getCurriculumProgress(): number {
  const total = getTotalCredits();
  if (total === 0) return 0;
  return Math.round((getApprovedCredits() / total) * 100);
}

// Overall GPA (Weighted by credits of approved subjects)
export function getGPA(): number {
  const approved = store.subjects.filter(s => s.status === 'Approved' && s.grade !== null);
  if (approved.length === 0) return 0;
  
  let weightedGradesSum = 0;
  let totalCredits = 0;
  
  approved.forEach(s => {
    weightedGradesSum += (s.grade || 0) * s.credits;
    totalCredits += s.credits;
  });
  
  if (totalCredits === 0) return 0;
  return Number.parseFloat((weightedGradesSum / totalCredits).toFixed(2));
}

// Semestral average (Current running average weighted by credits for current semester subjects)
export function getCurrentSemesterGPA(): number {
  const current = store.subjects.filter(s => s.status === 'Current');
  if (current.length === 0) return 0;
  
  let weightedGradesSum = 0;
  let totalCredits = 0;
  
  current.forEach(s => {
    const avg = calculateSubjectAverage(s.id);
    if (avg > 0) {
      weightedGradesSum += avg * s.credits;
      totalCredits += s.credits;
    }
  });
  
  if (totalCredits === 0) return 0;
  return Number.parseFloat((weightedGradesSum / totalCredits).toFixed(2));
}

// Initialize the store immediately
loadState();
