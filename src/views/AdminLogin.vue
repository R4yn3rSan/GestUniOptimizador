<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { adminStore } from '../store/adminStore';
import { LogIn, Lock, ShieldAlert } from 'lucide-vue-next';

const router = useRouter();

const adminId = ref('');
const password = ref('');
const errorMsg = ref('');
const isLoading = ref(false);

const handleAdminLogin = async () => {
  errorMsg.value = '';
  if (!adminId.value.trim() || !password.value.trim()) {
    errorMsg.value = 'Por favor ingresa RUT y contraseña de administrador.';
    return;
  }

  // Validación de credenciales especiales del administrador
  isLoading.value = true;
  
  // Simulamos delay de red
  await new Promise(resolve => setTimeout(resolve, 800));
  
  if (adminId.value === 'ADMIN-123' && password.value === 'admin2026') {
    adminStore.login(adminId.value, 'Bearer admin-secret-token');
    router.push({ name: 'AdminSearch' });
  } else {
    errorMsg.value = 'Credenciales de administrador incorrectas.';
  }
  
  isLoading.value = false;
};
</script>

<template>
  <div class="login-container">
    <div class="glow-orb orb-admin"></div>

    <div class="login-card glass-panel animate-fade-in">
      <div class="login-header">
        <div class="logo-badge admin-badge">
          <ShieldAlert class="logo-icon" />
        </div>
        <h1>Portal Administrador</h1>
        <p>GestUni - Acceso Restringido</p>
      </div>

      <form @submit.prevent="handleAdminLogin" class="login-form">
        <div class="form-group">
          <label for="adminId">ID Administrador (RUT Especial)</label>
          <div class="input-wrapper">
            <ShieldAlert class="input-icon" />
            <input 
              type="text" 
              id="adminId" 
              v-model="adminId" 
              placeholder="Ej. ADMIN-123" 
              required
            />
          </div>
        </div>

        <div class="form-group">
          <label for="password">Contraseña Especial</label>
          <div class="input-wrapper">
            <Lock class="input-icon" />
            <input 
              type="password" 
              id="password" 
              v-model="password" 
              placeholder="••••••••"
              required
            />
          </div>
        </div>

        <div v-if="errorMsg" class="error-alert animate-fade-in">
          {{ errorMsg }}
        </div>

        <button type="submit" class="btn btn-primary btn-login admin-btn" :disabled="isLoading">
          <LogIn v-if="!isLoading" class="btn-icon" />
          <span v-else class="spinner"></span>
          {{ isLoading ? 'Verificando...' : 'Acceder' }}
        </button>
      </form>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100vw;
  min-height: 100vh;
  background-color: #0f172a; /* Dark theme */
  overflow: hidden;
}

.glow-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.2;
  z-index: 0;
}

.orb-admin {
  width: 500px;
  height: 500px;
  background: #ef4444;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  animation: pulse 10s infinite alternate;
}

@keyframes pulse {
  0% { transform: translate(-50%, -50%) scale(1); opacity: 0.1; }
  100% { transform: translate(-50%, -50%) scale(1.2); opacity: 0.3; }
}

.login-card {
  position: relative;
  z-index: 10;
  width: 100%;
  max-width: 400px;
  padding: 2.5rem 2.25rem;
  border-radius: 12px;
  background: rgba(30, 41, 59, 0.7);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5);
  color: white;
}

.login-header {
  text-align: center;
  margin-bottom: 2rem;
}

.admin-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  border-radius: 16px;
  background-color: rgba(220, 38, 38, 0.2);
  color: #fca5a5;
  margin-bottom: 1rem;
  border: 1px solid rgba(220, 38, 38, 0.4);
}

.logo-icon {
  width: 36px;
  height: 36px;
}

h1 {
  font-size: 1.8rem;
  font-weight: 700;
  margin-bottom: 0.25rem;
  color: white;
}

p {
  color: #94a3b8;
  font-size: 0.9rem;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  text-align: left;
}

label {
  margin-bottom: 0.5rem;
  font-size: 0.85rem;
  color: #cbd5e1;
  font-weight: 500;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 1rem;
  width: 18px;
  height: 18px;
  color: #64748b;
}

input {
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 2.75rem;
  border-radius: 8px;
  border: 1px solid #334155;
  background-color: #0f172a;
  color: white;
  outline: none;
  transition: border-color 0.2s;
}

input:focus {
  border-color: #ef4444;
}

.admin-btn {
  background-color: #dc2626;
  color: white;
  border: none;
  padding: 0.75rem;
  border-radius: 8px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  cursor: pointer;
  transition: background-color 0.2s;
  margin-top: 1rem;
}

.admin-btn:hover {
  background-color: #b91c1c;
}

.admin-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.error-alert {
  color: #fee2e2;
  background-color: rgba(220, 38, 38, 0.3);
  border: 1px solid rgba(220, 38, 38, 0.4);
  padding: 0.75rem;
  border-radius: 8px;
  font-size: 0.85rem;
  text-align: center;
}

.spinner {
  display: inline-block;
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: #fff;
  animation: spin 1s ease-in-out infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.animate-fade-in {
  animation: fadeIn 0.5s ease-out forwards;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
