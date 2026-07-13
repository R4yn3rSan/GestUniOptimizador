<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { Target, Plus, Trash2, Zap, AlertTriangle } from '@lucide/vue';
import { optimizerService, type OptimizacionRequest, type OptimizacionResponse } from '../services/optimizerService';
import { supabase } from '../services/supabaseClient';
import { store } from '../store/store';

const tiempoTotal = ref<number>(18);
const isLoading = ref<boolean>(false);
const error = ref<string | null>(null);
const resultado = ref<OptimizacionResponse | null>(null);

const asignaturas = ref<OptimizacionRequest['asignaturas']>([]);

const mallaSubjects = ref<any[]>([]);

onMounted(async () => {
  const { data, error: err } = await supabase
    .from('institutional_subjects')
    .select('*')
    .order('semester', { ascending: true });
    
  if (data) {
    mallaSubjects.value = data;
  }
  if (err) {
    console.error('Error fetching subjects from Supabase:', err);
  }
});

const activeMallaSubjects = computed(() => {
  const currentCodes = store.subjects.filter(s => s.status === 'Current').map(s => s.code);
  return mallaSubjects.value.filter(ms => currentCodes.includes(ms.code));
});

const onAsignaturaSeleccionada = (idx: number, selectedName: string) => {
  const subject = mallaSubjects.value.find(s => s.name === selectedName);
  if (subject) {
    asignaturas.value[idx].sct = subject.credits;
    asignaturas.value[idx].tasa_reprobacion = Number(subject.failure_rate);
    asignaturas.value[idx].prerrequisitos_bloqueados = subject.blocks_count;
  }
};

const getSubjectColor = (subjectName: string) => {
  if (!subjectName) return 'var(--border-color)';
  const subject = store.subjects.find(s => s.name === subjectName);
  return subject?.color || 'var(--primary)';
};

const agregarAsignatura = () => {
  asignaturas.value.push({
    nombre: '',
    sct: 0,
    tasa_reprobacion: 0,
    prerrequisitos_bloqueados: 0,
    preferencia: 3,
    evaluaciones: []
  });
};

const eliminarAsignatura = (index: number) => {
  asignaturas.value.splice(index, 1);
};

const agregarEvaluacion = (asignaturaIndex: number) => {
  asignaturas.value[asignaturaIndex].evaluaciones.push({
    nombre: 'Nueva Evaluación',
    peso: 0.5,
    min_horas: 1,
    max_horas: 5
  });
};

const eliminarEvaluacion = (asignaturaIndex: number, evalIndex: number) => {
  asignaturas.value[asignaturaIndex].evaluaciones.splice(evalIndex, 1);
};

const optimizar = async () => {
  isLoading.value = true;
  error.value = null;
  resultado.value = null;
  
  try {
    resultado.value = await optimizerService.optimizeTime({
      tiempo_total_disponible: tiempoTotal.value,
      asignaturas: asignaturas.value
    });
  } catch (err: any) {
    error.value = err.message || 'Error al conectar con el motor matemático.';
  } finally {
    isLoading.value = false;
  }
};
</script>

