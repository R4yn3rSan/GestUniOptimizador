export interface Subject {
  id: string;
  name: string;
  code: string;
  credits: number;
  grade: number | null; // Final grade for approved subjects, or current running average
  status: 'Approved' | 'Current' | 'Pending' | 'Failed';
  prerequisites: string[]; // List of subject codes (not IDs)
  semester: number;
  color: string;
}

export type TaskPriority = 'High' | 'Medium' | 'Low';
export type TaskStatus = 'Todo' | 'Doing' | 'Done';
export type TaskType = 'task' | 'exam';

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  subjectId: string;
  priority: TaskPriority;
  status: TaskStatus;
  type?: TaskType; // Optional for backward compatibility, default is 'task'
  syllabus?: string; // Content of the exam/test
  emailNotification?: boolean; // Send email alert in future
  emailAddress?: string; // Student email
}

export interface GradeEvaluation {
  id: string;
  subjectId: string;
  name: string;
  grade: number;
  weight: number; // percentage (e.g., 30 means 30%)
}

export interface ScheduleItem {
  id: string;
  subjectId: string;
  day: number; // 1 = Lunes, 2 = Martes, 3 = Miércoles, 4 = Jueves, 5 = Viernes, 6 = Sábado
  timeStart: string; // e.g. "08:30"
  timeEnd: string; // e.g. "10:00"
  classroom: string;
  teacher: string;
}

export interface Classroom {
  id: string;
  name: string;
  building: string;
  capacity: number;
  hasProjector: boolean;
  hasAC: boolean;
  features: string[];
}

export interface UserSession {
  isLoggedIn: boolean;
  studentName: string;
  studentRun: string;
  career: string;
  avatarSeed: string;
  token?: string;
}

export interface AppState {
  session: UserSession;
  subjects: Subject[];
  tasks: Task[];
  grades: GradeEvaluation[];
  schedule: ScheduleItem[];
  classrooms: Classroom[];
}

export interface UserAccount {
  name: string;
  run: string;
  career: string;
  password?: string;
}
