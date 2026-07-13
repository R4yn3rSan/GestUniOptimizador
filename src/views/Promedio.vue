<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { supabase } from '../services/supabaseClient';
import { 
  store, 
  addGrade, 
  deleteGrade, 
  calculateSubjectAverage,
  addSubject,
  deleteSubject,
  finishSemester
} from '../store/store';
import { 
  Percent, 
  Plus, 
  Trash2, 
  AlertTriangle, 
  CheckCircle, 
  Info,
  Sliders,
  ChevronRight,
  X
} from '@lucide/vue';

// Local State
const selectedSubjectId = ref<string>('');
const newGradeName = ref('');
const newGradeVal = ref<number | null>(null);
const newGradeWeight = ref<number | null>(null);
const targetAverage = ref<number>(4); // Default passing grade in Chile

// Subject Creation Form States
const selectedMallaSubjectId = ref<string>('');
const showAddSubjModal = ref(false);
const institutionalSubjects = ref<any[]>([]);

const subjectsBySemester = computed(() => {
  const groups: Record<number, any[]> = {};
  for (const sub of institutionalSubjects.value) {
    if (!groups[sub.semester]) groups[sub.semester] = [];
    groups[sub.semester].push(sub);
  }
  return Object.keys(groups).sort((a,b) => Number(a) - Number(b)).map(k => ({
    semester: Number(k),
    subjects: groups[Number(k)]
  }));
});

onMounted(async () => {
  try {
    const { data, error } = await supabase
      .from('institutional_subjects')
      .select('*')
      .order('semester', { ascending: true })
      .order('name', { ascending: true });
    
    if (!error && data) {
      institutionalSubjects.value = data;
    }
  } catch (err) {
    console.error('Error fetching institutional subjects:', err);
  }
});

// Get current subjects
const currentSubjects = computed(() => {
  const current = store.subjects.filter(s => s.status === 'Current');
  return current;
});

// Set default selected subject
if (currentSubjects.value.length > 0 && !selectedSubjectId.value) {
  selectedSubjectId.value = currentSubjects.value[0].id;
}

const activeSubject = computed(() => {
  return store.subjects.find(s => s.id === selectedSubjectId.value);
});

// Grades for active subject
const activeGrades = computed(() => {
  return store.grades.filter(g => g.subjectId === selectedSubjectId.value);
});

// Calculations for active subject
const totalWeight = computed(() => {
  return activeGrades.value.reduce((sum, g) => sum + g.weight, 0);
});

const currentAverage = computed(() => {
  if (!selectedSubjectId.value) return 0;
  return calculateSubjectAverage(selectedSubjectId.value);
});

// Simulation Math
const simulationResult = computed(() => {
  const sum = activeGrades.value.reduce((acc, g) => acc + (g.grade * (g.weight / 100)), 0);
  const remaining = 100 - totalWeight.value;
  
  if (remaining <= 0) {
    return {
      possible: false,
      message: 'Evaluaciones al 100%. No hay notas por simular.',
      requiredGrade: 0,
      type: 'completed'
    };
  }
  
  // Math: sum + req * (remaining / 100) = target
  // req = (target - sum) * 100 / remaining
  const req = (targetAverage.value - sum) * 100 / remaining;
  const roundedReq = Number.parseFloat(req.toFixed(2));
  
  if (roundedReq <= 1) {
    return {
      possible: true,
      message: `¡Ya aseguraste tu meta! Con un 1.0 (nota mínima) en el ${remaining}% restante, tu promedio será mayor o igual a ${targetAverage.value}.`,
      requiredGrade: 1,
      type: 'secured'
    };
  } else if (roundedReq > 7) {
    return {
      possible: false,
      message: `Matemáticamente imposible. Para alcanzar un ${targetAverage.value}, necesitas obtener un ${roundedReq} en el ${remaining}% restante (nota máxima es 7.0).`,
      requiredGrade: roundedReq,
      type: 'impossible'
    };
  } else {
    return {
      possible: true,
      message: `Para alcanzar tu meta de ${targetAverage.value}, necesitas obtener en promedio un ${roundedReq} en el ${remaining}% restante de las evaluaciones.`,
      requiredGrade: roundedReq,
      type: 'possible'
    };
  }
});

