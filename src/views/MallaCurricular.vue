<script setup lang="ts">
// HISTORIA #31: Control de Malla Curricular Interactiva
// Vista principal para visualizar y editar la malla académica, prerrequisitos y el avance del estudiante.

import { ref, onMounted, computed } from 'vue';
import { mallaService } from '../services/mallaService';
import CourseCard from '../components/malla/CourseCard.vue';
import { store } from '../store/store';
import { FolderPlus, Settings, Plus, X } from '@lucide/vue';

const careers = ref<any[]>([]);
const selectedCareer = ref('');
const curriculum = ref<any[]>([]);
const loading = ref(false);
const isEditing = ref(false);

type CourseStatus = "Approved" | "Current" | "Pending" | "Locked" | "Failed";

// Modales
const showNewCareerModal = ref(false);
const newCareerName = ref('');
const newCareerSemesters = ref(10);

const showCourseModal = ref(false);
const isEditingCourse = ref(false);
const editingCourseId = ref('');
const courseForm = ref({
  code: '',
  name: '',
  credits: 4,
  semester: 1,
  prerequisites: [] as string[],
  hasSchedule: false,
  day_of_week: 1,
  start_time: '08:00',
  end_time: '09:30',
  classroom: '',
  teacher: ''
});

// ====== CARGAR CARRERAS ======
// Carga todas las carreras registradas en el sistema y selecciona una por defecto.
const loadCareers = async (selectLast = false) => {
    try {
        const run = store.session.studentRun || undefined;
        careers.value = await mallaService.getCareers(run);
        if (careers.value.length > 0) {
            const userCareer = store.session.career;
            const found = careers.value.find(c => c.id === userCareer || c.name === userCareer);
            
            if (selectLast) {
              selectedCareer.value = careers.value[careers.value.length - 1].id;
            } else if (found) {
              selectedCareer.value = found.id;
            } else {
              selectedCareer.value = careers.value[0].id;
            }
            await loadCurriculum();
        }
    } catch (e) {
        console.error(e);
    }
};

// ====== OBTENER ESTRUCTURA DE LA MALLA ======
// Recupera la lista completa de asignaturas de la carrera seleccionada para representarla en pantalla.
const loadCurriculum = async () => {
    if (!selectedCareer.value) return;
    loading.value = true;
    try {
        curriculum.value = await mallaService.getCurriculum(selectedCareer.value);
    } catch (e) {
        console.error(e);
    } finally {
        loading.value = false;
    }
};

// Semestres de la malla activa
const totalSemestersCount = computed(() => {
    const activeCareer = careers.value.find(c => c.id === selectedCareer.value);
    if (activeCareer) return activeCareer.total_semesters;
    return Math.max(...curriculum.value.map(c => c.semester), 0) || 10;
});

const semesters = computed(() => {
    const sems = [];
    const maxSem = totalSemestersCount.value;
    for(let i=1; i<=maxSem; i++) {
        sems.push({
            number: i,
            courses: curriculum.value.filter(c => c.semester === i)
        });
    }
    return sems;
});

const getCourseStatus = (course: any): CourseStatus => {
    const userSubject = store.subjects.find(s => s.code === course.code);
    if (userSubject) return userSubject.status;
    
    if (course.prerequisites && course.prerequisites.length > 0) {
        const allPrereqsApproved = course.prerequisites.every((prereqCode: string) => {
            const prereqSub = store.subjects.find(s => s.code === prereqCode);
            return prereqSub && prereqSub.status === 'Approved';
        });
        if (!allPrereqsApproved) return 'Locked';
    }
    return 'Pending';
};

const toggleEditing = () => {
  isEditing.value = !isEditing.value;
};

