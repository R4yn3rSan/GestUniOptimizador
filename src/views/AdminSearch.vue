<script setup lang="ts">
// Dummy comment to force PR update for Gitea
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { adminStore } from '../store/adminStore';
import { Search, LogOut, User, BarChart2, ShieldAlert, FileText, Download } from '@lucide/vue';
import { Bar } from 'vue-chartjs';
import * as XLSX from 'xlsx';
import { Chart as ChartJS, Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale } from 'chart.js';
import { baseURL } from '../services/apiService';

ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale);

const router = useRouter();
const searchRut = ref('');
const errorMsg = ref('');
const isLoading = ref(false);

const studentData = ref<any>(null);
const gradesHistory = ref<any[]>([]);

const handleLogout = () => {
  adminStore.logout();
  router.push({ name: 'AdminLogin' });
};

const formatRUT = (value: string) => {
  let cleaned = value.replaceAll(/[^0-9kK]/g, '').toUpperCase();
  if (cleaned.length > 9) cleaned = cleaned.slice(0, 9);
  if (cleaned.length <= 1) return cleaned;
  
  let dv = cleaned.slice(-1);
  let num = cleaned.slice(0, -1);
  
  let formattedNum = '';
  let count = 0;
  for (let i = num.length - 1; i >= 0; i--) {
    formattedNum = num[i] + formattedNum;
    count++;
    if (count === 3 && i > 0) {
      formattedNum = '.' + formattedNum;
      count = 0;
    }
  }
  return `${formattedNum}-${dv}`;
};

const handleSearch = async () => {
  errorMsg.value = '';
  studentData.value = null;
  gradesHistory.value = [];
  
  if (!searchRut.value.trim()) {
    errorMsg.value = 'Por favor ingresa un RUT válido.';
    return;
  }
  
  const formattedRut = formatRUT(searchRut.value);
  searchRut.value = formattedRut;
  
  isLoading.value = true;
  try {
    const response = await fetch(`${baseURL}/admin/users/${formattedRut}/grades-history`, {
      headers: {
        'Authorization': adminStore.session.token
      }
    });
    
    const result = await response.json();
    
    if (response.ok && result.success) {
      studentData.value = result.data.user;
      gradesHistory.value = result.data.history;
    } else {
      errorMsg.value = result.message || 'Usuario no encontrado.';
    }
  } catch (error) {
    console.error('Error fetching grades history:', error);
    errorMsg.value = 'Error de conexión con el servidor.';
  } finally {
    isLoading.value = false;
  }
};

const exportToExcel = () => {
  if (!studentData.value || !gradesHistory.value.length) return;
  
  const wsData = [
    ['GestUni - Historial Académico'],
    ['RUT:', studentData.value.run],
    ['Nombre:', studentData.value.name],
    ['Carrera:', studentData.value.career],
    [],
    ['Asignatura', 'Semestre', 'Nota Final', 'Estado']
  ];
  
  gradesHistory.value.forEach(subject => {
    let statusText = 'Cursando';
    if (subject.status === 'Approved') statusText = 'Aprobado';
    else if (subject.status === 'Failed') statusText = 'Reprobado';

    wsData.push([
      subject.name,
      subject.semester || '-',
      subject.grade || '-',
      statusText
    ]);
  });
  
  const ws = XLSX.utils.aoa_to_sheet(wsData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Historial');
  
  XLSX.writeFile(wb, `Historial_${studentData.value.run}.xlsx`);
};

const exportToPDF = () => {
  globalThis.print();
};

const chartData = computed(() => {
  if (!gradesHistory.value.length) return { labels: [], datasets: [] };
  
  const labels = gradesHistory.value.map(s => s.name);
  const data = gradesHistory.value.map(s => s.grade || 0);
  const backgroundColors = gradesHistory.value.map(s => {
    if (!s.grade) return '#cbd5e1'; // Sin nota
    if (s.grade >= 4) return '#10b981'; // Aprobado
    return '#ef4444'; // Reprobado
  });
  
  return {
    labels,
    datasets: [
      {
        label: 'Nota Final',
        data,
        backgroundColor: backgroundColors,
        borderRadius: 4
      }
    ]
  };
});

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    y: {
      beginAtZero: true,
      max: 7,
      ticks: {
        stepSize: 1
      }
    }
  }
};

