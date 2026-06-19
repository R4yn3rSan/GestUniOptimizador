<script setup lang="ts">
// HISTORIA #32: Gestor de Horario de Clases
// Vista principal para visualizar el horario semanal de clases e inscribir o dar de baja asignaturas.

import { ref, onMounted, computed } from 'vue';
import { scheduleService } from '../services/scheduleService';
import { store } from '../store/store';
import TimeBlock from '../components/horario/TimeBlock.vue';
import { Plus, Trash2, Search, X } from '@lucide/vue';

const availableSections = ref<any[]>([]);
const userSchedule = ref<any[]>([]);
const loading = ref(false);
const showAddClassModal = ref(false);
const searchQuery = ref('');
const actionLoading = ref(false);

const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const hours = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'];

// ====== CARGAR DATOS DEL HORARIO ======
// Obtiene del backend las asignaturas disponibles para inscribir y las inscritas por el alumno.
const loadData = async () => {
    loading.value = true;
    try {
        const run = store.session.studentRun || '12.345.678-9';
        availableSections.value = await scheduleService.getAvailableSections();
        userSchedule.value = await scheduleService.getUserSchedule(run);
    } catch(e) {
        console.error(e);
    } finally {
        loading.value = false;
    }
};

const getBlockForSlot = (dayIndex: number, timeStr: string) => {
    // Basic mapping: find a block in userSchedule that starts at this hour
    return userSchedule.value.find(s => s.day_of_week === (dayIndex + 1) && s.start_time.startsWith(timeStr));
};

const colors = ['color-primary', 'color-success', 'color-warning', 'color-danger', 'color-info'];
const getCourseColor = (courseCode: string) => {
    let hash = 0;
    for(let i=0; i<courseCode.length; i++) hash += courseCode.codePointAt(i) || 0;
    return colors[hash % colors.length];
};

const getDayName = (dayNum: number) => {
    const dayNames = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    return dayNames[dayNum - 1] || 'Desconocido';
};

const formatTime = (timeStr: string) => {
    if (!timeStr) return '';
    return timeStr.substring(0, 5);
};

// Check if user is already enrolled in a section
const isEnrolled = (sectionId: string) => {
    return userSchedule.value.some(s => s.section_id === sectionId);
};

// Group available sections by section_id
const groupedSections = computed(() => {
    const groups: { [key: string]: any } = {};
    availableSections.value.forEach(sec => {
        if (!groups[sec.section_id]) {
            groups[sec.section_id] = {
                section_id: sec.section_id,
                course_id: sec.course_id,
                course_name: sec.course_name,
                course_code: sec.course_code,
                teacher_name: sec.teacher_name,
                capacity: sec.capacity,
                schedules: []
            };
        }
        groups[sec.section_id].schedules.push({
            day_of_week: sec.day_of_week,
            start_time: sec.start_time,
            end_time: sec.end_time,
            building: sec.building,
            room_number: sec.room_number
        });
    });
    return Object.values(groups);
});

// Group user schedule by section_id for summary list
const enrolledSections = computed(() => {
    const groups: { [key: string]: any } = {};
    userSchedule.value.forEach(sec => {
        if (!groups[sec.section_id]) {
            groups[sec.section_id] = {
                section_id: sec.section_id,
                course_id: sec.course_id,
                course_name: sec.course_name,
                course_code: sec.course_code,
                teacher_name: sec.teacher_name,
                schedules: []
            };
        }
        groups[sec.section_id].schedules.push({
            day_of_week: sec.day_of_week,
            start_time: sec.start_time,
            end_time: sec.end_time,
            building: sec.building,
            room_number: sec.room_number
        });
    });
    return Object.values(groups);
});

// Filter grouped available sections by search query
const filteredSections = computed(() => {
    const query = searchQuery.value.toLowerCase().trim();
    if (!query) return groupedSections.value;
    
    return groupedSections.value.filter(sec => 
        sec.course_name.toLowerCase().includes(query) ||
        sec.course_code.toLowerCase().includes(query) ||
        sec.teacher_name.toLowerCase().includes(query)
    );
});

