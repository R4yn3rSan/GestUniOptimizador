<script setup lang="ts">
import { computed, ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { 
  store, 
  getGPA, 
  getApprovedCredits, 
  getCurrentSemesterGPA,
  updateTask
} from '../store/store';
import { 
  GraduationCap, 
  Award, 
  Clock, 
  Calendar, 
  CheckCircle2, 
  ArrowRight,
  AlertCircle,
  Calculator
} from '@lucide/vue';
import { supabase } from '../services/supabaseClient';

const router = useRouter();

// Current Date and Simulation Time
const currentDateStr = computed(() => {
  const options: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  return new Date().toLocaleDateString('es-CL', options);
});

// Stats
const gpa = computed(() => getGPA());
const semesterGpa = computed(() => getCurrentSemesterGPA());
const approvedCredits = computed(() => getApprovedCredits());

const totalMallaCredits = ref(0);
const totalMallaSubjectsCount = ref(0);

onMounted(async () => {
  const { data, error } = await supabase.from('institutional_subjects').select('credits');
  if (data) {
    totalMallaSubjectsCount.value = data.length;
    totalMallaCredits.value = data.reduce((acc, curr) => acc + curr.credits, 0);
  }
});

const trueProgress = computed(() => {
  if (totalMallaCredits.value === 0) return 0;
  return Math.round((approvedCredits.value / totalMallaCredits.value) * 100);
});

// Upcoming events from calendar
const upcomingEvents = computed(() => {
  return store.tasks
    .filter(t => t.status !== 'Done')
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 4)
    .map(event => {
      const subject = store.subjects.find(s => s.id === event.subjectId);
      return {
        ...event,
        subjectName: subject ? subject.name : 'General',
        color: subject ? subject.color : '#6366f1'
      };
    });
});

// Get urgent tasks (Uncompleted, sorted by due date)
const urgentTasks = computed(() => {
  return store.tasks
    .filter(t => t.status !== 'Done')
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 4)
    .map(task => {
      const subject = store.subjects.find(s => s.id === task.subjectId);
      return {
        ...task,
        subjectName: subject ? subject.name : 'General',
        color: subject ? subject.color : '#94a3b8'
      };
    });
});

const toggleTaskComplete = (taskId: string) => {
  updateTask(taskId, { status: 'Done' });
};

const getPriorityBadgeClass = (priority: string) => {
  if (priority === 'High') return 'badge-danger';
  if (priority === 'Medium') return 'badge-warning';
  return 'badge-primary';
};

const getPriorityLabel = (priority: string) => {
  if (priority === 'High') return 'Alta';
  if (priority === 'Medium') return 'Media';
  return 'Baja';
};

const navigateTo = (viewName: string) => {
  router.push({ name: viewName });
};
</script>

