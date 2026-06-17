<script setup lang="ts">
import { PlusCircle } from '@lucide/vue';
import type { Task } from '../../types/models';
import TaskCard from './TaskCard.vue';

const props = defineProps<{
  todoTasks: Task[];
  doingTasks: Task[];
  doneTasks: Task[];
  getSubjectForTask: (task: Task) => any;
  isOverdue: (task: Task) => boolean;
}>();

const emit = defineEmits<{
  (e: 'openAdd', status: 'Todo' | 'Doing' | 'Done'): void;
  (e: 'editTask', task: Task): void;
  (e: 'moveTask', task: Task, direction: 'forward' | 'backward', event: Event): void;
  (e: 'toggleDone', task: Task, event: Event): void;
}>();

const getPriorityLabel = (priority: 'High' | 'Medium' | 'Low') => {
  switch (priority) {
    case 'High': return 'Alta';
    case 'Medium': return 'Media';
    case 'Low': return 'Baja';
  }
};

const getPriorityBadgeClass = (priority: 'High' | 'Medium' | 'Low') => {
  switch (priority) {
    case 'High': return 'badge-danger';
    case 'Medium': return 'badge-warning';
    case 'Low': return 'badge-info';
  }
};
</script>

<template>
  <div class="kanban-board animate-fade-in">
    <!-- COLUMN 1: TODO -->
    <div class="kanban-column glass-panel">
      <div class="column-header">
        <div class="col-title-row">
          <span class="status-indicator indicator-todo"></span>
          <h3>Por Hacer</h3>
        </div>
        <span class="column-count">{{ todoTasks.length }}</span>
      </div>
      
      <div class="column-body">
        <div class="tasks-stack">
          <TaskCard 
            v-for="task in todoTasks" 
            :key="task.id"
            :task="task"
            :subjectCode="getSubjectForTask(task).code"
            :subjectColor="getSubjectForTask(task).color"
            :priorityLabel="getPriorityLabel(task.priority)"
            :priorityBadgeClass="getPriorityBadgeClass(task.priority)"
            :isOverdue="isOverdue(task)"
            @edit="emit('editTask', $event)"
            @move="(t, d, ev) => emit('moveTask', t, d, ev)"
            @toggleDone="(t, ev) => emit('toggleDone', t, ev)"
          />
          <div v-if="todoTasks.length === 0" class="empty-column-placeholder">
            No hay tareas por hacer.
          </div>
        </div>
        <button class="btn btn-ghost add-task-col-btn" @click="emit('openAdd', 'Todo')">
          <PlusCircle class="btn-icon" /> Agregar Tarea
        </button>
      </div>
    </div>

    <!-- COLUMN 2: DOING -->
    <div class="kanban-column glass-panel">
      <div class="column-header">
        <div class="col-title-row">
          <span class="status-indicator indicator-doing"></span>
          <h3>En Progreso</h3>
        </div>
        <span class="column-count">{{ doingTasks.length }}</span>
      </div>
      
      <div class="column-body">
        <div class="tasks-stack">
          <TaskCard 
            v-for="task in doingTasks" 
            :key="task.id"
            :task="task"
            :subjectCode="getSubjectForTask(task).code"
            :subjectColor="getSubjectForTask(task).color"
            :priorityLabel="getPriorityLabel(task.priority)"
            :priorityBadgeClass="getPriorityBadgeClass(task.priority)"
            :isOverdue="isOverdue(task)"
            @edit="emit('editTask', $event)"
            @move="(t, d, ev) => emit('moveTask', t, d, ev)"
            @toggleDone="(t, ev) => emit('toggleDone', t, ev)"
          />
          <div v-if="doingTasks.length === 0" class="empty-column-placeholder">
            No hay tareas en progreso.
          </div>
        </div>
        <button class="btn btn-ghost add-task-col-btn" @click="emit('openAdd', 'Doing')">
          <PlusCircle class="btn-icon" /> Agregar Tarea
        </button>
      </div>
    </div>

    <!-- COLUMN 3: DONE -->
    <div class="kanban-column glass-panel">
      <div class="column-header">
        <div class="col-title-row">
          <span class="status-indicator indicator-done"></span>
          <h3>Completado</h3>
        </div>
        <span class="column-count">{{ doneTasks.length }}</span>
      </div>
      
      <div class="column-body">
        <div class="tasks-stack">
          <TaskCard 
            v-for="task in doneTasks" 
            :key="task.id"
            :task="task"
            :subjectCode="getSubjectForTask(task).code"
            :subjectColor="getSubjectForTask(task).color"
            :priorityLabel="getPriorityLabel(task.priority)"
            :priorityBadgeClass="getPriorityBadgeClass(task.priority)"
            :isOverdue="isOverdue(task)"
            @edit="emit('editTask', $event)"
            @move="(t, d, ev) => emit('moveTask', t, d, ev)"
            @toggleDone="(t, ev) => emit('toggleDone', t, ev)"
          />
          <div v-if="doneTasks.length === 0" class="empty-column-placeholder">
            No hay tareas completadas.
          </div>
        </div>
        <button class="btn btn-ghost add-task-col-btn" @click="emit('openAdd', 'Done')">
          <PlusCircle class="btn-icon" /> Agregar Tarea
        </button>
      </div>
    </div>
  </div>
</template>
