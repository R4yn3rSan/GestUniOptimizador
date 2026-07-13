<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { store, logout, toastState } from './store/store';
import { 
  LayoutDashboard, 
  Calendar, 
  Calculator, 
  LogOut,
  Sun, 
  Moon, 
  Menu, 
  X,
  GraduationCap,
  Clock,
  Settings,
  CheckCircle,
  AlertTriangle,
  Target
} from '@lucide/vue';

const router = useRouter();
const isSidebarCollapsed = ref(false);
const isMobileMenuOpen = ref(false);
const activeTheme = ref('light');

const toggleTheme = () => {
  const newTheme = activeTheme.value === 'light' ? 'dark' : 'light';
  activeTheme.value = newTheme;
  document.documentElement.dataset.theme = newTheme;
  localStorage.setItem('gestuni_theme', newTheme);
};

const handleLogout = () => {
  logout();
  router.push({ name: 'Login' });
  isMobileMenuOpen.value = false;
};

const toggleSidebar = () => {
  isSidebarCollapsed.value = !isSidebarCollapsed.value;
};

const toggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value;
};

onMounted(() => {
  const savedTheme = localStorage.getItem('gestuni_theme') || 'light';
  activeTheme.value = savedTheme;
  document.documentElement.dataset.theme = savedTheme;
  
  const savedPalette = localStorage.getItem('gestuni_palette') || 'indigo';
  document.documentElement.dataset.palette = savedPalette;
  
  if (savedPalette === 'custom') {
    const customPrimary = localStorage.getItem('gestuni_custom_primary') || '#4f46e5';
    const customAccent = localStorage.getItem('gestuni_custom_accent') || '#0ea5e9';
    document.documentElement.style.setProperty('--primary', customPrimary);
    document.documentElement.style.setProperty('--accent', customAccent);
  }
});
</script>

<template>
  <div class="app-container" :class="{ 'logged-out': !store.session.isLoggedIn }">
    <!-- Authenticated Layout -->
    <template v-if="store.session.isLoggedIn">
      <!-- Sidebar navigation -->
      <aside 
        class="sidebar glass-panel" 
        :class="{ 
          'collapsed': isSidebarCollapsed, 
          'mobile-open': isMobileMenuOpen 
        }"
      >
        <div class="sidebar-header">
          <div class="logo-area">
            <GraduationCap class="logo-icon" />
            <span class="logo-text" v-if="!isSidebarCollapsed">GestUni</span>
          </div>
          <button class="mobile-close-btn" @click="toggleMobileMenu">
            <X />
          </button>
        </div>

        <nav class="sidebar-nav">
          <router-link :to="{ name: 'Dashboard' }" class="nav-item" active-class="active" @click="isMobileMenuOpen = false">
            <LayoutDashboard class="nav-icon" />
            <span class="nav-label" v-if="!isSidebarCollapsed">Resumen</span>
          </router-link>
          
          <router-link :to="{ name: 'MallaCurricular' }" class="nav-item" active-class="active" @click="isMobileMenuOpen = false">
            <GraduationCap class="nav-icon" />
            <span class="nav-label" v-if="!isSidebarCollapsed">Malla Curricular</span>
          </router-link>
          
          <router-link :to="{ name: 'Horario' }" class="nav-item" active-class="active" @click="isMobileMenuOpen = false">
            <Clock class="nav-icon" />
            <span class="nav-label" v-if="!isSidebarCollapsed">Horario de Clases</span>
          </router-link>
          
          <router-link :to="{ name: 'Promedio' }" class="nav-item" active-class="active" @click="isMobileMenuOpen = false">
            <Calculator class="nav-icon" />
            <span class="nav-label" v-if="!isSidebarCollapsed">Mis Notas y Ramos</span>
          </router-link>
          
          <router-link :to="{ name: 'Tareas' }" class="nav-item" active-class="active" @click="isMobileMenuOpen = false">
            <Calendar class="nav-icon" />
            <span class="nav-label" v-if="!isSidebarCollapsed">Calendario de Eventos</span>
          </router-link>

          <router-link :to="{ name: 'Optimizer' }" class="nav-item" active-class="active" @click="isMobileMenuOpen = false">
            <Target class="nav-icon" />
            <span class="nav-label" v-if="!isSidebarCollapsed">Optimizador</span>
          </router-link>

          <router-link :to="{ name: 'Settings' }" class="nav-item" active-class="active" @click="isMobileMenuOpen = false">
            <Settings class="nav-icon" />
            <span class="nav-label" v-if="!isSidebarCollapsed">Configuración</span>
          </router-link>
        </nav>

        <div class="sidebar-footer">
          <div class="user-profile-summary" v-if="!isSidebarCollapsed">
            <div class="avatar-placeholder">{{ store.session.studentName[0] }}</div>
            <div class="user-info">
              <p class="user-name">{{ store.session.studentName }}</p>
              <p class="user-role">Estudiante</p>
            </div>
          </div>
          <button class="nav-item logout-btn" @click="handleLogout">
            <LogOut class="nav-icon" />
            <span class="nav-label" v-if="!isSidebarCollapsed">Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      <!-- Main Layout -->
      <div class="main-wrapper" :class="{ 'sidebar-collapsed': isSidebarCollapsed }">
        <!-- Header -->
        <header class="app-header glass-panel">
          <div class="header-left">
            <button class="menu-toggle-btn" @click="toggleSidebar">
              <Menu />
            </button>
            <button class="mobile-menu-btn" @click="toggleMobileMenu">
              <Menu />
            </button>
            <div class="header-title">
              <h2>{{ store.session.career }}</h2>
              <p class="greeting">Hola de nuevo, {{ store.session.studentName }}</p>
            </div>
          </div>

          <div class="header-right">
            <!-- Theme Toggler -->
            <button class="icon-action-btn" @click="toggleTheme" title="Cambiar tema">
              <Sun v-if="activeTheme === 'dark'" />
              <Moon v-else />
            </button>

            <!-- Profile Info -->
            <div class="profile-pill">
              <div class="avatar-placeholder">{{ store.session.studentName[0] }}</div>
              <span class="profile-name">{{ store.session.studentName.split(' ')[0] }}</span>
            </div>
          </div>
        </header>

        <!-- Main Page Container -->
        <main class="page-container">
          <router-view v-slot="{ Component }">
            <transition name="page" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </main>
      </div>
    </template>

    <!-- Guest/Log in Layout -->
    <template v-else>
      <router-view />
    </template>

    <!-- Global Toast Notification -->
    <transition name="toast-fade">
      <div 
        v-if="toastState.visible" 
        class="global-toast glass-panel"
        :class="toastState.type === 'success' ? 'toast-success' : 'toast-error'"
      >
        <CheckCircle v-if="toastState.type === 'success'" class="toast-icon" />
        <AlertTriangle v-else class="toast-icon" />
        <span>{{ toastState.message }}</span>
        <button class="toast-close" @click="toastState.visible = false"><X class="close-icon" /></button>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.app-container {
  display: flex;
  width: 100vw;
  min-height: 100vh;
  background-color: var(--bg-base);
}

