# GestUni - Frontend

Este es el cliente web interactivo para la plataforma de gestión universitaria **GestUni**, desarrollado con las últimas tecnologías del ecosistema moderno de frontend.

## 🛠 Tecnologías Utilizadas

- **[Vue 3](https://vuejs.org/)**: Interfaz de usuario reactiva utilizando la Composition API y `<script setup>`.
- **[TypeScript](https://www.typescriptlang.org/)**: Código estrictamente tipado para seguridad a gran escala.
- **[Vite](https://vitejs.dev/)**: Empaquetador y servidor de desarrollo ultrarrápido.
- **[Vue Router](https://router.vuejs.org/)**: Gestión de rutas Single Page Application (SPA).
- **[Lucide Vue](https://lucide.dev/)**: Librería de iconos limpios y escalables.
- **Vanilla CSS**: Estilos puros enfocados en variables globales (`var(--primary)`) y estética Glassmorphism.

## 📂 Arquitectura Limpia

Hemos implementado un modelo de desarrollo modular separando responsabilidades rigurosamente:

- **`/src/views/`**: Componentes coordinadores principales o "Páginas" enteras (Ej. `MallaCurricular.vue`, `Horario.vue`, `Tareas.vue`).
- **`/src/components/`**: Pequeños trozos modulares de interfaz gráfica altamente reutilizables. Generalmente componentes tontos que solo reciben `props` (Ej. `CourseCard.vue`, `TimeBlock.vue`).
- **`/src/composables/`**: Funciones reactivas que encapsulan toda la lógica de negocio lejos de la interfaz (Ej. `useTasks.ts`, `useCalendar.ts`).
- **`/src/services/`**: Clases/Funciones exclusivas para comunicación asíncrona (Fetch/Axios) contra la API REST (Ej. `scheduleService.ts`).
- **`/src/store/`**: Patrón store simple para el estado global de la sesión del alumno.

## 🚀 Inicio Rápido Local

1. Instala las dependencias del proyecto:
   ```bash
   npm install
   ```

2. Ejecuta el servidor de desarrollo (Hot Module Replacement activado):
   ```bash
   npm run dev
   ```

3. Compilar a producción (Genera archivos optimizados en la carpeta `/dist/`):
   ```bash
   npm run build
   ```

## 🌐 Entornos de Despliegue

- **Producción (Prod):** [http://192.168.50.22:5173/](http://192.168.50.22:5173/)
- **Desarrollo (Dev):** [http://192.168.50.22:5174/](http://192.168.50.22:5174/)