// Operations
const handleAddGrade = () => {
  if (!selectedSubjectId.value || !newGradeName.value.trim() || newGradeVal.value === null || newGradeWeight.value === null) return;
  
  // Validations
  if (newGradeVal.value < 1 || newGradeVal.value > 7) {
    alert('La nota debe estar entre 1.0 y 7.0 según el sistema de evaluación chileno.');
    return;
  }
  
  if (newGradeWeight.value <= 0 || newGradeWeight.value > 100) {
    alert('La ponderación debe ser mayor a 0% y menor o igual a 100%.');
    return;
  }
  
  if (totalWeight.value + newGradeWeight.value > 100) {
    alert(`La suma total de ponderaciones no puede superar el 100%. Te queda un ${100 - totalWeight.value}% disponible.`);
    return;
  }
  
  addGrade({
    subjectId: selectedSubjectId.value,
    name: newGradeName.value.trim(),
    grade: Number(newGradeVal.value),
    weight: Number(newGradeWeight.value)
  });
  
  // Clear inputs
  newGradeName.value = '';
  newGradeVal.value = null;
  newGradeWeight.value = null;
};

const handleDeleteGrade = (id: string) => {
  deleteGrade(id);
};

const selectSubject = (id: string) => {
  selectedSubjectId.value = id;
};

const handleCreateSubject = () => {
  if (!selectedMallaSubjectId.value) {
    alert('Por favor selecciona una asignatura de la malla.');
    return;
  }
  
  const subj = institutionalSubjects.value.find(s => s.id === selectedMallaSubjectId.value);
  if (!subj) return;
  
  const colors = ['#818cf8', '#38bdf8', '#2dd4bf', '#34d399', '#a78bfa', '#fb7185', '#f59e0b', '#f472b6'];
  
  let randomIndex = 0;
  if (globalThis.window !== undefined && globalThis.window.crypto) {
    const array = new Uint32Array(1);
    globalThis.window.crypto.getRandomValues(array);
    randomIndex = array[0] % colors.length;
  } else {
    randomIndex = Date.now() % colors.length;
  }
  const randomColor = colors[randomIndex];
  
  addSubject({
    name: subj.name,
    code: subj.code,
    credits: subj.credits,
    status: 'Current',
    prerequisites: subj.prerequisites || [],
    semester: subj.semester,
    color: randomColor
  });
  
  // Auto select new subject
  setTimeout(() => {
    if (store.subjects.length > 0) {
      selectedSubjectId.value = store.subjects[store.subjects.length - 1].id;
    }
  }, 100);
  
  // Clear
  selectedMallaSubjectId.value = '';
  showAddSubjModal.value = false;
};

const handleDeleteSubject = (id: string) => {
  if (confirm('¿Estás seguro de que deseas eliminar este ramo por completo? Se borrarán todas sus calificaciones registradas.')) {
    deleteSubject(id);
    if (currentSubjects.value.length > 0) {
      selectedSubjectId.value = currentSubjects.value[0].id;
    } else {
      selectedSubjectId.value = '';
    }
  }
};

const showFinishSemesterModal = ref(false);
const semesterSummary = ref({ approved: 0, failed: 0 });

const handleFinishSemester = () => {
  const current = store.subjects.filter(s => s.status === 'Current');
  let app = 0; let fail = 0;
  current.forEach(s => {
    if (calculateSubjectAverage(s.id) >= 4.0) app++;
    else fail++;
  });
  semesterSummary.value = { approved: app, failed: fail };
  showFinishSemesterModal.value = true;
};

const confirmFinishSemester = () => {
  finishSemester();
  showFinishSemesterModal.value = false;
  selectedSubjectId.value = '';
};
</script>

