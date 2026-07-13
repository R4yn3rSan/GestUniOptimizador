<script setup lang="ts">
// Tarjeta de Asignatura (Malla)
// Representa una asignatura individual en la malla con su código, créditos, pre-requisitos y estado de avance.

import { Pencil, Trash2 } from '@lucide/vue';

const props = withDefaults(defineProps<{
    course: any;
    status: 'Approved' | 'Current' | 'Pending' | 'Locked' | 'Failed';
    editable?: boolean;
    isPrereqHighlight?: boolean;
    isPostreqHighlight?: boolean;
    isHovered?: boolean;
}>(), {
    editable: false,
    isPrereqHighlight: false,
    isPostreqHighlight: false,
    isHovered: false
});

const emit = defineEmits<{
    (e: 'edit', course: any): void;
    (e: 'delete', courseId: string): void;
    (e: 'mouseenter', course: any): void;
    (e: 'mouseleave', course: any): void;
}>();

const getStatusColor = (status: string) => {
    switch(status) {
        case 'Approved': return 'status-approved';
        case 'Current': return 'status-current';
        case 'Pending': return 'status-pending';
        case 'Locked': default: return 'status-locked';
    }
};

</script>

<template>
    <div 
      class="course-card-excel" 
      :class="[
        getStatusColor(status), 
        { 'highlight-prereq': isPrereqHighlight, 'highlight-postreq': isPostreqHighlight, 'is-hovered': isHovered }
      ]"
      @mouseenter="emit('mouseenter', course)"
      @mouseleave="emit('mouseleave', course)"
    >
        <div class="course-actions" v-if="editable">
            <button class="action-btn edit" @click.stop="emit('edit', course)" title="Editar Ramo"><Pencil :size="12" /></button>
            <button class="action-btn delete" @click.stop="emit('delete', course.id)" title="Eliminar Ramo"><Trash2 :size="12" /></button>
        </div>
        <div class="course-name">{{ course.name }}</div>
        <div class="course-meta">
            {{ course.code }} • {{ course.credits }} SCT
        </div>
    </div>
</template>

<style scoped>
.course-card-excel {
    padding: 0.75rem 0.5rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    min-height: 85px;
    border: 1px solid rgba(0,0,0,0.05);
    color: #2b2b2b;
    transition: filter 0.2s;
    position: relative;
    cursor: pointer;
}

/* Colores basados en el Portal UTA */
.status-pending { background-color: #ffffff; color: #333; } /* No cursada: Blanco */
.status-approved { background-color: #3b82f6; color: #ffffff; border-color: #2563eb; } /* Aprobada: Azul */
.status-current { background-color: #fef08a; color: #854d0e; border-color: #fde047; } /* Inscrita: Amarillo */
.status-failed { background-color: #ef4444; color: #ffffff; border-color: #dc2626; } /* Reprobada: Rojo */
.status-locked { background-color: #f3f4f6; color: #9ca3af; } /* Bloqueada: Gris claro */

/* Hover effects */
.course-card-excel:hover {
    filter: brightness(0.95);
    z-index: 10;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    transform: scale(1.02);
}

.course-card-excel.is-hovered {
    border: 2px solid #000;
}

/* Prerequisito / Postrequisito highlights */
.course-card-excel.highlight-prereq {
    background-color: #a855f7 !important; /* Morado para pre-requisitos */
    color: white !important;
    border-color: #9333ea !important;
}

.course-card-excel.highlight-postreq {
    background-color: #22c55e !important; /* Verde para post-requisitos (los que le siguen) */
    color: white !important;
    border-color: #16a34a !important;
}

.course-name { 
    font-size: 0.75rem; 
    font-weight: 700; 
    line-height: 1.2; 
    margin-bottom: 0.25rem; 
    width: 100%;
}

.course-meta { 
    font-size: 0.65rem; 
    opacity: 0.8; 
    font-family: var(--font-display);
}

.course-actions {
    position: absolute;
    top: 2px;
    right: 2px;
    display: flex;
    gap: 2px;
}
.action-btn {
    background: rgba(255,255,255,0.5);
    border: none;
    cursor: pointer;
    padding: 0.2rem;
    border-radius: 2px;
    color: #333;
    display: flex;
    align-items: center;
    justify-content: center;
}
.action-btn:hover { background: rgba(255,255,255,0.9); }

</style>
