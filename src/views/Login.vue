<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { login, registerUser } from '../store/store';
import { LogIn, User, GraduationCap, Lock, UserPlus } from '@lucide/vue';

const router = useRouter();
const mode = ref<'login' | 'register'>('login');

// Estados del Formulario
const username = ref('');
const career = ref('Ingeniería Civil Informática');
const password = ref('');
const run = ref('');

// Formatear RUT chileno dinámicamente: XX.XXX.XXX-X
const formatRUT = (value: string) => {
  let cleaned = value.replaceAll(/[^0-9kK]/g, '').toUpperCase();
  if (cleaned.length > 9) {
    cleaned = cleaned.slice(0, 9);
  }
  if (cleaned.length === 0) return '';
  if (cleaned.length <= 1) return cleaned;
  
  let dv = cleaned.slice(-1);
  let num = cleaned.slice(0, -1);
  
  // Formatear dígitos con puntos de derecha a izquierda sin regex lookahead para evitar ReDoS
  let formattedNum = '';
  let count = 0;
  for (let i = num.length - 1; i >= 0; i--) {
    formattedNum = num[i] + formattedNum;
    count++;
    if (count === 3 && i > 0) {
      formattedNum = '.' + formattedNum;
      count = 0;
    }
  }
  return `${formattedNum}-${dv}`;
};

// Validar RUT chileno usando el algoritmo de dígito verificador Módulo 11
const validateRUT = (value: string): boolean => {
  const cleaned = value.replaceAll(/[^0-9kK]/g, '').toUpperCase();
  // Excepción para el usuario de prueba
  if (cleaned === '123456789') return true;
  if (cleaned.length < 7 || cleaned.length > 9) return false;
  
  const body = cleaned.slice(0, -1);
  const dv = cleaned.slice(-1);
  
  let sum = 0;
  let multiplier = 2;
  for (let i = body.length - 1; i >= 0; i--) {
    sum += Number.parseInt(body[i], 10) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }
  
  const expectedDv = 11 - (sum % 11);
  let expectedDvChar = '';
  if (expectedDv === 11) expectedDvChar = '0';
  else if (expectedDv === 10) expectedDvChar = 'K';
  else expectedDvChar = expectedDv.toString();
  
  return dv === expectedDvChar;
};

watch(run, (newVal) => {
  if (newVal) {
    const formatted = formatRUT(newVal);
    if (formatted !== newVal) {
      run.value = formatted;
    }
  }
});

const errorMsg = ref('');
const successMsg = ref('');
const isLoading = ref(false);

const handleLogin = async () => {
  if (!run.value.trim() || !password.value.trim()) {
    errorMsg.value = 'Por favor ingresa tu RUN y contraseña.';
    return;
  }

  if (!validateRUT(run.value.trim())) {
    errorMsg.value = 'El RUN ingresado no es válido.';
    return;
  }
  
  isLoading.value = true;
  try {
    const res = await login(run.value.trim(), password.value.trim());
    isLoading.value = false;
    if (res.success) {
      router.push({ name: 'Dashboard' });
    } else {
      errorMsg.value = res.message || 'Error al iniciar sesión.';
    }
  } catch {
    isLoading.value = false;
    errorMsg.value = 'Error de conexión con el servidor.';
  }
};

const handleRegister = async () => {
  if (!username.value.trim() || !run.value.trim() || !password.value.trim()) {
    errorMsg.value = 'Por favor completa todos los campos.';
    return;
  }

  if (!validateRUT(run.value.trim())) {
    errorMsg.value = 'El RUN ingresado no es válido (ej. 19.876.543-2).';
    return;
  }
  
  isLoading.value = true;
  try {
    const res = await registerUser({
      name: username.value.trim(),
      run: run.value.trim(),
      career: career.value,
      password: password.value.trim()
    });
    
    isLoading.value = false;
    if (res.success) {
      successMsg.value = '¡Cuenta registrada con éxito! Ya puedes iniciar sesión.';
      mode.value = 'login';
      password.value = '';
    } else {
      errorMsg.value = res.message || 'Error al registrar.';
    }
  } catch {
    isLoading.value = false;
    errorMsg.value = 'Error de conexión con el servidor.';
  }
};

