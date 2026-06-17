<script setup lang="ts">

const props = defineProps<{
    course: any;
    status: 'Approved' | 'Current' | 'Pending' | 'Locked';
}>();

const getStatusColor = (status: string) => {
    switch(status) {
        case 'Approved': return 'var(--success)';
        case 'Current': return 'var(--primary)';
        case 'Pending': return 'var(--warning)';
        case 'Locked': default: return 'var(--text-muted)';
    }
};
</script>

<template>
    <div class="course-card glass-panel" :style="{ borderLeftColor: getStatusColor(status) }">
        <div class="course-code">{{ course.code }}</div>
        <div class="course-name">{{ course.name }}</div>
        <div class="course-credits">{{ course.credits }} Créditos</div>
        <div class="course-status" :style="{ color: getStatusColor(status) }">{{ status }}</div>
        <div class="course-prereqs" v-if="course.prerequisites && course.prerequisites.length > 0">
            Pre-reqs: {{ course.prerequisites.join(', ') }}
        </div>
    </div>
</template>

<style scoped>
.course-card {
    padding: 1rem;
    border-left: 4px solid;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    min-height: 120px;
    background-color: var(--bg-surface);
    transition: transform 0.2s;
}
.course-card:hover {
    transform: translateY(-2px);
}
.course-code { font-weight: bold; font-family: var(--font-display); }
.course-name { font-size: 0.9rem; flex-grow: 1; }
.course-credits, .course-prereqs { font-size: 0.75rem; color: var(--text-secondary); }
.course-status { font-weight: bold; font-size: 0.8rem; text-transform: uppercase; }
</style>
