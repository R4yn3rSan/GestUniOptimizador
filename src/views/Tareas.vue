<script setup lang="ts">
import { ref } from 'vue';
import { 
  Plus, 
  X,
  Calendar,
  Grid,
  CheckSquare,
  GraduationCap,
  Trash2
} from '@lucide/vue';
import { store } from '../store/store';
import { useTasks } from '../composables/useTasks';
import { useCalendar } from '../composables/useCalendar';

// Componentes
import KanbanBoard from '../components/tasks/KanbanBoard.vue';
import CalendarGrid from '../components/tasks/CalendarGrid.vue';

const {
  isAddModalOpen,
  isEditModalOpen,
  selectedSubjectFilter,
  formTaskId,
  formTitle,
  formDesc,
  formDueDate,
  formSubjectId,
  formPriority,
  formStatus,
  formType,
  formSyllabus,
  todoTasks,
  doingTasks,
  doneTasks,
  getTasksForDate,
  getSubjectForTask,
  isOverdue,
  openAddModal,
  openEditModal,
  handleAddTask,
  handleUpdateTask,
  handleDeleteTask,
  moveTaskStatus,
  toggleTaskQuickDone
} = useTasks();

const {
  currentYear,
  currentMonthName,
  calendarDays,
  prevMonth,
  nextMonth,
  goToToday
} = useCalendar();

const activeTab = ref<'board' | 'calendar'>('board');
</script>

