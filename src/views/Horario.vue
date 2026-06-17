<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { scheduleService } from '../services/scheduleService';
import { store } from '../store/store';
import TimeBlock from '../components/horario/TimeBlock.vue';

const availableSections = ref<any[]>([]);
const userSchedule = ref<any[]>([]);
const loading = ref(false);

const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const hours = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'];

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
    for(let i=0; i<courseCode.length; i++) hash += courseCode.charCodeAt(i);
    return colors[hash % colors.length];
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
      <button class="btn btn-secondary" @click="loadData">Actualizar</button>
    </div>

    <div v-if="loading" class="loading">Cargando horario...</div>
    
    <div v-else class="schedule-grid-container glass-panel">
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
                    />
                </div>
            </template>
        </div>
    </div>
  </div>
</template>

<style scoped>
.horario-container { display: flex; flex-direction: column; gap: 2rem; }
.page-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }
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
</style>
