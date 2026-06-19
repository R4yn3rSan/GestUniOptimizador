<script setup lang="ts">
// HISTORIA #33: Menú de Configuración y Preferencias
// Vista principal para configurar la apariencia (tema claro/oscuro), periodo académico inicial y notificaciones.

import { ref, onMounted } from 'vue';
import { preferencesService } from '../services/preferencesService';
import { store } from '../store/store';
import ThemeToggle from '../components/settings/ThemeToggle.vue';

const preferences = ref({
    theme: 'light',
    default_academic_period: '',
    email_notifications: true
});

const saving = ref(false);

// ====== CARGAR CONFIGURACIÓN ======
// Carga las preferencias de tema, periodo académico y notificaciones desde la base de datos o el almacenamiento local.
const loadData = async () => {
    try {
        const run = store.session.studentRun || '12.345.678-9';
        const data = await preferencesService.getPreferences(run);
        if (data) {
            preferences.value = {
                ...data,
                email_notifications: data.email_notifications === 1
            };
            applyTheme(preferences.value.theme);
        } else {
            // Sincronizar con el tema actual si no existen preferencias en la BD
            const currentTheme = localStorage.getItem('gestuni_theme') || 'light';
            preferences.value.theme = currentTheme;
        }
    } catch(e) {
        console.error(e);
    }
};

// ====== GUARDAR CAMBIOS DE PREFERENCIAS ======
// Persiste en la base de datos los cambios en la apariencia, periodo y notificaciones del usuario.
const savePreferences = async () => {
    saving.value = true;
    try {
        const run = store.session.studentRun || '12.345.678-9';
        await preferencesService.updatePreferences(run, preferences.value);
        applyTheme(preferences.value.theme);
        alert('Preferencias guardadas exitosamente');
    } catch(e) {
        console.error(e);
        alert('Error al guardar preferencias');
    } finally {
        saving.value = false;
    }
};

const handleThemeChange = (newTheme: string) => {
    applyTheme(newTheme);
};

const applyTheme = (theme: string) => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('gestuni_theme', theme);
};

onMounted(() => {
    loadData();
});
</script>

<template>
  <div class="settings-container animate-fade-in">
    <div class="page-header">
      <div>
        <h1 class="page-title">Configuración</h1>
        <p class="page-subtitle">Gestiona tus preferencias de sistema.</p>
      </div>
    </div>

    <div class="settings-card glass-panel">
        <div class="setting-group">
            <h3>Apariencia</h3>
            <p>Selecciona tu tema preferido para la aplicación.</p>
            <ThemeToggle v-model="preferences.theme" @change="handleThemeChange" />
        </div>

        <div class="divider"></div>

        <div class="setting-group">
            <h3>Periodo Académico</h3>
            <p>Selecciona el periodo por defecto al cargar tus ramos.</p>
            <select v-model="preferences.default_academic_period" class="form-control">
                <option value="2026-1">2026 - Primer Semestre</option>
                <option value="2026-2">2026 - Segundo Semestre</option>
            </select>
        </div>

        <div class="divider"></div>

        <div class="setting-group">
            <h3>Notificaciones</h3>
            <label class="checkbox-container" style="display:flex; align-items:center; gap:0.5rem; cursor:pointer;">
                <input type="checkbox" v-model="preferences.email_notifications" style="width: 18px; height: 18px;">
                Recibir notificaciones por correo electrónico de mis tareas
            </label>
        </div>

        <div class="actions">
            <button class="btn btn-primary" @click="savePreferences" :disabled="saving">
                {{ saving ? 'Guardando...' : 'Guardar Cambios' }}
            </button>
        </div>
    </div>
  </div>
</template>

<style scoped>
.settings-container { display: flex; flex-direction: column; gap: 2rem; max-width: 800px; margin: 0 auto; }
.settings-card { padding: 2rem; border-radius: var(--radius-md); display: flex; flex-direction: column; gap: 1.5rem; }
.setting-group { display: flex; flex-direction: column; gap: 0.5rem; }
.setting-group h3 { font-family: var(--font-display); color: var(--text-primary); }
.setting-group p { font-size: 0.9rem; color: var(--text-secondary); margin-bottom: 0.5rem; }
.divider { height: 1px; background-color: var(--border-color); margin: 1rem 0; }
.form-control { padding: 0.5rem; border-radius: 4px; border: 1px solid var(--border-color); width: 100%; max-width: 300px; background-color: var(--bg-base); color: var(--text-primary); }
.actions { margin-top: 1rem; display: flex; justify-content: flex-end; }
</style>