// Crear nueva carrera
const handleCreateCareer = async () => {
  if (!newCareerName.value || newCareerSemesters.value < 1) return;
  try {
    const run = store.session.studentRun || undefined;
    await mallaService.createCareer(newCareerName.value, newCareerSemesters.value, run);
    newCareerName.value = '';
    showNewCareerModal.value = false;
    await loadCareers(true);
  } catch (e) {
    console.error(e);
    alert('Error al crear la carrera');
  }
};

// Ramos elegibles como prerrequisito
const availablePrerequisites = computed(() => {
  return curriculum.value.filter(c => 
    c.semester < courseForm.value.semester && 
    c.code !== courseForm.value.code
  );
});

// Abrir modal para agregar ramo
const openAddCourseModal = (semesterNumber: number) => {
  isEditingCourse.value = false;
  editingCourseId.value = '';
  courseForm.value = {
    code: '',
    name: '',
    credits: 4,
    semester: semesterNumber,
    prerequisites: [],
    hasSchedule: false,
    day_of_week: 1,
    start_time: '08:00',
    end_time: '09:30',
    classroom: '',
    teacher: ''
  };
  showCourseModal.value = true;
};

// Abrir modal para editar ramo
const openEditCourseModal = (course: any) => {
  isEditingCourse.value = true;
  editingCourseId.value = course.id;
  const hasSched = course.day_of_week !== undefined && course.day_of_week !== null;
  courseForm.value = {
    code: course.code,
    name: course.name,
    credits: course.credits,
    semester: course.semester,
    prerequisites: [...(course.prerequisites || [])],
    hasSchedule: hasSched,
    day_of_week: course.day_of_week || 1,
    start_time: course.start_time ? course.start_time.substring(0, 5) : '08:00',
    end_time: course.end_time ? course.end_time.substring(0, 5) : '09:30',
    classroom: course.classroom || '',
    teacher: course.teacher || ''
  };
  showCourseModal.value = true;
};

// ====== GUARDAR RAMO (CREAR O EDITAR) ======
// Agrega un nuevo ramo o actualiza la información básica y prerrequisitos del ramo seleccionado.
const handleSaveCourse = async () => {
  try {
    const day = courseForm.value.hasSchedule ? courseForm.value.day_of_week : null;
    const start = courseForm.value.hasSchedule ? courseForm.value.start_time : null;
    const end = courseForm.value.hasSchedule ? courseForm.value.end_time : null;
    const room = courseForm.value.hasSchedule ? courseForm.value.classroom : null;
    const prof = courseForm.value.hasSchedule ? courseForm.value.teacher : null;

    if (isEditingCourse.value) {
      await mallaService.updateCourse(
        editingCourseId.value, 
        {
          name: courseForm.value.name, 
          code: courseForm.value.code, 
          credits: courseForm.value.credits, 
          semester: courseForm.value.semester, 
          prerequisites: courseForm.value.prerequisites,
          day_of_week: day,
          start_time: start,
          end_time: end,
          classroom: room,
          teacher: prof
        }
      );
    } else {
      await mallaService.createCourse(
        selectedCareer.value,
        {
          name: courseForm.value.name, 
          code: courseForm.value.code, 
          credits: courseForm.value.credits, 
          semester: courseForm.value.semester, 
          prerequisites: courseForm.value.prerequisites,
          day_of_week: day,
          start_time: start,
          end_time: end,
          classroom: room,
          teacher: prof
        }
      );
    }
    showCourseModal.value = false;
    await loadCurriculum();
  } catch (e) {
    console.error(e);
    alert('Error al guardar el ramo');
  }
};

// ====== ELIMINAR RAMO ======
// Elimina permanentemente el ramo especificado de la malla de la carrera.
const handleDeleteCourse = async (courseId: string) => {
  if (!confirm('¿Estás seguro de que deseas eliminar este ramo de la malla curricular?')) return;
  try {
    await mallaService.deleteCourse(courseId);
    await loadCurriculum();
  } catch (e) {
    console.error(e);
    alert('Error al eliminar el ramo');
  }
};

// Hover state
const hoveredCourse = ref<any>(null);

