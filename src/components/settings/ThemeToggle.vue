<script setup lang="ts">
// Interruptor de Tema (Apariencia)
// Permite alternar de manera visual entre el tema claro (Light) y oscuro (Dark) en la configuración.

defineProps<{
    modelValue: string; // 'light' or 'dark'
}>();

const emit = defineEmits(['update:modelValue', 'change']);

const toggle = (event: Event) => {
    const isChecked = (event.target as HTMLInputElement).checked;
    const val = isChecked ? 'dark' : 'light';
    emit('update:modelValue', val);
    emit('change', val);
};
</script>

<template>
    <div class="theme-toggle">
        <span>Light</span>
        <label class="switch" for="theme-checkbox" aria-label="Cambiar tema claro u oscuro">
            <input id="theme-checkbox" type="checkbox" :checked="modelValue === 'dark'" @change="toggle">
            <span class="slider round"></span>
        </label>
        <span>Dark</span>
    </div>
</template>

<style scoped>
.theme-toggle { display: flex; align-items: center; gap: 0.5rem; font-weight: bold; }
/* The switch - the box around the slider */
.switch { position: relative; display: inline-block; width: 50px; height: 24px; }
/* Hide default HTML checkbox */
.switch input { opacity: 0; width: 0; height: 0; }
/* The slider */
.slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: #ccc; transition: .4s; }
.slider:before { position: absolute; content: ""; height: 16px; width: 16px; left: 4px; bottom: 4px; background-color: white; transition: .4s; }
input:checked + .slider { background-color: var(--primary); }
input:focus + .slider { box-shadow: 0 0 1px var(--primary); }
input:checked + .slider:before { transform: translateX(26px); }
/* Rounded sliders */
.slider.round { border-radius: 34px; }
.slider.round:before { border-radius: 50%; }
</style>