// ====== INSCRIBIR ASIGNATURA ======
// Envía una solicitud para inscribir la sección seleccionada y recarga el horario si es exitoso.
const enroll = async (sectionId: string) => {
    actionLoading.value = true;
    try {
        const run = store.session.studentRun || '12.345.678-9';
        await scheduleService.enrollSection(run, sectionId);
        await loadData();
    } catch(e: any) {
        console.error(e);
        alert(e.message || 'Error al inscribir la clase');
    } finally {
        actionLoading.value = false;
    }
};

// ====== DAR DE BAJA ASIGNATURA ======
// Desinscribe al estudiante de la sección seleccionada tras solicitar una confirmación en pantalla.
const confirmDrop = async (sectionId: string, courseName: string) => {
    if (!confirm(`¿Estás seguro de que deseas dar de baja la asignatura "${courseName}"?`)) return;
    actionLoading.value = true;
    try {
        const run = store.session.studentRun || '12.345.678-9';
        await scheduleService.dropSection(run, sectionId);
        await loadData();
    } catch(e: any) {
        console.error(e);
        alert(e.message || 'Error al dar de baja la clase');
    } finally {
        actionLoading.value = false;
    }
};

onMounted(() => {
    if(store.session.isLoggedIn) loadData();
});
</script>

<template>
  <div class="horario-container animate-fade-in">
    <div class="page-header">
      <div>
        <h1 class="page-title">Horario de Clases</h1>
        <p class="page-subtitle">Visualiza tus clases semanales y horarios.</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-secondary" @click="loadData">Actualizar</button>
        <button class="btn btn-primary btn-icon" @click="showAddClassModal = true">
          <Plus :size="18" />
          <span>Inscribir Clase</span>
        </button>
      </div>
    </div>

    <div v-if="loading" class="loading">Cargando horario...</div>
    
    <div v-else class="content-wrapper">
      <div class="schedule-grid-container glass-panel">
          <div class="schedule-grid">
              <!-- Header Row -->
              <div class="grid-header time-col">Hora</div>
              <div class="grid-header" v-for="day in days" :key="day">{{ day }}</div>

              <!-- Time Slots -->
              <template v-for="hour in hours" :key="hour">
                  <div class="time-label">{{ hour }}</div>
                  <div class="day-slot" v-for="(day, index) in days" :key="`${day}-${hour}`">
                      <TimeBlock 
                          v-if="getBlockForSlot(index, hour.split(':')[0])"
                          :courseName="getBlockForSlot(index, hour.split(':')[0]).course_name"
                          :courseCode="getBlockForSlot(index, hour.split(':')[0]).course_code"
                          :teacherName="getBlockForSlot(index, hour.split(':')[0]).teacher_name"
                          :building="getBlockForSlot(index, hour.split(':')[0]).building"
                          :roomNumber="getBlockForSlot(index, hour.split(':')[0]).room_number"
                          :startTime="getBlockForSlot(index, hour.split(':')[0]).start_time"
                          :endTime="getBlockForSlot(index, hour.split(':')[0]).end_time"
                          :colorClass="getCourseColor(getBlockForSlot(index, hour.split(':')[0]).course_code)"
                          :showDelete="true"
                          @delete="confirmDrop(getBlockForSlot(index, hour.split(':')[0]).section_id, getBlockForSlot(index, hour.split(':')[0]).course_name)"
                      />
                  </div>
              </template>
          </div>
      </div>

      <!-- Resumen de Asignaturas Inscritas -->
      <div class="enrolled-summary glass-panel animate-fade-in" v-if="enrolledSections.length > 0">
        <div class="summary-header">
          <h2 class="summary-title">Resumen de Asignaturas Inscritas</h2>
          <span class="badge badge-primary">{{ enrolledSections.length }} Asignatura(s)</span>
        </div>
        <div class="summary-grid">
          <div v-for="sec in enrolledSections" :key="sec.section_id" class="summary-card glass-panel">
            <div class="summary-card-header">
              <span class="course-code-text" :class="getCourseColor(sec.course_code)">{{ sec.course_code }}</span>
              <button class="btn-drop btn btn-danger btn-sm" @click="confirmDrop(sec.section_id, sec.course_name)" title="Dar de baja asignatura">
                <Trash2 :size="14" />
                <span>Dar de baja</span>
              </button>
            </div>
            <h4 class="summary-course-name">{{ sec.course_name }}</h4>
            <p class="summary-teacher">Prof. {{ sec.teacher_name }}</p>
            <div class="summary-slots">
              <div v-for="(sched, sIdx) in sec.schedules" :key="sIdx" class="summary-slot">
                <span class="slot-time">📅 {{ getDayName(sched.day_of_week) }} {{ formatTime(sched.start_time) }} - {{ formatTime(sched.end_time) }}</span>
                <span class="slot-room">📍 {{ sched.building }} {{ sched.room_number }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL AGREGAR CLASE -->
    <div v-if="showAddClassModal" class="modal-overlay" @click.self="showAddClassModal = false">
      <div class="modal-content glass-panel animate-fade-in sections-modal">
        <div class="modal-header">
          <h2>Inscribir Asignatura</h2>
          <button class="close-btn" @click="showAddClassModal = false">
            <X :size="20" />
          </button>
        </div>
        
        <div class="search-group">
          <div class="search-input-wrapper">
            <Search class="search-icon" :size="18" />
            <input 
              type="text" 
              v-model="searchQuery" 
              placeholder="Buscar por asignatura, código o profesor..." 
              class="search-input"
            />
          </div>
        </div>

        <div class="sections-list scroll-container">
          <div 
            v-for="sec in filteredSections" 
            :key="sec.section_id" 
            class="section-card glass-panel"
            :class="{ 'already-enrolled': isEnrolled(sec.section_id) }"
          >
            <div class="section-card-header">
              <span class="course-code-badge" :class="getCourseColor(sec.course_code)">
                {{ sec.course_code }}
              </span>
              <span class="capacity-badge">Cupo: {{ sec.capacity }}</span>
            </div>
            
            <h3 class="section-course-name">{{ sec.course_name }}</h3>
            <p class="section-teacher">Prof. {{ sec.teacher_name }}</p>
            
            <div class="section-schedules">
              <div v-for="(sched, sIdx) in sec.schedules" :key="sIdx" class="sched-slot">
                <div class="sched-item-details">
                  <span class="sched-time">📅 {{ getDayName(sched.day_of_week) }} {{ formatTime(sched.start_time) }} - {{ formatTime(sched.end_time) }}</span>
                  <span class="sched-room">📍 {{ sched.building }} {{ sched.room_number }}</span>
                </div>
              </div>
            </div>

            <div class="section-card-footer">
              <button 
                v-if="isEnrolled(sec.section_id)" 
                class="btn btn-secondary btn-full" 
                disabled
              >
                Inscrito(a)
              </button>
              <button 
                v-else 
                class="btn btn-primary btn-full"
                @click="enroll(sec.section_id)"
                :disabled="actionLoading"
              >
                {{ actionLoading ? 'Inscribiendo...' : 'Inscribir Asignatura' }}
              </button>
            </div>
          </div>

          <div v-if="filteredSections.length === 0" class="no-results">
            <p>No se encontraron asignaturas disponibles.</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.horario-container { display: flex; flex-direction: column; gap: 2rem; }
.page-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }
.header-actions { display: flex; align-items: center; gap: 1rem; }
.btn-icon { display: inline-flex; align-items: center; gap: 0.5rem; }
.content-wrapper { display: flex; flex-direction: column; gap: 2rem; }

