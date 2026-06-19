<script setup lang="ts">
// Bloque de Tiempo (Horario)
// Muestra un bloque de clase individual en la grilla semanal con datos del curso, profesor y sala.

import { Trash2 } from '@lucide/vue';

defineProps<{
    courseName: string;
    courseCode: string;
    teacherName: string;
    building: string;
    roomNumber: string;
    startTime: string;
    endTime: string;
    colorClass: string;
    showDelete?: boolean;
}>();

const emit = defineEmits(['delete']);
</script>

<template>
    <div class="time-block" :class="colorClass">
        <div class="time-header">
            <span class="time-range">{{ startTime.substring(0,5) }} - {{ endTime.substring(0,5) }}</span>
            <button v-if="showDelete" class="delete-btn" @click.stop="emit('delete')" title="Dar de baja asignatura">
                <Trash2 :size="14" />
            </button>
        </div>
        <div class="course-info">
            <strong>{{ courseCode }}</strong><br/>{{ courseName }}
        </div>
        <div class="teacher-info">Prof. {{ teacherName }}</div>
        <div class="room-info">{{ building }} {{ roomNumber }}</div>
    </div>
</template>


<style scoped>
.time-block {
    padding: 0.5rem;
    border-radius: var(--radius-sm);
    font-size: 0.8rem;
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    height: 100%;
    color: #fff;
    box-shadow: var(--shadow-sm);
    transition: transform 0.2s;
}
.time-block:hover {
    transform: scale(1.02);
}
.time-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
}
.delete-btn {
    background: none;
    border: none;
    color: currentColor;
    opacity: 0.6;
    cursor: pointer;
    padding: 2px;
    border-radius: var(--radius-sm);
    display: flex;
    align-items: center;
    justify-content: center;
    transition: opacity 0.2s, background-color 0.2s;
}
.delete-btn:hover {
    opacity: 1;
    background-color: rgba(255, 255, 255, 0.2);
}
.time-range { font-weight: bold; font-size: 0.75rem; opacity: 0.9; }
.course-info { font-weight: 500; line-height: 1.2; margin: 0.2rem 0; }
.teacher-info, .room-info { font-size: 0.7rem; opacity: 0.85; }

/* Colors mapped from colorClass */
.color-primary { background-color: var(--primary); }
.color-success { background-color: var(--success); }
.color-warning { background-color: var(--warning); color: var(--text-primary); }
.color-danger { background-color: var(--danger); }
.color-info { background-color: var(--info); }
</style>