const handleMouseEnter = (course: any) => {
    hoveredCourse.value = course;
};

const handleMouseLeave = (course: any) => {
    if (hoveredCourse.value && hoveredCourse.value.id === course.id) {
        hoveredCourse.value = null;
    }
};

const isPrereqOfHovered = (course: any) => {
    if (!hoveredCourse.value) return false;
    return hoveredCourse.value.prerequisites && hoveredCourse.value.prerequisites.includes(course.code);
};

const isPostreqOfHovered = (course: any) => {
    if (!hoveredCourse.value) return false;
    // A course is a postrequisite if IT requires the hovered course
    return course.prerequisites && course.prerequisites.includes(hoveredCourse.value.code);
};

onMounted(() => {
    loadCareers();
});
</script>

<template>
  <div class="malla-container animate-fade-in">
    <div class="page-header">
      <div>
        <h1 class="page-title">Malla Curricular</h1>
        <p class="page-subtitle">Explora tu progreso y los pre-requisitos de tu carrera.</p>
      </div>
      <div class="header-actions">
        <select v-model="selectedCareer" @change="loadCurriculum" class="career-select">
            <option v-for="c in careers" :key="c.id" :value="c.id">{{ c.name }}</option>
        </select>
        
        <button class="btn btn-secondary btn-icon" @click="showNewCareerModal = true" title="Crear Nueva Malla">
          <FolderPlus :size="18" />
          <span>Nueva Malla</span>
        </button>

        <button 
          class="btn btn-icon" 
          :class="isEditing ? 'btn-primary' : 'btn-secondary'" 
          @click="toggleEditing" 
          title="Modo Edición"
        >
          <Settings :size="18" />
          <span>{{ isEditing ? 'Salir del Editor' : 'Modo Edición' }}</span>
        </button>
      </div>
    </div>

    <div v-if="loading" class="loading">Cargando malla...</div>
    
    <div v-else class="malla-table-container">
        <div class="malla-table">
            <div v-for="sem in semesters" :key="sem.number" class="semester-col">
                <div class="semester-header-cell">
                  {{ ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][sem.number - 1] }} SEMESTRE
                  <button v-if="isEditing" class="btn-add-course-sm" @click="openAddCourseModal(sem.number)" title="Agregar ramo">
                    <Plus :size="14" />
                  </button>
                </div>
                <div class="courses-stack">
                <CourseCard 
                    v-for="course in sem.courses" 
                    :key="course.id" 
                    :course="course"
                    :status="getCourseStatus(course)"
                    :editable="isEditing"
                    :isHovered="hoveredCourse?.id === course.id"
                    :isPrereqHighlight="isPrereqOfHovered(course)"
                    :isPostreqHighlight="isPostreqOfHovered(course)"
                    @mouseenter="handleMouseEnter"
                    @mouseleave="handleMouseLeave"
                    @edit="openEditCourseModal"
                    @delete="handleDeleteCourse"
                />
                </div>
            </div>
        </div>
    </div>

    <!-- MODAL NUEVA CARRERA -->
    <div v-if="showNewCareerModal" class="modal-overlay" @click.self="showNewCareerModal = false">
      <div class="modal-content glass-panel animate-fade-in">
        <div class="modal-header">
          <h2>Crear Nueva Malla</h2>
          <button class="close-btn" @click="showNewCareerModal = false"><X :size="20" /></button>
        </div>
        <form @submit.prevent="handleCreateCareer">
          <div class="form-group">
            <label for="careerName">Nombre de la Carrera</label>
            <input id="careerName" v-model="newCareerName" type="text" placeholder="Ej. Ingeniería en Software" maxlength="100" required />
          </div>
          <div class="form-group">
            <label for="careerSemesters">Número de Semestres</label>
            <input id="careerSemesters" v-model.number="newCareerSemesters" type="number" min="1" max="12" required />
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="showNewCareerModal = false">Cancelar</button>
            <button type="submit" class="btn btn-primary">Crear</button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL RAMO (AGREGAR / EDITAR) -->
    <div v-if="showCourseModal" class="modal-overlay" @click.self="showCourseModal = false">
      <div class="modal-content glass-panel animate-fade-in course-modal">
        <div class="modal-header">
          <h2>{{ isEditingCourse ? 'Editar Ramo' : 'Agregar Ramo' }}</h2>
          <button class="close-btn" @click="showCourseModal = false"><X :size="20" /></button>
        </div>
        <form @submit.prevent="handleSaveCourse">
          <div class="form-grid">
            <div class="form-group">
              <label for="courseCode">Código del Ramo</label>
              <input id="courseCode" v-model="courseForm.code" type="text" placeholder="Ej. INF-101" :disabled="isEditingCourse" maxlength="20" required />
            </div>
            <div class="form-group">
              <label for="courseName">Nombre del Ramo</label>
              <input id="courseName" v-model="courseForm.name" type="text" placeholder="Ej. Introducción a la Programación" maxlength="100" required />
            </div>
            <div class="form-group">
              <label for="courseCredits">Créditos</label>
              <input id="courseCredits" v-model.number="courseForm.credits" type="number" min="1" max="10" required />
            </div>
            <div class="form-group">
              <label for="courseSemester">Semestre</label>
              <select id="courseSemester" v-model.number="courseForm.semester" required>
                <option v-for="n in totalSemestersCount" :key="n" :value="n">Semestre {{ n }}</option>
              </select>
            </div>
          </div>
          
          <div class="form-group prereq-section">
            <span class="form-label">Prerrequisitos (Selecciona las asignaturas previas)</span>
            <div class="prereq-list scroll-container">
              <div v-for="c in availablePrerequisites" :key="c.code" class="prereq-item">
                <input 
                  type="checkbox" 
                  :id="'prereq-' + c.code" 
                  :value="c.code" 
                  v-model="courseForm.prerequisites" 
                />
                <label :for="'prereq-' + c.code" class="checkbox-label">
                  <strong>{{ c.code }}</strong> - {{ c.name }} (Semestre {{ c.semester }})
                </label>
              </div>
              <div v-if="availablePrerequisites.length === 0" class="no-prereqs">
                No hay otros ramos disponibles en semestres anteriores para configurar como prerrequisitos.
              </div>
            </div>
          </div>

          <div class="divider" style="margin: 1.5rem 0 1rem 0; height: 1px; background-color: var(--border-color);"></div>

          <div class="form-group schedule-toggle-section">
            <label class="checkbox-container" style="display:flex; align-items:center; gap:0.5rem; cursor:pointer;">
              <input type="checkbox" v-model="courseForm.hasSchedule" style="width: 18px; height: 18px;">
              Configurar horario para inscribir este ramo en mi Horario de Clases
            </label>
          </div>

          <div v-if="courseForm.hasSchedule" class="schedule-inputs-group animate-fade-in" style="margin-top: 1rem; display: flex; flex-direction: column; gap: 1.25rem;">
            <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1.25rem;">
              <div class="form-group" style="margin-bottom: 0;">
                <label for="courseDay">Día de la Semana</label>
                <select id="courseDay" v-model.number="courseForm.day_of_week" required>
                  <option :value="1">Lunes</option>
                  <option :value="2">Martes</option>
                  <option :value="3">Miércoles</option>
                  <option :value="4">Jueves</option>
                  <option :value="5">Viernes</option>
                  <option :value="6">Sábado</option>
                </select>
              </div>
              <div class="form-group" style="margin-bottom: 0;">
                <label for="courseStart">Hora de Inicio</label>
                <input id="courseStart" type="time" v-model="courseForm.start_time" required style="height: 38px; padding: 0.5rem; border-radius: 4px; border: 1px solid var(--border-color); background: var(--bg-surface); color: var(--text-primary);" />
              </div>
              <div class="form-group" style="margin-bottom: 0;">
                <label for="courseEnd">Hora de Término</label>
                <input id="courseEnd" type="time" v-model="courseForm.end_time" required style="height: 38px; padding: 0.5rem; border-radius: 4px; border: 1px solid var(--border-color); background: var(--bg-surface); color: var(--text-primary);" />
              </div>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 2fr; gap: 1.25rem;">
              <div class="form-group" style="margin-bottom: 0;">
                <label for="courseClassroom">Sala</label>
                <input id="courseClassroom" type="text" v-model="courseForm.classroom" placeholder="Ej. L-201" maxlength="50" required style="height: 38px; padding: 0.5rem; border-radius: 4px; border: 1px solid var(--border-color); background: var(--bg-surface); color: var(--text-primary);" />
              </div>
              <div class="form-group" style="margin-bottom: 0;">
                <label for="courseTeacher">Profesor</label>
                <input id="courseTeacher" type="text" v-model="courseForm.teacher" placeholder="Ej. Dr. Hector Gomez" maxlength="100" required style="height: 38px; padding: 0.5rem; border-radius: 4px; border: 1px solid var(--border-color); background: var(--bg-surface); color: var(--text-primary);" />
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="showCourseModal = false">Cancelar</button>
            <button type="submit" class="btn btn-primary">Guardar</button>
          </div>
        </form>
      </div>
    </div>

  </div>
