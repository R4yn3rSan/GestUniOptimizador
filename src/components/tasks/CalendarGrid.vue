<script setup lang="ts">
import { ChevronLeft, ChevronRight, GraduationCap, CheckSquare } from '@lucide/vue';
import type { Task } from '../../types/models';

const props = defineProps<{
  currentMonthName: string;
  currentYear: number;
  calendarDays: any[];
  getTasksForDate: (dateStr: string) => Task[];
  getSubjectForTask: (task: Task) => any;
}>();

const emit = defineEmits<{
  (e: 'prevMonth'): void;
  (e: 'nextMonth'): void;
  (e: 'goToToday'): void;
  (e: 'openAdd', status: 'Todo', dateStr: string): void;
  (e: 'editTask', task: Task): void;
}>();
</script>

<template>
  <div class="calendar-view glass-panel animate-fade-in">
    <div class="calendar-nav-bar">
      <div class="calendar-nav-controls">
        <button class="btn btn-icon-only" @click="emit('prevMonth')" title="Mes Anterior">
          <ChevronLeft />
        </button>
        <h2 class="calendar-month-year">{{ currentMonthName }} {{ currentYear }}</h2>
        <button class="btn btn-icon-only" @click="emit('nextMonth')" title="Siguiente Mes">
          <ChevronRight />
        </button>
      </div>
      <button class="btn btn-secondary btn-today" @click="emit('goToToday')">Hoy</button>
    </div>

    <div class="calendar-grid">
      <!-- Day headers -->
      <div class="calendar-day-name">Dom</div>
      <div class="calendar-day-name">Lun</div>
      <div class="calendar-day-name">Mar</div>
      <div class="calendar-day-name">Mié</div>
      <div class="calendar-day-name">Jue</div>
      <div class="calendar-day-name">Vie</div>
      <div class="calendar-day-name">Sáb</div>

      <!-- Calendar cells -->
      <div 
        v-for="cell in calendarDays" 
        :key="cell.dateString"
        class="calendar-day-cell"
        :class="{ 
          'cell-outside': !cell.isCurrentMonth,
          'cell-today': cell.isToday
        }"
        @click="emit('openAdd', 'Todo', cell.dateString)"
      >
        <div class="cell-day-number-row">
          <span class="cell-day-number" :class="{ 'text-muted-month': !cell.isCurrentMonth }">{{ cell.dayNumber }}</span>
          <span v-if="cell.isToday" class="cell-today-indicator" title="Hoy">Hoy</span>
        </div>
        
        <div class="cell-events-list">
          <div 
            v-for="task in getTasksForDate(cell.dateString)"
            :key="task.id"
            class="event-pill"
            :style="{ 
              borderLeftColor: getSubjectForTask(task).color,
              backgroundColor: getSubjectForTask(task).color + '15',
              color: getSubjectForTask(task).color
            }"
            :class="{ 'event-done': task.status === 'Done' }"
            @click.stop="emit('editTask', task)"
            :title="`${task.type === 'exam' ? '📋 Prueba: ' : '✏️ Tarea: '}${task.title} - ${getSubjectForTask(task).code}`"
          >
            <GraduationCap v-if="task.type === 'exam'" class="event-pill-icon" />
            <CheckSquare v-else class="event-pill-icon" />
            <span class="event-pill-title">{{ task.title }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
