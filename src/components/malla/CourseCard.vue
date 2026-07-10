<script setup lang="ts">
// Tarjeta de Asignatura (Malla)
// Representa una asignatura individual en la malla con su código, créditos, pre-requisitos y estado de avance.

import { Pencil, Trash2 } from 'lucide-vue-next';

const props = withDefaults(defineProps<{
    course: any;
    status: 'Approved' | 'Current' | 'Pending' | 'Locked' | 'Failed';
    editable?: boolean;
}>(), {
    editable: false
});

const emit = defineEmits<{
    (e: 'edit', course: any): void;
    (e: 'delete', courseId: string): void;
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
        <div class="course-header">
            <div class="course-code">{{ course.code }}</div>
            <div class="course-actions" v-if="editable">
                <button class="action-btn edit" @click.stop="emit('edit', course)" title="Editar Ramo">
                    <Pencil :size="14" />
                </button>
                <button class="action-btn delete" @click.stop="emit('delete', course.id)" title="Eliminar Ramo">
                    <Trash2 :size="14" />
                </button>
            </div>
        </div>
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
    position: relative;
}
.course-card:hover {
    transform: translateY(-2px);
}
.course-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
}
.course-code { font-weight: bold; font-family: var(--font-display); }
.course-actions {
    display: flex;
    gap: 0.25rem;
}
.action-btn {
    background: none;
    border: none;
    cursor: pointer;
    padding: 0.25rem;
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background-color var(--transition-fast), color var(--transition-fast);
}
.action-btn:hover {
    background-color: var(--primary-light);
}
.action-btn.edit:hover {
    color: var(--primary);
}
.action-btn.delete:hover {
    color: var(--danger);
}
.course-name { font-size: 0.9rem; flex-grow: 1; }
.course-credits, .course-prereqs { font-size: 0.75rem; color: var(--text-secondary); }
.course-status { font-weight: bold; font-size: 0.8rem; text-transform: uppercase; }
</style>