<template>
  <div class="promedio-container animate-fade-in">
    <div class="promedio-header">
      <h1 class="page-title">Calculadora de Promedio de Notas</h1>
      <p class="page-subtitle">Gestiona tus ramos activos, ingresa tus calificaciones parciales y proyecta lo que necesitas para aprobar.</p>
    </div>

    <div v-if="currentSubjects.length === 0" class="no-subjects-panel glass-panel">
      <div class="no-subjects-icon">📚</div>
      <h3>No tienes ramos en curso</h3>
      <p>Ingresa los datos de tu primera asignatura actual a continuación para comenzar a gestionar tus calificaciones:</p>
      
      <!-- Direct Add Subject Form when empty -->
      <form @submit.prevent="handleCreateSubject" class="add-subject-form-empty glass-panel">
        <h4>Agregar tu Primer Ramo</h4>
        <div class="form-group" style="margin-bottom: 1.5rem;">
          <label for="subj-select-empty">Selecciona el Ramo desde tu Malla</label>
          <select id="subj-select-empty" v-model="selectedMallaSubjectId" required class="malla-select">
            <option value="" disabled selected>-- Elige una asignatura --</option>
            <optgroup v-for="group in subjectsBySemester" :key="group.semester" :label="`Semestre ${group.semester}`">
              <option v-for="sub in group.subjects" :key="sub.id" :value="sub.id">
                {{ sub.code }} - {{ sub.name }} ({{ sub.credits }} SCT)
              </option>
            </optgroup>
          </select>
        </div>
        <button type="submit" class="btn btn-primary w-100">
          <Plus class="btn-icon" /> Crear e Iniciar Ramo
        </button>
      </form>
    </div>

    <div v-else class="promedio-layout">
      <!-- Subjects Sidebar -->
      <div class="subjects-sidebar glass-panel">
        <div class="sidebar-header-row">
          <h3>Ramos Cursando</h3>
          <button class="btn btn-ghost btn-sm btn-icon-only text-primary" @click="showAddSubjModal = true" title="Agregar ramo nuevo">
            <Plus />
          </button>
        </div>
        
        <div class="subjects-selector-list">
          <button 
            v-for="sub in currentSubjects" 
            :key="sub.id" 
            class="subject-selector-btn"
            :class="{ 'active-selector': sub.id === selectedSubjectId }"
            :style="{ '--subject-color': sub.color }"
            @click="selectSubject(sub.id)"
          >
            <span class="color-dot" :style="{ backgroundColor: sub.color }"></span>
            <div class="selector-info">
              <span class="selector-code">{{ sub.code }}</span>
              <span class="selector-name">{{ sub.name }}</span>
            </div>
            <ChevronRight class="selector-arrow" />
          </button>
        </div>

        <div class="sidebar-footer" style="padding: 1rem; border-top: 1px solid var(--border-color); margin-top: auto;">
          <button class="btn btn-primary w-100" @click="handleFinishSemester">
            🏆 Terminar Semestre
          </button>
        </div>
      </div>

      <!-- Main Calculator area -->
      <div class="calculator-main" v-if="activeSubject">
        <div class="subject-overview-card glass-panel" :style="{ borderLeftColor: activeSubject.color }">
          <div class="overview-title-block">
            <span class="subject-badge" :style="{ backgroundColor: activeSubject.color + '15', color: activeSubject.color }">{{ activeSubject.code }}</span>
            <h2>{{ activeSubject.name }}</h2>
            <p>Créditos: {{ activeSubject.credits }}</p>
          </div>

          <div class="overview-score-block">
            <span class="score-label">Promedio Actual</span>
            <div class="score-row">
              <span class="score-value" :class="currentAverage >= 4.0 ? 'pass-color' : 'fail-color'">
                {{ currentAverage > 0 ? currentAverage.toFixed(2) : '1.0' }}
              </span>
              <div 
                class="score-badge badge" 
                :class="currentAverage >= 4.0 ? 'badge-success' : 'badge-danger'"
              >
                {{ currentAverage >= 4.0 ? 'Aprobando' : 'Riesgo' }}
              </div>
            </div>
            <p class="score-percentage">Ponderación registrada: {{ totalWeight }}% / 100%</p>
          </div>

          <div class="overview-actions-block">
            <button class="btn btn-ghost btn-sm text-danger" @click="handleDeleteSubject(activeSubject.id)" title="Eliminar este ramo">
              <Trash2 class="btn-icon" /> Quitar Ramo
            </button>
          </div>
        </div>

        <div class="calculator-workarea">
          <!-- Left: Grades list & form -->
          <div class="grades-column">
            <!-- Add Grade Form -->
            <div class="add-grade-card glass-panel">
              <h4>Agregar Nueva Calificación</h4>
              <form @submit.prevent="handleAddGrade" class="add-grade-form">
                <div class="form-group">
                  <label for="grade-name">Descripción</label>
                  <input type="text" id="grade-name" v-model="newGradeName" placeholder="Ej. Certamen 1, Tarea 1" maxlength="100" required />
                </div>
                <div class="form-row-2">
                  <div class="form-group">
                    <label for="grade-val">Nota (1.0 - 7.0)</label>
                    <input type="number" id="grade-val" v-model="newGradeVal" min="1" max="7" step="0.1" placeholder="Ej. 5.5" required />
                  </div>
                  <div class="form-group">
                    <label for="grade-weight">Porcentaje (%)</label>
                    <div class="input-with-suffix">
                      <input type="number" id="grade-weight" v-model="newGradeWeight" min="1" max="100" placeholder="Ej. 25" required />
                      <span class="input-suffix">%</span>
                    </div>
                  </div>
                </div>
                <button type="submit" class="btn btn-primary w-100">
                  <Plus class="btn-icon" /> Agregar Nota
                </button>
              </form>
            </div>

            <!-- Grades List Table -->
            <div class="grades-table-card glass-panel">
              <div class="card-header">
                <h4>Notas Registradas</h4>
                <span class="count-badge">{{ activeGrades.length }} notas</span>
              </div>

              <div class="grades-list" v-if="activeGrades.length > 0">
                <div v-for="g in activeGrades" :key="g.id" class="grade-row-item">
                  <div class="grade-info-col">
                    <span class="grade-row-name">{{ g.name }}</span>
                    <span class="grade-row-weight">Ponderación: {{ g.weight }}%</span>
                  </div>
                  <div class="grade-val-col">
                    <span class="grade-row-value">{{ g.grade.toFixed(1) }}</span>
                    <button class="btn-delete-grade" @click="handleDeleteGrade(g.id)" title="Eliminar nota">
                      <Trash2 />
                    </button>
                  </div>
                </div>
              </div>
              <div class="no-grades-message" v-else>
                <Percent class="no-grades-icon" />
                <p>No hay notas registradas para este ramo.</p>
                <span>Usa el formulario de arriba para ingresar tus evaluaciones.</span>
              </div>
            </div>
          </div>

          <!-- Right: Projections / Simulation -->
          <div class="projections-column">
            <div class="simulation-card glass-panel">
              <div class="card-header">
                <Sliders class="sim-header-icon" />
                <h4>Simulador de Aprobación</h4>
              </div>

              <div class="sim-settings">
                <label for="target-avg">Tu Promedio Objetivo</label>
                <div class="target-input-row">
                  <input 
                    type="range" 
                    id="target-avg-slider" 
                    v-model="targetAverage" 
                    min="4" 
                    max="7" 
                    step="0.1" 
                  />
                  <span class="target-value">{{ Number(targetAverage).toFixed(1) }}</span>
                </div>
                <p class="target-desc">Por defecto es 4.0 (mínimo para aprobar en Chile).</p>
              </div>

              <div 
                class="sim-results-panel" 
                :class="simulationResult.type"
              >
                <div class="sim-result-icon">
                  <CheckCircle v-if="simulationResult.type === 'secured' || simulationResult.type === 'possible'" />
                  <AlertTriangle v-if="simulationResult.type === 'impossible'" />
                  <Info v-if="simulationResult.type === 'completed'" />
                </div>
                <div class="sim-result-details">
                  <h5>Resultado Proyectado</h5>
                  <p class="sim-message">{{ simulationResult.message }}</p>
                  <div class="sim-required-box" v-if="simulationResult.type === 'possible'">
                    <span class="required-note-label">Nota Promedio Necesaria:</span>
                    <span class="required-note-value">{{ simulationResult.requiredGrade.toFixed(1) }}</span>
                  </div>
                </div>
              </div>

              <!-- General evaluation system notes -->
              <div class="evaluation-sys-notes">
                <h5><Info class="info-inline-icon" /> Sistema Chileno</h5>
                <p>La calificación universitaria en Chile utiliza una escala continua de 1.0 a 7.0. La nota mínima para aprobar una asignatura es 4.0. Las ponderaciones deben sumar exactamente 100% al finalizar el periodo académico.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Add Subject Modal (Sleek overlay) -->
    <div class="modal-overlay" v-if="showAddSubjModal" @click.self="showAddSubjModal = false">
      <div class="modal-card glass-panel animate-fade-in">
        <div class="modal-header">
          <h3>Agregar Nuevo Ramo</h3>
          <button class="btn-close" @click="showAddSubjModal = false"><X /></button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="handleCreateSubject" class="modal-form">
            <div class="form-group">
              <label for="subj-select-modal">Selecciona el Ramo desde tu Malla</label>
              <select id="subj-select-modal" v-model="selectedMallaSubjectId" required class="malla-select">
                <option value="" disabled selected>-- Elige una asignatura --</option>
                <optgroup v-for="group in subjectsBySemester" :key="group.semester" :label="`Semestre ${group.semester}`">
                  <option v-for="sub in group.subjects" :key="sub.id" :value="sub.id">
                    {{ sub.code }} - {{ sub.name }} ({{ sub.credits }} SCT)
                  </option>
                </optgroup>
              </select>
            </div>
            <div class="modal-actions-row">
              <button type="button" class="btn btn-secondary" @click="showAddSubjModal = false">Cancelar</button>
              <button type="submit" class="btn btn-primary">Crear Ramo</button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Finish Semester Modal -->
    <div v-if="showFinishSemesterModal" class="modal-backdrop">
      <div class="modal-content glass-panel animate-scale-in">
        <div class="modal-header">
          <h3>🏆 Terminar Semestre</h3>
          <button class="btn-close" @click="showFinishSemesterModal = false"><X /></button>
        </div>
        <div class="modal-body text-center" style="padding: 2rem 1rem;">
          <p style="font-size: 1.1rem; margin-bottom: 1rem; color: var(--text-primary);">
            Estás a punto de cerrar el semestre académico.
          </p>
          <p style="color: var(--text-secondary); margin-bottom: 2rem;">
            Según tus calificaciones actuales, se procesarán los siguientes ramos:
          </p>
          
          <div style="display: flex; justify-content: center; gap: 2rem; margin-bottom: 2rem;">
            <div style="background: rgba(34, 197, 94, 0.1); border: 1px solid #22c55e; padding: 1.5rem; border-radius: var(--radius-md); min-width: 120px;">
              <h2 style="color: #22c55e; font-size: 2.5rem; margin: 0;">{{ semesterSummary.approved }}</h2>
              <span style="color: #16a34a; font-weight: bold;">Aprobados</span>
            </div>
            <div style="background: rgba(239, 68, 68, 0.1); border: 1px solid #ef4444; padding: 1.5rem; border-radius: var(--radius-md); min-width: 120px;">
              <h2 style="color: #ef4444; font-size: 2.5rem; margin: 0;">{{ semesterSummary.failed }}</h2>
              <span style="color: #dc2626; font-weight: bold;">Reprobados</span>
            </div>
          </div>
          
          <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 2rem;">
            * Los ramos se marcarán permanentemente en tu malla curricular. Podrás seguir viendo sus notas en el historial.
          </p>
          
          <div class="modal-actions-row">
            <button class="btn btn-secondary" @click="showFinishSemesterModal = false">Cancelar</button>
            <button class="btn btn-primary" @click="confirmFinishSemester">Confirmar y Cerrar Semestre</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.promedio-container {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.no-subjects-panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 5rem 2rem;
  text-align: center;
  gap: 1rem;
}