</template>

<style scoped>
.malla-container { display: flex; flex-direction: column; gap: 2rem; }
.page-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }
.header-actions { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; }
.career-select { padding: 0.6rem 1rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color); background: var(--bg-surface); color: var(--text-primary); font-size: 1rem; min-width: 240px; }

.btn-icon {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

/* Estilo tipo Excel / Foto */
.malla-table-container {
  overflow-x: auto;
  background: var(--bg-surface);
  border-radius: var(--radius-md);
  padding: 1rem;
  box-shadow: var(--shadow-sm);
}

.malla-table {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(140px, 1fr);
  gap: 2px; /* Gaps pequeños como celdas de excel */
}

.semester-col {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.semester-header-cell {
  background-color: #3b3f46;
  color: #fff;
  text-align: center;
  padding: 0.6rem 0.25rem;
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.5rem;
  min-height: 40px;
}

.btn-add-course-sm {
  background: transparent;
  border: 1px solid rgba(255,255,255,0.3);
  color: white;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.courses-stack { 
  display: flex; 
  flex-direction: column; 
  gap: 2px; 
}

.loading { text-align: center; color: var(--text-secondary); font-size: 1.2rem; margin-top: 2rem; }

/* Modal overlays and content */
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
  max-width: 480px;
  background: var(--bg-surface);
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  position: relative;
  box-shadow: var(--shadow-lg);
}
.course-modal {
  max-width: 600px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.modal-header h2 {
  font-size: 1.5rem;
  margin: 0;
}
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
.close-btn:hover {
  background-color: var(--bg-base);
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1.25rem;
}
.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.25rem;
}

.prereq-section {
  margin-top: 0.5rem;
}
.prereq-list {
  max-height: 200px;
  overflow-y: auto;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  padding: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  background: var(--bg-base);
}
.prereq-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.prereq-item input[type="checkbox"] {
  width: auto;
}
.checkbox-label {
  margin: 0;
  font-size: 0.85rem;
  color: var(--text-primary);
  cursor: pointer;
}
.no-prereqs {
  font-size: 0.8rem;
  color: var(--text-muted);
  text-align: center;
  padding: 1rem 0;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1rem;
}

/* Scroll Container */
.scroll-container::-webkit-scrollbar {
  width: 6px;
}
.scroll-container::-webkit-scrollbar-thumb {
  background-color: var(--border-color);
  border-radius: 3px;
}
</style>