.schedule-grid-container { overflow-x: auto; padding: 1rem; }
.schedule-grid {
    display: grid;
    grid-template-columns: 80px repeat(6, 1fr);
    min-width: 900px;
    border-top: 1px solid var(--border-color);
    border-left: 1px solid var(--border-color);
}
.grid-header {
    background-color: var(--bg-surface);
    padding: 1rem;
    text-align: center;
    font-weight: bold;
    border-right: 1px solid var(--border-color);
    border-bottom: 1px solid var(--border-color);
}
.time-col { background-color: var(--bg-base); }
.time-label {
    text-align: center;
    padding: 1rem 0;
    color: var(--text-secondary);
    font-size: 0.85rem;
    border-right: 1px solid var(--border-color);
    border-bottom: 1px solid var(--border-color);
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: var(--bg-base);
}
.day-slot {
    border-right: 1px solid var(--border-color);
    border-bottom: 1px solid var(--border-color);
    min-height: 80px;
    padding: 0.25rem;
}
.loading { text-align: center; color: var(--text-secondary); font-size: 1.2rem; margin-top: 2rem; }

/* Enrolled summary panel */
.enrolled-summary { padding: 1.75rem; border-radius: var(--radius-md); display: flex; flex-direction: column; gap: 1.5rem; }
.summary-header { display: flex; justify-content: space-between; align-items: center; }
.summary-title { font-size: 1.25rem; font-weight: 700; font-family: var(--font-display); }
.summary-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem; }
.summary-card { padding: 1.25rem; border-radius: var(--radius-sm); display: flex; flex-direction: column; gap: 0.75rem; }
.summary-card-header { display: flex; justify-content: space-between; align-items: center; }
.course-code-text { font-weight: 700; font-size: 0.8rem; padding: 0.2rem 0.5rem; border-radius: 4px; color: #fff; }
.btn-drop { font-size: 0.8rem; padding: 0.35rem 0.75rem; border-radius: 4px; display: inline-flex; align-items: center; gap: 0.35rem; }

.summary-course-name { font-size: 1rem; font-weight: 600; line-height: 1.3; }
.summary-teacher { font-size: 0.85rem; color: var(--text-secondary); }
.summary-slots { display: flex; flex-direction: column; gap: 0.4rem; border-top: 1px solid var(--border-color); padding-top: 0.5rem; }
.summary-slot { display: flex; flex-direction: column; font-size: 0.8rem; }
.slot-time { font-weight: 600; color: var(--text-primary); }
.slot-room { font-size: 0.75rem; color: var(--text-secondary); margin-top: 0.1rem; }

/* Modal styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(9, 13, 22, 0.6);
  backdrop-filter: blur(8px);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}
.modal-content {
  width: 100%;
  background: var(--bg-surface);
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  position: relative;
  box-shadow: var(--shadow-lg);
}
.sections-modal { max-width: 620px; max-height: 85vh; border-radius: var(--radius-md); }
.modal-header { display: flex; justify-content: space-between; align-items: center; }
.modal-header h2 { font-size: 1.5rem; margin: 0; }
.close-btn {
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: 0.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background-color var(--transition-fast);
}
.close-btn:hover { background-color: var(--bg-base); }

.search-group { margin-bottom: 0.5rem; }
.search-input-wrapper { position: relative; display: flex; align-items: center; }
.search-icon { position: absolute; left: 1rem; color: var(--text-muted); pointer-events: none; }
.search-input { padding-left: 2.75rem; width: 100%; }

.sections-list { display: flex; flex-direction: column; gap: 1rem; max-height: 50vh; overflow-y: auto; padding-right: 0.25rem; }
.section-card { padding: 1.25rem; border-radius: var(--radius-sm); display: flex; flex-direction: column; gap: 0.75rem; }
.section-card-header { display: flex; justify-content: space-between; align-items: center; }
.course-code-badge { font-weight: 700; font-size: 0.8rem; padding: 0.2rem 0.5rem; border-radius: 4px; color: #fff; }
.capacity-badge { font-size: 0.8rem; color: var(--text-secondary); font-weight: 500; }
.section-course-name { font-size: 1.1rem; font-weight: 600; line-height: 1.3; }
.section-teacher { font-size: 0.85rem; color: var(--text-secondary); }
.section-schedules { display: flex; flex-direction: column; gap: 0.5rem; background: var(--bg-base); padding: 0.75rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color); }
.sched-slot { font-size: 0.85rem; }
.sched-item-details { display: flex; flex-direction: column; gap: 0.15rem; }
.sched-time { font-weight: 600; color: var(--text-primary); }
.sched-room { font-size: 0.8rem; color: var(--text-secondary); }
.section-card-footer { margin-top: 0.5rem; display: flex; }
.btn-full { width: 100%; }
.no-results { text-align: center; padding: 2rem; color: var(--text-muted); }

/* Color overrides mapped from color variables */
.color-primary { background-color: var(--primary); color: #fff; }
.color-success { background-color: var(--success); color: #fff; }
.color-warning { background-color: var(--warning); color: var(--text-primary) !important; }
.color-danger { background-color: var(--danger); color: #fff; }
.color-info { background-color: var(--info); color: #fff; }

/* Scroll Container custom scrollbar */
.scroll-container::-webkit-scrollbar { width: 6px; }
.scroll-container::-webkit-scrollbar-thumb { background-color: var(--border-color); border-radius: 3px; }
</style>
