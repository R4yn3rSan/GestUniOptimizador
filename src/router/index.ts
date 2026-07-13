import { createRouter, createWebHistory } from 'vue-router';
import { store } from '../store/store';
import { adminStore } from '../store/adminStore';

// Lazy loading views
const Dashboard = () => import('../views/Dashboard.vue');
const Tareas = () => import('../views/Tareas.vue');
const Promedio = () => import('../views/Promedio.vue');
const Login = () => import('../views/Login.vue');
const MallaCurricular = () => import('../views/MallaCurricular.vue');
const Horario = () => import('../views/Horario.vue');
const Settings = () => import('../views/Settings.vue');
const AdminLogin = () => import('../views/AdminLogin.vue');
const AdminSearch = () => import('../views/AdminSearch.vue');
const Optimizer = () => import('../views/Optimizer.vue');

const routes = [
  {
    path: '/admin',
    redirect: '/admin/login'
  },
  {
    path: '/admin/login',
    name: 'AdminLogin',
    component: AdminLogin,
    meta: { requiresAuth: false, isAdminRoute: true }
  },
  {
    path: '/admin/search',
    name: 'AdminSearch',
    component: AdminSearch,
    meta: { requiresAdminAuth: true, isAdminRoute: true }
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { requiresAuth: false }
  },
  {
    path: '/',
    name: 'Dashboard',
    component: Dashboard,
    meta: { requiresAuth: true }
  },
  {
    path: '/tareas',
    name: 'Tareas',
    component: Tareas,
    meta: { requiresAuth: true }
  },
  {
    path: '/promedio',
    name: 'Promedio',
    component: Promedio,
    meta: { requiresAuth: true }
  },
  {
    path: '/malla',
    name: 'MallaCurricular',
    component: MallaCurricular,
    meta: { requiresAuth: true }
  },
  {
    path: '/horario',
    name: 'Horario',
    component: Horario,
    meta: { requiresAuth: true }
  },
  {
    path: '/settings',
    name: 'Settings',
    component: Settings,
    meta: { requiresAuth: true }
  },
  {
    path: '/optimizador',
    name: 'Optimizer',
    component: Optimizer,
    meta: { requiresAuth: true }
  },
  // Catch-all redirect
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// Navigation Guard
router.beforeEach((to, _from, next) => {
  const isLoggedIn = store.session.isLoggedIn;
  const isAdminLoggedIn = adminStore.session.isLoggedIn;
  
  if (to.meta.requiresAdminAuth && !isAdminLoggedIn) {
    next({ name: 'AdminLogin' });
  } else if (to.name === 'AdminLogin' && isAdminLoggedIn) {
    next({ name: 'AdminSearch' });
  } else if (to.meta.requiresAuth && !isLoggedIn) {
    next({ name: 'Login' });
  } else if (to.name === 'Login' && isLoggedIn) {
    next({ name: 'Dashboard' });
  } else {
    next();
  }
});

export default router;