const handleAuth = async () => {
  errorMsg.value = '';
  successMsg.value = '';
  
  if (mode.value === 'login') {
    await handleLogin();
  } else {
    await handleRegister();
  }
};
</script>

<template>
  <div class="login-container">
    <!-- Elementos de fondo animados y brillantes -->
    <div class="glow-orb orb-1"></div>
    <div class="glow-orb orb-2"></div>
    <div class="glow-orb orb-3"></div>

    <div class="login-card glass-panel animate-fade-in">
      <div class="login-header">
        <div class="logo-badge">
          <GraduationCap class="logo-icon" />
        </div>
        <h1>GestUni</h1>
        <p>Intranet de Gestión Universitaria</p>
      </div>

      <!-- Pestañas selectoras de modo -->
      <div class="tabs-header">
        <button 
          type="button" 
          class="tab-btn" 
          :class="{ active: mode === 'login' }" 
          @click="mode = 'login'; errorMsg = ''; successMsg = ''"
        >
          Iniciar Sesión
        </button>
        <button 
          type="button" 
          class="tab-btn" 
          :class="{ active: mode === 'register' }" 
          @click="mode = 'register'; errorMsg = ''; successMsg = ''"
        >
          Registrarse
        </button>
      </div>

      <form @submit.prevent="handleAuth" class="login-form">
        <!-- Campo Nombre completo (solo registro) -->
        <div v-if="mode === 'register'" class="form-group animate-fade-in">
          <label for="username">Nombre Completo</label>
          <div class="input-wrapper">
            <User class="input-icon" />
            <input 
              type="text" 
              id="username" 
              v-model="username" 
              placeholder="Ej. Pedro Pascal" 
              maxlength="100"
              required
            />
          </div>
        </div>

        <!-- Campo RUN (inicio de sesión y registro) -->
        <div class="form-group">
          <label for="run">R.U.N. (Identificación)</label>
          <div class="input-wrapper">
            <User class="input-icon" />
            <input 
              type="text" 
              id="run" 
              v-model="run" 
              placeholder="Ej. 19.876.543-2" 
              maxlength="12"
              required
            />
          </div>
        </div>

        <!-- Campo Carrera (solo registro) -->
        <div v-if="mode === 'register'" class="form-group animate-fade-in">
          <label for="career">Carrera</label>
          <div class="input-wrapper">
            <GraduationCap class="input-icon" />
            <select id="career" v-model="career">
              <option value="Ingeniería Civil Informática">Ingeniería Civil Informática</option>
              <option value="Ingeniería Civil Industrial">Ingeniería Civil Industrial</option>
              <option value="Medicina">Medicina</option>
              <option value="Derecho">Derecho</option>
              <option value="Arquitectura">Arquitectura</option>
              <option value="Psicología">Psicología</option>
            </select>
          </div>
        </div>

        <!-- Campo Contraseña (inicio de sesión y registro) -->
        <div class="form-group">
          <label for="password">Contraseña</label>
          <div class="input-wrapper">
            <Lock class="input-icon" />
            <input 
              type="password" 
              id="password" 
              v-model="password" 
              placeholder="••••••••"
              maxlength="100"
              required
            />
          </div>
        </div>

        <div v-if="errorMsg" class="error-alert animate-fade-in">
          {{ errorMsg }}
        </div>

        <div v-if="successMsg" class="success-alert animate-fade-in">
          {{ successMsg }}
        </div>

        <button type="submit" class="btn btn-primary btn-login" :disabled="isLoading">
          <LogIn v-if="!isLoading && mode === 'login'" class="btn-icon" />
          <UserPlus v-else-if="!isLoading && mode === 'register'" class="btn-icon" />
          <span v-else class="spinner"></span>
          {{ isLoading ? (mode === 'login' ? 'Iniciando Sesión...' : 'Registrando...') : (mode === 'login' ? 'Ingresar a Intranet' : 'Registrar Cuenta') }}
        </button>
      </form>

      <div class="login-footer">
        <p>Sistema de Evaluación Chileno (1.0 - 7.0) • Sprint 1 100% Dinámico</p>
      </div>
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
  background-color: var(--bg-base);
  overflow: hidden;
}