// Indicadores KPI (Dashboard)
const totalSubjects = computed(() => gradesHistory.value.length);
const approvedSubjects = computed(() => gradesHistory.value.filter(s => s.grade >= 4).length);
const averageGrade = computed(() => {
  const grades = gradesHistory.value.filter(s => s.grade !== null && s.grade !== undefined);
  if (!grades.length) return '0.0';
  const sum = grades.reduce((acc, curr) => acc + curr.grade, 0);
  return (sum / grades.length).toFixed(1);
});
</script>

<template>
  <div class="admin-dashboard">
    <header class="admin-header">
      <div class="header-content">
        <div class="brand">
          <ShieldAlert class="brand-icon" />
          <h2>GestUni Admin</h2>
        </div>
        <div class="user-actions">
          <span class="admin-id">ID: {{ adminStore.session.rut }}</span>
          <button @click="handleLogout" class="btn-logout">
            <LogOut :size="18" /> Salir
          </button>
        </div>
      </div>
    </header>

    <main class="dashboard-content">
      <div class="search-section card">
        <h3>Buscador de Alumnos</h3>
        <p>Ingresa el RUT del alumno para ver su historial académico.</p>
        
        <form @submit.prevent="handleSearch" class="search-form">
          <div class="search-input-wrapper">
            <Search class="search-icon" />
            <input 
              type="text" 
              v-model="searchRut" 
              placeholder="12.345.678-9" 
              class="search-input"
            />
          </div>
          <button type="submit" class="btn-search" :disabled="isLoading">
            <span v-if="!isLoading">Buscar</span>
            <span v-else class="spinner"></span>
          </button>
        </form>
        
        <div v-if="errorMsg" class="error-msg">
          {{ errorMsg }}
        </div>
      </div>

      <div v-if="studentData" class="export-actions animate-fade-in">
        <button @click="exportToPDF" class="btn-export pdf">
          <FileText :size="18" /> Exportar a PDF
        </button>
        <button @click="exportToExcel" class="btn-export excel">
          <Download :size="18" /> Exportar a Excel
        </button>
      </div>

      <div v-if="studentData" class="results-grid">
        <div class="student-info card">
          <div class="card-header">
            <User class="card-icon" />
            <h3>Información del Alumno</h3>
          </div>
          <div class="info-list">
            <div class="info-item">
              <span class="label">RUT</span>
              <span class="value">{{ studentData.run }}</span>
            </div>
            <div class="info-item">
              <span class="label">Nombre</span>
              <span class="value">{{ studentData.name }}</span>
            </div>
            <div class="info-item">
              <span class="label">Carrera</span>
              <span class="value">{{ studentData.career }}</span>
            </div>
          </div>
        </div>

        <div class="chart-section card">
          <div class="card-header">
            <BarChart2 class="card-icon" />
            <h3>Dashboard del Alumno</h3>
          </div>
          
          <div class="kpi-grid">
            <div class="kpi-box">
              <span class="kpi-label">Promedio General</span>
              <span class="kpi-value highlight">{{ averageGrade }}</span>
            </div>
            <div class="kpi-box">
              <span class="kpi-label">Asignaturas</span>
              <span class="kpi-value">{{ totalSubjects }}</span>
            </div>
            <div class="kpi-box">
              <span class="kpi-label">Aprobadas</span>
              <span class="kpi-value success">{{ approvedSubjects }}</span>
            </div>
          </div>

          <div class="chart-container" v-if="gradesHistory.length > 0">
            <Bar :data="chartData" :options="chartOptions" />
          </div>
          <div v-else class="no-data">
            <p>El alumno no tiene asignaturas registradas.</p>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.admin-dashboard {
  min-height: 100vh;
  background-color: #f1f5f9;
  color: #334155;
  font-family: 'Inter', sans-serif;
}