<template>
  <div class="dashboard-container animate-fade-in">
    <!-- Welcome banner -->
    <div class="welcome-banner glass-panel">
      <div class="welcome-text">
        <span class="date-badge"><Calendar class="banner-date-icon" /> {{ currentDateStr }}</span>
        <h1>¡Bienvenido, {{ store.session.studentName }}!</h1>
        <p>Aquí tienes un resumen de tu estado académico para hoy. Tu promedio acumulado va excelente.</p>
      </div>
    </div>

    <!-- Stats Grid -->
    <div class="stats-grid">
      <!-- GPA Card -->
      <div class="stat-card glass-panel" @click="navigateTo('Promedio')">
        <div class="stat-icon-wrapper gpa-icon">
          <Award />
        </div>
        <div class="stat-content">
          <p class="stat-label">PGA (Promedio General)</p>
          <h3 class="stat-value">{{ gpa.toFixed(2) }}</h3>
          <div class="stat-bar-container">
            <div class="stat-bar" :style="{ width: `${(gpa / 7) * 100}%`, backgroundColor: gpa >= 4 ? 'var(--success)' : 'var(--danger)' }"></div>
          </div>
          <p class="stat-subtext" :style="{ color: gpa > 0 ? (gpa >= 4 ? 'var(--success)' : 'var(--danger)') : 'var(--text-muted)' }">
            <span v-if="gpa === 0">Estado: Sin evaluar</span>
            <span v-else>{{ gpa >= 4 ? 'Estado: Aprobado' : 'Estado: Riesgo Académico' }}</span>
          </p>
        </div>
      </div>

      <!-- Semester GPA Card -->
      <div class="stat-card glass-panel" @click="navigateTo('Promedio')">
        <div class="stat-icon-wrapper semester-icon">
          <Calculator />
        </div>
        <div class="stat-content">
          <p class="stat-label">Promedio del Semestre</p>
          <h3 class="stat-value">{{ semesterGpa > 0 ? semesterGpa.toFixed(2) : 'Sin notas' }}</h3>
          <div class="stat-bar-container">
            <div class="stat-bar" :style="{ width: `${((semesterGpa || 4) / 7) * 100}%`, backgroundColor: semesterGpa >= 4 ? 'var(--primary)' : 'var(--text-muted)' }"></div>
          </div>
          <p class="stat-subtext">Ramos cursando: {{ store.subjects.filter(s => s.status === 'Current').length }}</p>
        </div>
      </div>

      <!-- Approved Credits Card -->
      <div class="stat-card glass-panel" @click="navigateTo('MallaCurricular')">
        <div class="stat-icon-wrapper credits-icon">
          <GraduationCap />
        </div>
        <div class="stat-content">
          <p class="stat-label">Créditos Aprobados</p>
          <h3 class="stat-value">{{ approvedCredits }} <span class="max-val">/ {{ totalMallaCredits || '...' }}</span></h3>
          <div class="stat-bar-container">
            <div class="stat-bar" :style="{ width: `${(approvedCredits / (totalMallaCredits || 1)) * 100}%`, backgroundColor: 'var(--accent)' }"></div>
          </div>
          <p class="stat-subtext">Equivale al {{ trueProgress }}% de la carrera</p>
        </div>
      </div>

      <!-- Progress Circle Card -->
      <div class="stat-card glass-panel progress-circle-card" @click="navigateTo('MallaCurricular')">
        <div class="progress-svg-wrapper">
          <svg class="progress-ring" width="80" height="80">
            <circle class="progress-ring-bg" stroke="var(--border-color)" stroke-width="6" fill="transparent" r="32" cx="40" cy="40"/>
            <circle 
              class="progress-ring-bar" 
              stroke="var(--primary)" 
              stroke-width="6" 
              fill="transparent" 
              r="32" 
              cx="40" 
              cy="40"
              :stroke-dasharray="2 * Math.PI * 32"
              :stroke-dashoffset="2 * Math.PI * 32 * (1 - trueProgress / 100)"
            />
          </svg>
          <div class="progress-text">{{ trueProgress }}%</div>
        </div>
        <div class="stat-content">
          <p class="stat-label">Avance Curricular</p>
          <h3 class="stat-value-sm">Malla Académica</h3>
          <p class="stat-subtext">Ramos aprobados: {{ store.subjects.filter(s => s.status === 'Approved').length }} / {{ totalMallaSubjectsCount || '...' }}</p>
        </div>
      </div>
    </div>

    <!-- Main Dashboard Panels -->
    <div class="dashboard-panels-grid">
      <!-- Upcoming Events -->
      <div class="panel-card glass-panel">
        <div class="panel-header">
          <div class="panel-header-title">
            <Calendar class="panel-icon icon-purple" />
            <h3>Próximos Eventos en Calendario</h3>
          </div>
          <button class="btn btn-ghost btn-sm" @click="navigateTo('Tareas')">
            Ver Calendario Completo <ArrowRight class="btn-arrow" />
          </button>
        </div>

        <div class="panel-body">
          <div class="classes-list" v-if="upcomingEvents.length > 0">
            <div 
              v-for="evt in upcomingEvents" 
              :key="evt.id" 
              class="class-item"
              :style="{ borderLeftColor: evt.color }"
            >
              <div class="class-time-block">
                <span class="class-time" style="font-size: 0.85rem;">{{ evt.dueDate }}</span>
              </div>
              <div class="class-info-block">
                <h4 style="display: flex; align-items: center; gap: 0.5rem; font-size: 0.95rem;">
                  <GraduationCap v-if="evt.type === 'exam'" class="detail-icon text-warning" style="width: 16px; height: 16px;" />
                  {{ evt.title }}
                </h4>
                <div class="class-details" style="margin-top: 0.25rem;">
                  <span class="class-detail-item" :style="{ backgroundColor: evt.color + '15', color: evt.color, padding: '0.1rem 0.4rem', borderRadius: '4px', fontWeight: 'bold' }">
                    {{ evt.subjectName }}
                  </span>
                  <span class="class-detail-item" v-if="evt.type === 'exam'">
                    📝 Prueba
                  </span>
                  <span class="class-detail-item" v-else>
                    ✏️ Tarea
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          <div class="no-classes" v-else>
            <div class="no-classes-icon">🎉</div>
            <p>¡No tienes eventos programados!</p>
            <span class="no-classes-sub">Tu calendario está libre de pendientes por ahora.</span>
          </div>
        </div>
      </div>

      <!-- Pending Tasks -->
      <div class="panel-card glass-panel">
        <div class="panel-header">
          <div class="panel-header-title">
            <CheckCircle2 class="panel-icon icon-blue" />
            <h3>Tareas Pendientes Urgentes</h3>
          </div>
          <button class="btn btn-ghost btn-sm" @click="navigateTo('Tareas')">
            Ver Kanban <ArrowRight class="btn-arrow" />
          </button>
        </div>

        <div class="panel-body">
          <div class="tasks-quick-list" v-if="urgentTasks.length > 0">
            <div 
              v-for="task in urgentTasks" 
              :key="task.id" 
              class="quick-task-item"
              :class="{ 'task-overdue': new Date(task.dueDate) < new Date() && task.status !== 'Done' }"
            >
              <button class="checkbox-btn" @click="toggleTaskComplete(task.id)" title="Marcar como completada">
                <div class="checkbox-circle"></div>
              </button>
              <div class="quick-task-content">
                <div class="quick-task-title-row">
                  <h4>{{ task.title }}</h4>
                  <span class="badge" :class="getPriorityBadgeClass(task.priority)">
                    {{ getPriorityLabel(task.priority) }}
                  </span>
                </div>
                <div class="quick-task-info">
                  <span class="task-subject-tag" :style="{ backgroundColor: task.color + '20', color: task.color }">
                    {{ task.subjectName }}
                  </span>
                  <span class="task-due-date">
                    <Clock class="info-icon" /> Entrega: {{ task.dueDate }}
                    <span v-if="new Date(task.dueDate) < new Date()" class="overdue-warning">
                      <AlertCircle class="overdue-icon" /> Atrasada
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div class="no-tasks" v-else>
            <div class="no-tasks-icon">✅</div>
            <p>¡Estás al día con tus deberes!</p>
            <span class="no-tasks-sub">No quedan tareas pendientes en tu lista.</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dashboard-container {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

/* Welcome Banner styling */
.welcome-banner {
  padding: 2.25rem;
  border-radius: var(--radius-lg);
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, var(--bg-surface-glass) 0%, rgba(99, 102, 241, 0.04) 100%);
}