/* Círculos brillantes de fondo */
.glow-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.15;
  z-index: 0;
  transition: all var(--transition-slow);
}

.orb-1 {
  width: 400px;
  height: 400px;
  background: var(--primary);
  top: -100px;
  left: -100px;
  animation: float-1 20s infinite ease-in-out;
}

.orb-2 {
  width: 500px;
  height: 500px;
  background: var(--accent);
  bottom: -150px;
  right: -100px;
  animation: float-2 25s infinite ease-in-out;
}

.orb-3 {
  width: 300px;
  height: 300px;
  background: var(--warning);
  top: 50%;
  left: 60%;
  transform: translate(-50%, -50%);
  animation: float-3 18s infinite ease-in-out;
}

@keyframes float-1 {
  0%, 100% { transform: translate(0, 0) scale(1); }
  50% { transform: translate(40px, 30px) scale(1.1); }
}

@keyframes float-2 {
  0%, 100% { transform: translate(0, 0) scale(1); }
  50% { transform: translate(-50px, -20px) scale(0.95); }
}

@keyframes float-3 {
  0%, 100% { transform: translate(0, 0) scale(1); }
  50% { transform: translate(-20px, 40px) scale(1.05); }
}

/* Estilos de la tarjeta de login */
.login-card {
  position: relative;
  z-index: 10;
  width: 100%;
  max-width: 460px;
  padding: 2.5rem 2.25rem;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
}

.login-header {
  text-align: center;
  margin-bottom: 1.5rem;
}

.logo-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
  border-radius: var(--radius-md);
  background-color: var(--primary-light);
  color: var(--primary);
  margin-bottom: 1rem;
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-sm);
}

.logo-icon {
  width: 32px;
  height: 32px;
}

.login-header h1 {
  font-size: 2.25rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  margin-bottom: 0.25rem;
  background: linear-gradient(135deg, var(--text-primary) 30%, var(--primary) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.login-header p {
  color: var(--text-secondary);
  font-size: 0.95rem;
}

/* Estilos de las pestañas */
.tabs-header {
  display: grid;
  grid-template-columns: 1fr 1fr;
  background-color: var(--bg-base);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  padding: 0.25rem;
  margin-bottom: 1.75rem;
}

.tab-btn {
  padding: 0.6rem;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  border-radius: calc(var(--radius-sm) - 2px);
  transition: all var(--transition-fast);
}

.tab-btn.active {
  background-color: var(--bg-surface);
  color: var(--primary);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-color);
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.form-group {
  display: flex;
  flex-direction: column;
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
  color: var(--text-muted);
}

input, select {
  padding-left: 2.75rem;
  height: 48px;
  width: 100%;
}

.btn-login {
  height: 48px;
  width: 100%;
  margin-top: 0.5rem;
  font-weight: 600;
  box-shadow: 0 4px 12px var(--primary-glow);
}

.btn-icon {
  width: 18px;
  height: 18px;
}

.error-alert {
  color: var(--danger);
  background-color: var(--danger-light);
  border: 1px solid rgba(239, 68, 68, 0.2);
  padding: 0.75rem 1rem;
  border-radius: var(--radius-sm);
  font-size: 0.85rem;
  text-align: center;
}

.success-alert {
  color: var(--success);
  background-color: var(--success-light);
  border: 1px solid rgba(16, 185, 129, 0.2);
  padding: 0.75rem 1rem;
  border-radius: var(--radius-sm);
  font-size: 0.85rem;
  text-align: center;
}

.login-footer {
  text-align: center;
  margin-top: 1.75rem;
  color: var(--text-muted);
  font-size: 0.75rem;
  line-height: 1.4;
}

/* Estilo del spinner */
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

@media (max-width: 480px) {
  .login-card {
    margin: 1rem;
    padding: 2rem 1.5rem;
  }
}
</style>