<template>
  <div class="optimizer-container fade-in">
    <div class="page-header">
      <div>
        <h1 class="page-title">
          <Target class="title-icon" /> Optimizador AHP + Simplex
        </h1>
        <p class="page-subtitle">Motor inteligente para balancear tus horas de estudio evitando sesgos.</p>
      </div>
    </div>

    <div class="optimizer-grid">
      <!-- PANEL IZQUIERDO: FORMULARIO -->
      <div class="form-panel glass-panel">
        <h2 class="section-title">Parámetros del Semestre</h2>
        
        <div class="form-group mb-4">
          <label>Tiempo Disponible (Horas):</label>
          <input type="number" v-model="tiempoTotal" min="1" max="100" class="input-field w-full" />
        </div>
        
        <div class="header-action">
          <h3>Asignaturas en Riesgo</h3>
          <button @click="agregarAsignatura" class="btn btn-sm btn-outline"><Plus :size="16"/> Agregar</button>
        </div>
        
        <div v-for="(asig, idx) in asignaturas" :key="idx" class="asig-card" :style="{ borderLeft: `4px solid ${getSubjectColor(asig.nombre)}` }">
          <div class="asig-header">
            <select v-model="asig.nombre" @change="onAsignaturaSeleccionada(idx, asig.nombre)" class="input-field input-title">
              <option value="" disabled>Seleccionar Asignatura en Curso...</option>
              <option v-for="sub in activeMallaSubjects" :key="sub.id" :value="sub.name">
                Sem {{ sub.semester }} | {{ sub.code }} - {{ sub.name }}
              </option>
            </select>
            <button @click="eliminarAsignatura(idx)" class="btn-icon text-danger"><Trash2 :size="16"/></button>
          </div>
          <div class="asig-grid">
            <div class="form-group">
              <label>SCT (Créditos) 🔒</label>
              <input type="number" v-model="asig.sct" class="input-field bg-muted" min="1" disabled title="Dato Institucional Fijo" />
            </div>
            <div class="form-group">
              <label>% Reprobación 🔒</label>
              <input type="number" v-model="asig.tasa_reprobacion" class="input-field bg-muted" step="0.01" disabled title="Dato Institucional Fijo" />
            </div>
            <div class="form-group">
              <label>Ramos Bloquea 🔒</label>
              <input type="number" v-model="asig.prerrequisitos_bloqueados" class="input-field bg-muted" min="0" disabled title="Dato Institucional Fijo" />
            </div>
            <div class="form-group">
              <label>Prioridad Alumno (1-5)</label>
              <input type="number" v-model="asig.preferencia" class="input-field" min="1" max="5" title="Tu prioridad subjetiva" />
            </div>
          </div>
          
          <div class="evals-section">
            <div class="evals-header">
              <h4>Evaluaciones</h4>
              <button @click="agregarEvaluacion(idx)" class="btn btn-sm btn-text"><Plus :size="14"/> Eval</button>
            </div>
            <div v-for="(ev, eidx) in asig.evaluaciones" :key="eidx" class="eval-row">
              <input type="text" v-model="ev.nombre" class="input-field input-sm flex-1" placeholder="Ej: Control 1" />
              <select v-model="ev.peso" class="input-field input-sm w-32" title="Tipo de Evaluación">
                <option :value="1.0">Examen Final</option>
                <option :value="0.8">Prueba / Certamen</option>
                <option :value="0.6">Proyecto</option>
                <option :value="0.4">Control</option>
                <option :value="0.2">Tarea / Taller</option>
              </select>
              <input type="number" v-model="ev.min_horas" class="input-field input-sm w-16" title="Mínimo Horas" />
              <input type="number" v-model="ev.max_horas" class="input-field input-sm w-16" title="Máximo Horas" />
              <button @click="eliminarEvaluacion(idx, eidx)" class="btn-icon"><Trash2 :size="14"/></button>
            </div>
          </div>
        </div>

        <button @click="optimizar" :disabled="isLoading" class="btn btn-primary btn-block mt-4">
          <Zap class="mr-2" v-if="!isLoading"/>
          <span v-if="isLoading">Procesando AHP...</span>
          <span v-else>Ejecutar Optimización Lineal</span>
        </button>
        
        <div v-if="error" class="error-msg mt-3">
          <AlertTriangle :size="16"/> {{ error }}
        </div>
      </div>

      <!-- PANEL DERECHO: RESULTADOS -->
      <div class="results-panel glass-panel">
        <h2 class="section-title">Resultados de Distribución</h2>
        
        <div v-if="!resultado" class="empty-state">
          <Target :size="48" class="text-muted mb-3" />
          <p>Configura tus parámetros y presiona Optimizar para ver cómo distribuir tu tiempo científicamente.</p>
        </div>
        
        <div v-else class="results-content">
          <div class="summary-card mb-4">
            <h3>Tiempo Óptimo Invertido</h3>
            <div class="big-number text-primary">{{ resultado.total_horas_asignadas }}<span class="text-sm text-muted">/ {{ tiempoTotal }} hrs</span></div>
          </div>
          
          <div class="tasks-list">
            <div v-for="(tarea, idx) in resultado.distribucion" :key="idx" class="task-result-card" :style="{ borderLeftColor: getSubjectColor(tarea.asignatura) }">
              <div class="task-info">
                <span class="task-asig">{{ tarea.asignatura }}</span>
                <span class="task-name">{{ tarea.evaluacion }}</span>
              </div>
              <div class="task-metrics">
                <div class="metric badge-primary">
                  {{ tarea.horas_asignadas }} hrs
                </div>
                <div class="metric badge-secondary tooltip" title="Coeficiente Interno Calculado por AHP">
                  Coef: {{ tarea.coeficiente_importancia }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.optimizer-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
}