.no-subjects-icon {
  font-size: 4rem;
}

.no-subjects-panel h3 {
  font-size: 1.5rem;
  font-family: var(--font-display);
}

.no-subjects-panel p {
  color: var(--text-secondary);
  max-width: 400px;
}

/* Layout structure */
.promedio-layout {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 1.5rem;
  align-items: flex-start;
}

@media (max-width: 1024px) {
  .promedio-layout {
    grid-template-columns: 1fr;
  }
}

/* Sidebar selector list styling */
.subjects-sidebar {
  padding: 1.5rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.subjects-sidebar h3 {
  font-size: 1.1rem;
  font-family: var(--font-display);
  padding-left: 0.5rem;
}

.subjects-selector-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.subject-selector-btn {
  display: flex;
  align-items: center;
  padding: 0.75rem 1rem;
  border-radius: var(--radius-sm);
  background-color: transparent;
  border: 1px solid transparent;
  cursor: pointer;
  width: 100%;
  text-align: left;
  transition: all var(--transition-fast);
  color: var(--text-primary);
}

.subject-selector-btn:hover {
  background-color: var(--primary-light);
}

.subject-selector-btn.active-selector {
  background-color: var(--primary-light);
  border-color: var(--border-glow);
}

.color-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  margin-right: 0.75rem;
  flex-shrink: 0;
}