<template>
  <div class="tareas-container animate-fade-in">
    <!-- Cabecera -->
    <div class="tareas-header">
      <div class="title-section">
        <h1 class="page-title">Tareas y Pruebas</h1>
        <p class="page-subtitle">Organiza tus entregas, tareas y certámenes académicos utilizando el tablero Kanban o el calendario mensual.</p>
      </div>

      <div class="tareas-actions">
        <!-- Filtro de Asignaturas -->
        <div class="filter-wrapper">
          <select id="subject-filter" v-model="selectedSubjectFilter">
            <option value="all">Todos los Ramos</option>
            <option v-for="sub in store.subjects" :key="sub.id" :value="sub.id">
              {{ sub.code }} - {{ sub.name }}
            </option>
          </select>
        </div>
        
        <button class="btn btn-primary" @click="openAddModal('Todo')">
          <Plus class="btn-icon" /> {{ activeTab === 'board' ? 'Nueva Tarea' : 'Nuevo Pendiente' }}
        </button>
      </div>
    </div>

    <!-- Selector de Pestañas -->
    <div class="tab-selector-container">
      <div class="tab-selector glass-panel">
        <button 
          class="tab-btn" 
          :class="{ active: activeTab === 'board' }" 
          @click="activeTab = 'board'"
        >
          <Grid class="tab-icon" /> Tablero Kanban
        </button>
        <button 
          class="tab-btn" 
          :class="{ active: activeTab === 'calendar' }" 
          @click="activeTab = 'calendar'"
        >
          <Calendar class="tab-icon" /> Calendario Mensual
        </button>
      </div>
    </div>

    <!-- Cuadrícula del Tablero Kanban -->
    <KanbanBoard 
      v-if="activeTab === 'board'"
      :todoTasks="todoTasks"
      :doingTasks="doingTasks"
      :doneTasks="doneTasks"
      :getSubjectForTask="getSubjectForTask"
      :isOverdue="isOverdue"
      @openAdd="openAddModal"
      @editTask="openEditModal"
      @moveTask="moveTaskStatus"
      @toggleDone="toggleTaskQuickDone"
    />

    <!-- Vista de Calendario -->
    <CalendarGrid 
      v-else
      :currentMonthName="currentMonthName"
      :currentYear="currentYear"
      :calendarDays="calendarDays"
      :getTasksForDate="getTasksForDate"
      :getSubjectForTask="getSubjectForTask"
      @prevMonth="prevMonth"
      @nextMonth="nextMonth"
      @goToToday="goToToday"
      @openAdd="openAddModal"
      @editTask="openEditModal"
    />

    <!-- Modal para Agregar Pendiente -->
    <div class="modal-overlay" v-if="isAddModalOpen" @click.self="isAddModalOpen = false">
      <div class="modal-card glass-panel animate-fade-in">
        <div class="modal-header">
          <h3>Crear Nuevo Pendiente</h3>
          <button class="btn-close" @click="isAddModalOpen = false"><X /></button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="handleAddTask" class="modal-form">
            <!-- Tipo de Pendiente selector -->
            <div class="form-group">
              <span class="form-label">Tipo de Pendiente</span>
              <div class="type-selector">
                <button type="button" class="type-btn" :class="{ active: formType === 'task' }" @click="formType = 'task'">
                  <CheckSquare class="type-icon" />
                  <div class="type-info">
                    <span class="type-name">Tarea / Entregable</span>
                    <span class="type-desc">Trabajos, guías, informes</span>
                  </div>
                </button>
                <button type="button" class="type-btn" :class="{ active: formType === 'exam' }" @click="formType = 'exam'">
                  <GraduationCap class="type-icon text-warning" />
                  <div class="type-info">
                    <span class="type-name">Prueba / Certamen</span>
                    <span class="type-desc">Solemne, test, examen</span>
                  </div>
                </button>
              </div>
            </div>

            <div class="form-group">
              <label for="add-task-title">Título</label>
              <input type="text" id="add-task-title" v-model="formTitle" placeholder="Ej. Certamen 1, Informe 2, Resolver guía..." maxlength="100" required />
            </div>

            <div class="form-group">
              <label for="add-task-desc">Descripción (Opcional)</label>
              <textarea id="add-task-desc" v-model="formDesc" rows="2" placeholder="Detalla los requisitos o descripción general..." maxlength="1000"></textarea>
              <div class="char-count-wrapper">
                <span class="char-counter">{{ formDesc ? formDesc.length : 0 }}/1000</span>
              </div>
            </div>

            <!-- Mostrar condicionalmente el temario/contenido para exámenes -->
            <div class="form-group animate-fade-in" v-if="formType === 'exam'">
              <label for="add-task-syllabus">Contenido / Temario de la Prueba</label>
              <textarea id="add-task-syllabus" v-model="formSyllabus" rows="3" placeholder="Detalla los contenidos evaluados..." maxlength="1000"></textarea>
              <div class="char-count-wrapper">
                <span class="char-counter">{{ formSyllabus ? formSyllabus.length : 0 }}/1000</span>
              </div>
            </div>

            <div class="form-row-2">
              <div class="form-group">
                <label for="add-task-due">Fecha de Vencimiento / Prueba</label>
                <input type="date" id="add-task-due" v-model="formDueDate" required />
              </div>
              <div class="form-group">
                <label for="add-task-subject">Ramo Relacionado</label>
                <select id="add-task-subject" v-model="formSubjectId">
                  <option value="">General / Sin Ramo</option>
                  <option v-for="sub in store.subjects" :key="sub.id" :value="sub.id">
                    [{{ sub.code }}] {{ sub.name }}
                  </option>
                </select>
              </div>
            </div>

            <div class="form-row-2">
              <div class="form-group">
                <label for="add-task-priority">Prioridad</label>
                <select id="add-task-priority" v-model="formPriority">
                  <option value="Low">Baja</option>
                  <option value="Medium">Media</option>
                  <option value="High">Alta</option>
                </select>
              </div>
              <div class="form-group">
                <label for="add-task-status">Estado</label>
                <select id="add-task-status" v-model="formStatus">
                  <option value="Todo">Por Hacer</option>
                  <option value="Doing">En Progreso</option>
                  <option value="Done">Completado</option>
                </select>
              </div>
            </div>

            <div class="modal-actions-row">
              <button type="button" class="btn btn-secondary" @click="isAddModalOpen = false">Cancelar</button>
              <button type="submit" class="btn btn-primary">Crear Pendiente</button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Modal para Editar Pendiente -->
    <div class="modal-overlay" v-if="isEditModalOpen" @click.self="isEditModalOpen = false">
      <div class="modal-card glass-panel animate-fade-in">
        <div class="modal-header">
          <h3>Editar Pendiente</h3>
          <button class="btn-close" @click="isEditModalOpen = false"><X /></button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="handleUpdateTask" class="modal-form">
            <!-- Tipo de Pendiente selector -->
            <div class="form-group">
              <span class="form-label">Tipo de Pendiente</span>
              <div class="type-selector">
                <button type="button" class="type-btn" :class="{ active: formType === 'task' }" @click="formType = 'task'">
                  <CheckSquare class="type-icon" />
                  <div class="type-info">
                    <span class="type-name">Tarea / Entregable</span>
                    <span class="type-desc">Trabajos, guías, informes</span>
                  </div>
                </button>
                <button type="button" class="type-btn" :class="{ active: formType === 'exam' }" @click="formType = 'exam'">
                  <GraduationCap class="type-icon text-warning" />
                  <div class="type-info">
                    <span class="type-name">Prueba / Certamen</span>
                    <span class="type-desc">Solemne, test, examen</span>
                  </div>
                </button>
              </div>
            </div>

            <div class="form-group">
              <label for="edit-task-title">Título</label>
              <input type="text" id="edit-task-title" v-model="formTitle" maxlength="100" required />
            </div>

            <div class="form-group">
              <label for="edit-task-desc">Descripción (Opcional)</label>
              <textarea id="edit-task-desc" v-model="formDesc" rows="2" maxlength="1000"></textarea>
              <div class="char-count-wrapper">
                <span class="char-counter">{{ formDesc ? formDesc.length : 0 }}/1000</span>
              </div>
            </div>

            <!-- Mostrar condicionalmente el temario/contenido para exámenes -->
            <div class="form-group animate-fade-in" v-if="formType === 'exam'">
              <label for="edit-task-syllabus">Contenido / Temario de la Prueba</label>
              <textarea id="edit-task-syllabus" v-model="formSyllabus" rows="3" maxlength="1000"></textarea>
              <div class="char-count-wrapper">
                <span class="char-counter">{{ formSyllabus ? formSyllabus.length : 0 }}/1000</span>
              </div>
            </div>

            <div class="form-row-2">
              <div class="form-group">
                <label for="edit-task-due">Fecha de Vencimiento / Prueba</label>
                <input type="date" id="edit-task-due" v-model="formDueDate" required />
              </div>
              <div class="form-group">
                <label for="edit-task-subject">Ramo Relacionado</label>
                <select id="edit-task-subject" v-model="formSubjectId">
                  <option value="">General / Sin Ramo</option>
                  <option v-for="sub in store.subjects" :key="sub.id" :value="sub.id">
                    [{{ sub.code }}] {{ sub.name }}
                  </option>
                </select>
              </div>
            </div>

            <div class="form-row-2">
              <div class="form-group">
                <label for="edit-task-priority">Prioridad</label>
                <select id="edit-task-priority" v-model="formPriority">
                  <option value="Low">Baja</option>
                  <option value="Medium">Media</option>
                  <option value="High">Alta</option>
                </select>
              </div>
              <div class="form-group">
                <label for="edit-task-status">Estado</label>
                <select id="edit-task-status" v-model="formStatus">
                  <option value="Todo">Por Hacer</option>
                  <option value="Doing">En Progreso</option>
                  <option value="Done">Completado</option>
                </select>
              </div>
            </div>

            <div class="modal-actions-row edit-actions-row">
              <button type="button" class="btn btn-danger" @click="handleDeleteTask(formTaskId)">
                <Trash2 class="btn-icon" /> Eliminar
              </button>
              
              <div class="right-actions">
                <button type="button" class="btn btn-secondary" @click="isEditModalOpen = false">Cancelar</button>
                <button type="submit" class="btn btn-primary">Guardar Cambios</button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
/* Los estilos se movieron o están definidos globalmente. Para mantener compatibilidad si no están globales, dejamos la etiqueta style (sin scoped) para que afecte a los componentes hijos KanbanBoard y CalendarGrid. */
@import '../assets/tareas.css';
</style>

<style scoped>
.char-count-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 0.25rem;
}
.char-counter {
  font-size: 0.75rem;
  color: var(--text-muted);
}
</style>