.app-container.logged-out {
  display: block;
}

/* Sidebar Styles */
.sidebar {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: var(--sidebar-width);
  z-index: 100;
  display: flex;
  flex-direction: column;
  border-radius: 0;
  border-left: none;
  border-top: none;
  border-bottom: none;
  transition: width var(--transition-normal), transform var(--transition-normal);
}

.sidebar.collapsed {
  width: var(--sidebar-collapsed-width);
}

.sidebar-header {
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 1.5rem;
  border-bottom: 1px solid var(--border-color);
}

.logo-area {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: var(--primary);
}

.logo-icon {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
}

.logo-text {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 1.35rem;
  letter-spacing: -0.02em;
  background: linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.mobile-close-btn {
  display: none;
  background: none;
  border: none;
  color: var(--text-primary);
  cursor: pointer;
}

.sidebar-nav {
  flex-grow: 1;
  padding: 1.5rem 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.85rem 1rem;
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  text-decoration: none;
  font-weight: 500;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.nav-item:hover {
  background-color: var(--primary-light);
  color: var(--primary);
}

.nav-item.active {
  background-color: var(--primary);
  color: #ffffff;
  box-shadow: 0 4px 12px var(--primary-glow);
}

.nav-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.sidebar-footer {
  padding: 1rem 0.75rem;
  border-top: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.user-profile-summary {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem;
}

.avatar-placeholder {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 1rem;
  font-family: var(--font-display);
}

.user-info {
  overflow: hidden;
}

.user-name {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}

.user-role {
  font-size: 0.75rem;
  color: var(--text-secondary);
}

.logout-btn {
  color: var(--danger);
  border: none;
  background: none;
  width: 100%;
}

.logout-btn:hover {
  background-color: var(--danger-light);
  color: var(--danger);
}

/* Main Layout Wrapper */
.main-wrapper {
  margin-left: var(--sidebar-width);
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  width: calc(100% - var(--sidebar-width));
  transition: margin-left var(--transition-normal), width var(--transition-normal);
}

.main-wrapper.sidebar-collapsed {
  margin-left: var(--sidebar-collapsed-width);
  width: calc(100% - var(--sidebar-collapsed-width));
}

/* Header Styles */
.app-header {
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 2rem;
  border-radius: 0;
  border-top: none;
  border-left: none;
  border-right: none;
  position: sticky;
  top: 0;
  z-index: 90;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 1.25rem;
}

.menu-toggle-btn {
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  display: flex;
  padding: 0.5rem;
  border-radius: var(--radius-sm);
  transition: background var(--transition-fast);
}

.menu-toggle-btn:hover {
  background: var(--border-color);
}

.mobile-menu-btn {
  display: none;
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
}

.header-title h2 {
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--text-primary);
}

.greeting {
  font-size: 0.85rem;
  color: var(--text-secondary);
}

.header-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.icon-action-btn {
  background: none;
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
  cursor: pointer;
  display: flex;
  padding: 0.6rem;
  border-radius: var(--radius-sm);
  position: relative;
  transition: all var(--transition-fast);
}

.icon-action-btn:hover {
  background: var(--border-color);
  color: var(--text-primary);
}

.notification-indicator {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: var(--danger);
  border: 1px solid var(--bg-surface);
}

.profile-pill {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.35rem 0.75rem 0.35rem 0.35rem;
  border-radius: 9999px;
  background-color: var(--border-color);
  border: 1px solid var(--border-color);
}

.profile-pill .avatar-placeholder {
  width: 28px;
  height: 28px;
  font-size: 0.8rem;
}

.profile-name {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-primary);
}

/* Notification Dropdown */
.notification-container {
  position: relative;
}

.notification-dropdown {
  position: absolute;
  top: calc(100% + 12px);
  right: 0;
  width: 320px;
  padding: 1rem;
  border-radius: var(--radius-md);
  z-index: 110;
  box-shadow: var(--shadow-lg);
}

.dropdown-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
  border-bottom: 1px solid var(--border-color);
  padding-bottom: 0.5rem;
}

