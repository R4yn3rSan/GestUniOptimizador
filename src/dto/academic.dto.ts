import type { Subject, Task, GradeEvaluation, ScheduleItem } from '../types/models';

export interface UserDataResponseDto {
  success: boolean;
  message?: string;
  subjects: Subject[];
  tasks: Task[];
  grades: GradeEvaluation[];
  schedule: ScheduleItem[];
}

export interface SyncRequestDto {
  subjects: Subject[];
  tasks: Task[];
  grades: GradeEvaluation[];
  schedule: ScheduleItem[];
}

export interface SyncResponseDto {
  success: boolean;
  message: string;
}