.selector-info {
  display: flex;
  flex-direction: column;
  flex-grow: 1;
}

.selector-code {
  font-size: 0.75rem;
  font-weight: 700;
  font-family: var(--font-display);
  color: var(--text-muted);
}

.selector-name {
  font-size: 0.9rem;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.selector-arrow {
  width: 16px;
  height: 16px;
  color: var(--text-muted);
  transition: transform var(--transition-fast);
}

.subject-selector-btn:hover .selector-arrow {
  transform: translateX(2px);
  color: var(--primary);
}

/* Main Calculator Area styling */
.calculator-main {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.subject-overview-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.75rem;
  border-left: 5px solid var(--primary);
  flex-wrap: wrap;
  gap: 1.5rem;
}

.overview-title-block {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.subject-badge {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 0.75rem;
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  align-self: flex-start;
}

.overview-title-block h2 {
  font-size: 1.65rem;
  font-weight: 700;
  font-family: var(--font-display);
}

.overview-title-block p {
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.overview-score-block {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  text-align: right;
}

.score-label {
  font-size: 0.8rem;
  color: var(--text-secondary);
  font-weight: 500;
}

.score-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: 0.25rem 0;
}

.score-value {
  font-size: 2.25rem;
  font-weight: 850;
  font-family: var(--font-display);
  line-height: 1;
}

.score-percentage {
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.pass-color {
  color: var(--success);
}

.fail-color {
  color: var(--danger);
}

/* Calculator Work Area styling */
.calculator-workarea {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 1.5rem;
}

@media (max-width: 768px) {
  .calculator-workarea {
    grid-template-columns: 1fr;
  }
}

.grades-column {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.add-grade-card {
  padding: 1.5rem;
}

.add-grade-card h4 {
  font-size: 1.05rem;
  font-weight: 700;
  margin-bottom: 1rem;
}

.add-grade-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-row-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.input-with-suffix {
  position: relative;
  display: flex;
  align-items: center;
}

.input-with-suffix input {
  padding-right: 2rem;
}

.input-suffix {
  position: absolute;
  right: 1rem;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.w-100 {
  width: 100%;
}

/* Table Card styling */
.grades-table-card {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  min-height: 250px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.25rem;
  border-bottom: 1px solid var(--border-color);
  padding-bottom: 0.75rem;
}

.card-header h4 {
  font-size: 1.05rem;
  font-weight: 700;
}

.count-badge {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--primary);
  background-color: var(--primary-light);
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
}

.grades-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  max-height: 300px;
  overflow-y: auto;
}

.grade-row-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  border-radius: var(--radius-sm);
  background-color: rgba(255, 255, 255, 0.01);
  border: 1px solid var(--border-color);
  transition: border-color var(--transition-fast);
}

.grade-row-item:hover {
  border-color: var(--border-glow);
}

.grade-info-col {
  display: flex;
  flex-direction: column;
}

.grade-row-name {
  font-weight: 600;
  font-size: 0.95rem;
  color: var(--text-primary);
}

.grade-row-weight {
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.grade-val-col {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.grade-row-value {
  font-size: 1.35rem;
  font-weight: 800;
  font-family: var(--font-display);
  color: var(--text-primary);
}

.malla-select {
  width: 100%;
  padding: 0.8rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-color);
  background-color: var(--bg-surface);
  color: var(--text-primary);
  font-size: 1rem;
  cursor: pointer;
  transition: border-color var(--transition-fast);
}

.malla-select:focus {
  border-color: var(--primary);
  outline: none;
}


.btn-delete-grade {
  background: none;
  border: none;
  cursor: pointer;
  color: var(--text-muted);
  display: flex;
  padding: 0.4rem;
  border-radius: var(--radius-sm);
  transition: all var(--transition-fast);
}

.btn-delete-grade:hover {
  background-color: var(--danger-light);
  color: var(--danger);
}

.btn-delete-grade svg {
  width: 16px;
  height: 16px;
}

.no-grades-message {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex-grow: 1;
  text-align: center;
  padding: 2rem 0;
  color: var(--text-secondary);
}

.no-grades-icon {
  width: 36px;
  height: 36px;
  color: var(--text-muted);
  margin-bottom: 0.75rem;
}

.no-grades-message p {
  font-weight: 600;
  font-size: 0.95rem;
  color: var(--text-primary);
}

.no-grades-message span {
  font-size: 0.8rem;
}

/* Projections styling */
.projections-column {
  display: flex;
  flex-direction: column;
}

.simulation-card {
  padding: 1.75rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  position: sticky;
  top: 100px;
}

.sim-header-icon {
  width: 24px;
  height: 24px;
  color: var(--primary);
}

.simulation-card h4 {
  font-size: 1.1rem;
  font-family: var(--font-display);
}

.sim-settings {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.target-input-row {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.target-input-row input {
  flex-grow: 1;
}

.target-value {
  font-size: 1.5rem;
  font-weight: 800;
  font-family: var(--font-display);
  color: var(--primary);
  width: 40px;
  text-align: right;
}

.target-desc {
  font-size: 0.75rem;
  color: var(--text-muted);
}

/* Results panel colors */
.sim-results-panel {
  display: flex;
  gap: 1rem;
  padding: 1.25rem;
  border-radius: var(--radius-sm);
  border: 1px solid transparent;
}

.sim-results-panel.secured {
  background-color: var(--success-light);
  border-color: rgba(16, 185, 129, 0.2);
  color: var(--success);
}

.sim-results-panel.possible {
  background-color: var(--primary-light);
  border-color: rgba(99, 102, 241, 0.2);
  color: var(--primary);
}

.sim-results-panel.impossible {
  background-color: var(--danger-light);
  border-color: rgba(239, 68, 68, 0.2);
  color: var(--danger);
}

.sim-results-panel.completed {
  background-color: var(--bg-base);
  border-color: var(--border-color);
  color: var(--text-secondary);
}

.sim-result-icon {
  display: flex;
  margin-top: 0.15rem;
}

.sim-result-icon svg {
  width: 20px;
  height: 20px;
}

.sim-result-details {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.sim-result-details h5 {
  font-size: 0.95rem;
  font-weight: 700;
  color: inherit;
}

.sim-message {
  font-size: 0.85rem;
  line-height: 1.4;
  color: inherit;
}

.sim-required-box {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 0.5rem;
  background-color: var(--bg-surface);
  border: 1px dashed inherit;
  padding: 0.5rem 0.75rem;
  border-radius: var(--radius-sm);
}

.required-note-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.required-note-value {
  font-size: 1.5rem;
  font-weight: 900;
  font-family: var(--font-display);
  color: var(--primary);
}

.evaluation-sys-notes {
  border-top: 1px solid var(--border-color);
  padding-top: 1rem;
  margin-top: 0.5rem;
}

.evaluation-sys-notes h5 {
  font-size: 0.85rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 0.35rem;
  color: var(--text-primary);
  margin-bottom: 0.25rem;
}

.info-inline-icon {
  width: 14px;
  height: 14px;
  color: var(--text-muted);
}

.evaluation-sys-notes p {
  font-size: 0.75rem;
  color: var(--text-secondary);
  line-height: 1.4;
}

/* New Subject Management Styles */
.sidebar-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--border-color);
}

.add-subject-form-empty {
  margin-top: 1.5rem;
  padding: 1.5rem;
  width: 100%;
  max-width: 400px;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.add-subject-form-empty h4 {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 1.05rem;
}

.overview-actions-block {
  display: flex;
  align-items: center;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-card {
  width: 100%;
  max-width: 460px;
  padding: 2rem;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h3 {
  font-family: var(--font-display);
  font-size: 1.25rem;
  font-weight: 750;
}

.btn-close {
  background: transparent;
  border: none;
  cursor: pointer;
  color: var(--text-secondary);
  display: flex;
  padding: 0.25rem;
  border-radius: 50%;
  transition: all var(--transition-fast);
}

.btn-close:hover {
  background-color: var(--border-color);
  color: var(--text-primary);
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.modal-actions-row {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 0.5rem;
}
</style>
