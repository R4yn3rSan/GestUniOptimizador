<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { mallaService } from '../services/mallaService';
import CourseCard from '../components/malla/CourseCard.vue';

const careers = ref<any[]>([]);
const selectedCareer = ref('');
const curriculum = ref<any[]>([]);
const loading = ref(false);

const loadCareers = async () => {
    try {
        careers.value = await mallaService.getCareers();
        if (careers.value.length > 0) {
            selectedCareer.value = careers.value[0].id;
            await loadCurriculum();
        }
    } catch (e) {
        console.error(e);
    }
};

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

const semesters = computed(() => {
    const maxSem = Math.max(...curriculum.value.map(c => c.semester), 0);
    const sems = [];
    for(let i=1; i<=maxSem; i++) {
        sems.push({
            number: i,
            courses: curriculum.value.filter(c => c.semester === i)
        });
    }
    return sems;
});

// Mock user progress: for a real app, you would fetch user's passed subjects
const getCourseStatus = (_course: any) => {
    // For demo purposes, random status
    const rand = Math.random();
    if (rand > 0.7) return 'Approved';
    if (rand > 0.4) return 'Current';
    if (rand > 0.2) return 'Pending';
    return 'Locked';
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
      <select v-model="selectedCareer" @change="loadCurriculum" class="career-select">
          <option v-for="c in careers" :key="c.id" :value="c.id">{{ c.name }}</option>
      </select>
    </div>

    <div v-if="loading" class="loading">Cargando malla...</div>
    
    <div v-else class="malla-grid">
        <div v-for="sem in semesters" :key="sem.number" class="semester-column glass-panel">
            <h3 class="semester-title">Semestre {{ sem.number }}</h3>
            <div class="courses-stack">
                <CourseCard 
                    v-for="course in sem.courses" 
                    :key="course.id" 
                    :course="course"
                    :status="getCourseStatus(course)"
                />
            </div>
        </div>
    </div>
  </div>
</template>

<style scoped>
.malla-container { display: flex; flex-direction: column; gap: 2rem; }
.page-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }
.career-select { padding: 0.6rem 1rem; border-radius: var(--radius-sm); border: 1px solid var(--border-color); background: var(--bg-surface); color: var(--text-primary); font-size: 1rem; }
.malla-grid { display: flex; gap: 1.5rem; overflow-x: auto; padding-bottom: 1rem; align-items: stretch; }
.semester-column { min-width: 280px; display: flex; flex-direction: column; gap: 1.5rem; padding: 1.25rem; }
.semester-title { text-align: center; font-family: var(--font-display); color: var(--text-secondary); border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem; }
.courses-stack { display: flex; flex-direction: column; gap: 1rem; }
.loading { text-align: center; color: var(--text-secondary); font-size: 1.2rem; margin-top: 2rem; }
</style>
