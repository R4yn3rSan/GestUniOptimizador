<script setup lang="ts">

defineProps<{
    courseName: string;
    courseCode: string;
    teacherName: string;
    building: string;
    roomNumber: string;
    startTime: string;
    endTime: string;
    colorClass: string;
}>();
</script>

<template>
    <div class="time-block" :class="colorClass">
        <div class="time-range">{{ startTime.substring(0,5) }} - {{ endTime.substring(0,5) }}</div>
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