.admin-header {
  background-color: #0f172a;
  color: white;
  padding: 1rem 2rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.brand-icon {
  color: #ef4444;
}

.brand h2 {
  font-weight: 700;
  font-size: 1.25rem;
  margin: 0;
}

.user-actions {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.admin-id {
  font-size: 0.9rem;
  color: #94a3b8;
  font-weight: 500;
}

.btn-logout {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-logout:hover {
  background: rgba(255, 255, 255, 0.1);
}

.dashboard-content {
  max-width: 1200px;
  margin: 2rem auto;
  padding: 0 1rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  border: 1px solid #e2e8f0;
}

.search-section {
  text-align: center;
  max-width: 600px;
  margin: 0 auto;
  width: 100%;
}

.search-section h3 {
  margin-top: 0;
  font-size: 1.25rem;
  color: #0f172a;
}

.search-section p {
  color: #475569;
  margin-bottom: 1.5rem;
  font-size: 0.95rem;
}

.search-form {
  display: flex;
  gap: 0.5rem;
}

.search-input-wrapper {
  position: relative;
  flex: 1;
}

.search-icon {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
  width: 18px;
  height: 18px;
}

.search-input {
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 2.5rem;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  outline: none;
  font-size: 1rem;
  transition: border-color 0.2s;
}

.search-input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.btn-search {
  background-color: #2563eb;
  color: white;
  border: none;
  padding: 0 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-search:hover:not(:disabled) {
  background-color: #1d4ed8;
}

.btn-search:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.error-msg {
  margin-top: 1rem;
  color: #b91c1c;
  font-size: 0.9rem;
  background: #fef2f2;
  padding: 0.5rem;
  border-radius: 6px;
  border: 1px solid #fee2e2;
}

.results-grid {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 1.5rem;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1.5rem;
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 1rem;
}

.card-header h3 {
  margin: 0;
  font-size: 1.1rem;
  color: #0f172a;
}

.card-icon {
  color: #3b82f6;
}

.info-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.info-item .label {
  font-size: 0.8rem;
  color: #475569;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-weight: 600;
}

.info-item .value {
  font-size: 1.05rem;
  color: #0f172a;
  font-weight: 500;
}

.chart-container {
  height: 300px;
  width: 100%;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.kpi-box {
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.kpi-label {
  font-size: 0.8rem;
  color: #475569;
  font-weight: 600;
  text-transform: uppercase;
  margin-bottom: 0.5rem;
}

.kpi-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: #0f172a;
}

.kpi-value.highlight {
  color: #3b82f6;
}

.kpi-value.success {
  color: #10b981;
}

.no-data {
  text-align: center;
  padding: 3rem 0;
  color: #475569;
}

.spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: #fff;
  animation: spin 1s ease-in-out infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 768px) {
  .results-grid {
    grid-template-columns: 1fr;
  }
}

.export-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1rem;
}

.btn-export {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  border-radius: 8px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
  color: white;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
}

.btn-export.pdf {
  background-color: #dc2626;
}
.btn-export.pdf:hover {
  background-color: #b91c1c;
  transform: translateY(-2px);
}

.btn-export.excel {
  background-color: #059669;
}
.btn-export.excel:hover {
  background-color: #047857;
  transform: translateY(-2px);
}

.animate-fade-in {
  animation: fadeIn 0.5s ease-out forwards;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Estilos de Impresión para Exportar a PDF usando window.print() */
@media print {
  body {
    background-color: white !important;
  }
  .admin-header, .search-section, .export-actions {
    display: none !important;
  }
  .dashboard-content {
    margin: 0 !important;
    padding: 0 !important;
  }
  .results-grid {
    display: block;
    width: 100%;
  }
  .card {
    box-shadow: none !important;
    border: 1px solid #ccc !important;
    margin-bottom: 20px !important;
    page-break-inside: avoid;
  }
  .chart-container {
    height: 400px !important;
    page-break-inside: avoid;
  }
}
</style>
