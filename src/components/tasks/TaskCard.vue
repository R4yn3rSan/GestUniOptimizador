<script setup lang="ts">
import type { Task } from '../../types/models';
import { 
  Clock, CheckSquare, X, ArrowRight, ArrowLeft, Check, GraduationCap, Mail
} from '@lucide/vue';

const props = defineProps<{
  task: Task;
  subjectCode: string;
  subjectColor: string;
  priorityLabel: string;
  priorityBadgeClass: string;
  isOverdue: boolean;
}>();

const emit = defineEmits<{
  (e: 'edit', task: Task): void;
  (e: 'move', task: Task, direction: 'forward' | 'backward', event: Event): void;
  (e: 'toggleDone', task: Task, event: Event): void;
}>();
</script>

<template>
  <div 
    class="task-card"
    :class="{ 'card-overdue': isOverdue, 'task-completed': task.status === 'Done' }"
    @click="emit('edit', task)"
  >
    <div class="task-card-header">
      <span 
        class="task-subject-code" 
        :style="{ backgroundColor: subjectColor + '15', color: subjectColor }"
      >
        {{ subjectCode }}
      </span>
      <span class="badge" :class="priorityBadgeClass">
        {{ priorityLabel }}
      </span>
    </div>

    <!-- Exam indicator -->
    <div class="task-type-badge text-warning" v-if="task.type === 'exam'">
      <GraduationCap class="badge-icon" />
      <span>Prueba / Certamen</span>
    </div>

    <h4 class="task-card-title">{{ task.title }}</h4>
    
    <p class="task-card-desc" v-if="task.description">{{ task.description }}</p>

    <!-- Syllabus preview -->
    <div class="task-syllabus-preview" v-if="task.type === 'exam' && task.syllabus">
      <span class="syllabus-lbl">Temario:</span> {{ task.syllabus }}
    </div>

    <!-- Mail notification active indicator -->
    <div class="task-mail-notification-indicator" v-if="task.emailNotification">
      <Mail class="mail-indicator-icon" />
      <span>Alerta por correo activa</span>
    </div>

    <div class="task-card-footer">
      <div v-if="task.status !== 'Done'" class="task-date" :class="{ 'text-danger': isOverdue }">
        <Clock class="task-footer-icon" />
        <span>{{ task.dueDate }}</span>
        <span v-if="isOverdue" class="overdue-tag">Atrasado</span>
      </div>
      <div v-else class="task-date">
        <CheckSquare class="task-footer-icon text-success" />
        <span>Completada</span>
      </div>
      
      <div class="quick-nav-actions">
        <button 
          v-if="task.status === 'Doing' || task.status === 'Done'" 
          class="btn-quick-nav" 
          @click="emit('move', task, 'backward', $event)" 
          title="Mover atrás"
        >
          <ArrowLeft />
        </button>

        <button 
          v-if="task.status !== 'Done'"
          class="btn-quick-nav done-quick" 
          @click="emit('toggleDone', task, $event)" 
          title="Marcar como Completada"
        >
          <Check />
        </button>

        <button 
          v-if="task.status === 'Done'"
          class="btn-quick-nav done-quick completed" 
          @click="emit('toggleDone', task, $event)" 
          title="Reabrir Tarea"
        >
          <X />
        </button>

        <button 
          v-if="task.status === 'Todo' || task.status === 'Doing'"
          class="btn-quick-nav" 
          @click="emit('move', task, 'forward', $event)" 
          title="Mover adelante"
        >
          <ArrowRight />
        </button>
      </div>
    </div>
  </div>
</template>