@media (max-width: 900px) {
  .optimizer-grid {
    grid-template-columns: 1fr;
  }
}

.form-panel, .results-panel {
  padding: 1.5rem;
}

.header-action {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.header-action h3 {
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0;
}

.asig-card {
  background-color: var(--bg-surface);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 1rem;
  margin-bottom: 1rem;
}

.asig-header {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.input-title {
  font-weight: 600;
  flex: 1;
}

.asig-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  font-size: 0.75rem;
  color: var(--text-secondary);
  margin-bottom: 0.25rem;
}

.evals-section {
  background-color: rgba(0,0,0,0.02);
  padding: 0.75rem;
  border-radius: var(--radius-sm);
  border: 1px dashed var(--border-color);
}

.evals-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}
.evals-header h4 {
  font-size: 0.85rem;
  margin: 0;
}

.eval-row {
  display: flex;
  gap: 0.35rem;
  margin-bottom: 0.35rem;
  align-items: center;
}

.input-sm {
  padding: 0.25rem 0.5rem;
  font-size: 0.8rem;
}

.bg-muted {
  background-color: var(--bg-base);
  color: var(--text-muted);
  cursor: not-allowed;
  border-style: dashed;
}

.w-16 { width: 4rem; }
.w-20 { width: 5.5rem; }
.w-32 { width: 8.5rem; }
.flex-1 { flex: 1; }
.text-danger { color: var(--danger); }

.error-msg {
  color: var(--danger);
  background-color: var(--danger-light);
  padding: 0.75rem;
  border-radius: var(--radius-sm);
  display: flex;
  gap: 0.5rem;
  align-items: center;
  font-size: 0.9rem;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 300px;
  text-align: center;
  color: var(--text-muted);
}

.summary-card {
  background: linear-gradient(135deg, var(--primary-light) 0%, rgba(255,255,255,0.5) 100%);
  padding: 1.5rem;
  border-radius: var(--radius-md);
  border: 1px solid var(--primary-light);
  text-align: center;
}

.big-number {
  font-size: 3rem;
  font-weight: 800;
  font-family: var(--font-display);
  line-height: 1;
}

.tasks-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.task-result-card {
  background-color: var(--bg-surface);
  border: 1px solid var(--border-color);
  border-left: 4px solid var(--primary);
  border-radius: var(--radius-sm);
  padding: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.task-info {
  display: flex;
  flex-direction: column;
}

.task-asig {
  font-size: 0.75rem;
  color: var(--text-secondary);
  font-weight: 600;
  text-transform: uppercase;
}

.task-name {
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--text-primary);
}

.task-metrics {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  align-items: flex-end;
}

.badge-primary {
  background-color: var(--primary);
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-weight: 700;
  font-size: 0.9rem;
}

.badge-secondary {
  background-color: var(--bg-base);
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
  padding: 0.15rem 0.5rem;
  border-radius: 9999px;
  font-size: 0.7rem;
}
</style>