.date-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--primary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  background-color: var(--primary-light);
  padding: 0.35rem 0.75rem;
  border-radius: 9999px;
  margin-bottom: 1rem;
}

.banner-date-icon {
  width: 14px;
  height: 14px;
}

.welcome-text h1 {
  font-size: 2.25rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  margin-bottom: 0.5rem;
  font-family: var(--font-display);
}

.welcome-text p {
  color: var(--text-secondary);
  font-size: 1rem;
  max-width: 600px;
}

.weather-widget {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  text-align: right;
}

.weather-widget .temp {
  font-size: 2.25rem;
  font-weight: 800;
  font-family: var(--font-display);
  color: var(--text-primary);
}

.weather-widget .weather-desc {
  font-size: 0.85rem;
  color: var(--text-secondary);
  font-weight: 500;
}

/* Stats grid styling */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.5rem;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding: 1.5rem;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.stat-icon-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: var(--radius-sm);
  color: #ffffff;
  flex-shrink: 0;
}

.gpa-icon {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  box-shadow: 0 4px 10px rgba(245, 158, 11, 0.25);
}

.semester-icon {
  background: linear-gradient(135deg, var(--primary) 0%, var(--primary-hover) 100%);
  box-shadow: 0 4px 10px var(--primary-glow);
}

.credits-icon {
  background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%);
  box-shadow: 0 4px 10px rgba(6, 182, 212, 0.25);
}

.stat-content {
  flex-grow: 1;
}

.stat-label {
  font-size: 0.8rem;
  color: var(--text-secondary);
  font-weight: 500;
}

.stat-value {
  font-size: 1.75rem;
  font-weight: 800;
  font-family: var(--font-display);
  margin-top: 0.15rem;
}

.max-val {
  font-size: 1rem;
  color: var(--text-muted);
  font-weight: 500;
}

.stat-bar-container {
  height: 4px;
  background-color: var(--border-color);
  border-radius: 9999px;
  margin: 0.5rem 0;
  overflow: hidden;
}

.stat-bar {
  height: 100%;
  border-radius: 9999px;
}

.stat-subtext {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-muted);
}

/* Progress circle card specific style */
.progress-circle-card {
  padding-left: 1.25rem;
  gap: 1.5rem;
}