.dropdown-header h4 {
  font-size: 0.95rem;
  font-weight: 700;
}

.btn-clear-notif {
  background: none;
  border: none;
  color: var(--primary);
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
}

.notification-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  max-height: 200px;
  overflow-y: auto;
}

.notification-item {
  font-size: 0.8rem;
  padding: 0.5rem;
  border-radius: var(--radius-sm);
  background-color: var(--bg-base);
  color: var(--text-secondary);
  border-left: 3px solid var(--primary);
}

.no-notifications {
  font-size: 0.8rem;
  color: var(--text-muted);
  text-align: center;
  padding: 1rem 0;
}

/* Page Container */
.page-container {
  padding: 2rem;
  flex-grow: 1;
  overflow-y: auto;
}

/* Responsive adjustments */
@media (max-width: 1024px) {
  .sidebar {
    transform: translateX(-100%);
  }

  .sidebar.mobile-open {
    transform: translateX(0);
    width: 260px;
  }

  .sidebar.mobile-open .logo-text,
  .sidebar.mobile-open .nav-label,
  .sidebar.mobile-open .user-profile-summary {
    display: flex;
  }

  .sidebar.mobile-open .logout-btn .nav-label {
    display: inline;
  }

  .main-wrapper,
  .main-wrapper.sidebar-collapsed {
    margin-left: 0;
    width: 100%;
  }

  .menu-toggle-btn {
    display: none;
  }

  .mobile-menu-btn {
    display: flex;
    background: none;
    border: none;
    color: var(--text-secondary);
    padding: 0.5rem;
    border-radius: var(--radius-sm);
  }

  .mobile-close-btn {
    display: flex;
  }

  .page-container {
    padding: 1.25rem;
  }
}

.profile-pill-link {
  text-decoration: none;
  cursor: pointer;
}

/* Toast Styles */
.global-toast {
  position: fixed;
  bottom: 2rem;
  right: 2rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 1.25rem;
  border-radius: var(--radius-md);
  z-index: 1000;
  box-shadow: var(--shadow-lg);
  font-weight: 500;
  max-width: 400px;
}

.toast-success {
  border-left: 4px solid var(--success);
}

.toast-success .toast-icon {
  color: var(--success);
}

.toast-error {
  border-left: 4px solid var(--danger);
}

.toast-error .toast-icon {
  color: var(--danger);
}

.toast-close {
  background: none;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  margin-left: auto;
  padding: 0;
  display: flex;
}

.toast-close:hover {
  color: var(--text-primary);
}

.close-icon {
  width: 16px;
  height: 16px;
}

/* Toast Animation */
.toast-fade-enter-active,
.toast-fade-leave-active {
  transition: all 0.3s ease;
}

.toast-fade-enter-from,
.toast-fade-leave-to {
  opacity: 0;
  transform: translateY(20px);
}
</style>