.progress-svg-wrapper {
  position: relative;
  width: 80px;
  height: 80px;
  flex-shrink: 0;
}

.progress-ring-bar {
  transform: rotate(-90deg);
  transform-origin: 50% 50%;
  transition: stroke-dashoffset 0.5s ease;
}

.progress-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 0.95rem;
  color: var(--text-primary);
}

.stat-value-sm {
  font-size: 1.2rem;
  font-weight: 700;
  font-family: var(--font-display);
}

/* Panels section styling */
.dashboard-panels-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
}

@media (max-width: 1024px) {
  .dashboard-panels-grid {
    grid-template-columns: 1fr;
  }
}

.panel-card {
  padding: 1.75rem;
  border-radius: var(--radius-md);
  display: flex;
  flex-direction: column;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.panel-header-title {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.panel-icon {
  width: 24px;
  height: 24px;
}

.icon-purple {
  color: var(--primary);
}

.icon-blue {
  color: var(--accent);
}

.panel-header-title h3 {
  font-size: 1.2rem;
  font-weight: 700;
  font-family: var(--font-display);
}

.btn-arrow {
  width: 16px;
  height: 16px;
  transition: transform var(--transition-fast);
}

.btn-ghost:hover .btn-arrow {
  transform: translateX(3px);
}

.panel-body {
  flex-grow: 1;
}

/* Classes list styling */
.classes-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.class-item {
  display: flex;
  align-items: center;
  padding: 1rem;
  background-color: rgba(255, 255, 255, 0.02);
  border: 1px solid var(--border-color);
  border-left: 4px solid var(--primary);
  border-radius: var(--radius-sm);
  gap: 1rem;
  transition: all var(--transition-fast);
}

.class-item:hover {
  transform: translateX(4px);
  background-color: var(--primary-light);
}

.class-time-block {
  min-width: 100px;
  flex-shrink: 0;
}

.class-time {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 0.95rem;
  color: var(--text-primary);
  display: flex;
  align-items: center;
}

.class-info-block {
  flex-grow: 1;
}

.class-info-block h4 {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 0.25rem;
}

.class-details {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.class-detail-item {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.detail-icon {
  width: 12px;
  height: 12px;
  color: var(--text-muted);
}

.no-classes {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 1rem;
  text-align: center;
}

.no-classes-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.no-classes p {
  font-weight: 600;
  font-size: 1.05rem;
  color: var(--text-primary);
}

.no-classes-sub {
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin-top: 0.25rem;
}

/* Tasks list styling */
.tasks-quick-list {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.quick-task-item {
  display: flex;
  align-items: flex-start;
  padding: 1rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-color);
  background-color: rgba(255, 255, 255, 0.02);
  gap: 0.85rem;
  transition: all var(--transition-fast);
}

.quick-task-item:hover {
  border-color: var(--border-glow);
}

.checkbox-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding-top: 0.15rem;
}

.checkbox-circle {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 2px solid var(--text-muted);
  transition: all var(--transition-fast);
  position: relative;
}

.checkbox-btn:hover .checkbox-circle {
  border-color: var(--primary);
  background-color: var(--primary-light);
}

.quick-task-content {
  flex-grow: 1;
}

.quick-task-title-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.35rem;
}

.quick-task-title-row h4 {
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--text-primary);
}

.quick-task-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.task-subject-tag {
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.15rem 0.5rem;
  border-radius: 4px;
}

.task-due-date {
  font-size: 0.8rem;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.info-icon {
  width: 12px;
  height: 12px;
}

.task-overdue {
  border-color: rgba(239, 68, 68, 0.3);
  background-color: rgba(239, 68, 68, 0.02);
}

.overdue-warning {
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  color: var(--danger);
  font-weight: 600;
  margin-left: 0.5rem;
}

.overdue-icon {
  width: 12px;
  height: 12px;
}

.no-tasks {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 1rem;
  text-align: center;
}

.no-tasks-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.no-tasks p {
  font-weight: 600;
  font-size: 1.05rem;
  color: var(--text-primary);
}

.no-tasks-sub {
  font-size: 0.85rem;
  color: var(--text-secondary);
  margin-top: 0.25rem;
}

/* Responsiveness for welcome banner and layout */
@media (max-width: 768px) {
  .welcome-banner {
    flex-direction: column;
    align-items: flex-start;
    gap: 1.5rem;
    padding: 1.5rem;
  }
  
  .weather-widget {
    align-items: flex-start;
    text-align: left;
  }
}
</style>
