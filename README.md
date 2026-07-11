# GestUni - Frontend

## 📝 Descripción del Proyecto

Este repositorio contiene el cliente web interactivo (Frontend) de **GestUni**, una plataforma moderna e integral diseñada para la gestión académica y administrativa universitaria. Su interfaz está construida enfocándose fuertemente en una experiencia de usuario fluida, incorporando estéticas modernas como *Glassmorphism* y micro-animaciones para brindar una sensación de uso premium e intuitiva.

Este proyecto abarca exclusivamente las pantallas, la lógica de presentación y la interacción directa del estudiante y personal administrativo en la web.

## 🏗️ Arquitectura y Tecnologías

El sistema completo de GestUni sigue un modelo cliente-servidor distribuido utilizando:
- **Frontend Web (Este proyecto):** Vue 3
- **Backend API:** Node.js
- **Base de Datos:** MySQL

### Stack Tecnológico del Frontend
- **[Vue 3](https://vuejs.org/)**: Framework progresivo usado con *Composition API* y `<script setup>` para mayor reactividad y legibilidad.
- **[TypeScript](https://www.typescriptlang.org/)**: Superconjunto de JavaScript que añade tipado estático, reduciendo errores y mejorando el mantenimiento.
- **[Vite](https://vitejs.dev/)**: Entorno de desarrollo y empaquetador moderno que garantiza tiempos de carga y compilación casi instantáneos.
- **[Vue Router](https://router.vuejs.org/)**: Gestión eficiente del enrutamiento para nuestra *Single Page Application* (SPA).
- **[Lucide Vue](https://lucide.dev/)**: Conjunto de iconos limpios, consistentes y vectoriales.
- **Vanilla CSS**: Estilado nativo mediante el uso de variables globales (`var(--primary)`). No se usan frameworks de CSS pesados; todo es diseñado a medida para garantizar nuestra estética de cristales (*Glassmorphism*).

### Estructura de Directorios Principal
El código se organiza modularmente para mantener una separación de responsabilidades clara:

- 📁 **`/src/views/`**: Alberga los componentes mayores o "Páginas" principales del sistema (Ej. `MallaCurricular.vue`, `AdminLogin.vue`).
- 📁 **`/src/components/`**: Bloques modulares de interfaz gráfica (UI) altamente reutilizables y generalmente sin lógica de negocio fuerte (Ej. tarjetas, botones, inputs).
- 📁 **`/src/composables/`**: Funciones reactivas que extraen y encapsulan la lógica de negocio y los estados de los componentes.
- 📁 **`/src/services/`**: Clases y funciones encargadas de toda la comunicación HTTP asíncrona hacia la API REST.
- 📁 **`/src/store/`**: Manejo del estado global de la aplicación (como los datos de la sesión activa del usuario).

## 🖥️ Acceso al Servidor (Ubuntu)

El proyecto completo (ambientes Dev y Prod) se encuentra alojado en un servidor con **Ubuntu**. Puedes acceder a él utilizando las siguientes credenciales:

- **Comando SSH:** `ssh icin@192.168.50.22`
- **Contraseña:** `Icin2026`

## ⚙️ Requisitos Previos

Antes de ejecutar el frontend localmente en tu computadora, asegúrate de instalar:
- **[Node.js](https://nodejs.org/es/)** (Se recomienda la última versión LTS, v18+).
- **npm** (Incluido por defecto al instalar Node.js).
- **Git** (Para control de versiones).

## 📦 Pasos de Instalación

1. Clona el repositorio a tu máquina local:
   ```bash
   git clone <http://192.168.50.28:3000/RSanchez/GestUni-FrontEnd.git>
   ```
2. Accede al directorio del frontend:
   ```bash
   cd gestuni-frontend
   ```
3. Instala todas las dependencias definidas en el `package.json`:
   ```bash
   npm install
   ```

## 🛠️ Configuración de Variables de Entorno

El proyecto requiere variables de entorno para funcionar correctamente dependiendo del servidor al que apunte (Local, Dev o Prod).

1. Crea un archivo llamado `.env` en la raíz del proyecto (al mismo nivel que `package.json`).
2. Agrega las siguientes variables con las rutas que correspondan a la API de tu backend:

   ```env
   # URL base para realizar las peticiones a la API de Node.js
   VITE_API_URL=http://192.168.50.22:3000/api
   ```
   *(Modifica la IP y el puerto de acuerdo al entorno de tu API).*

## 🚀 Guía de Ejecución y Entornos

### 1. Entorno de Desarrollo (Dev) en el Servidor Ubuntu

Para levantar la versión de desarrollo en el servidor y que todo el equipo pueda acceder a ella (puerto 5174), sigue estos pasos exactos desde tu terminal:

1. **Conéctate al servidor vía SSH:**
   ```bash
   ssh icin@192.168.50.22
   ```
   *(Ingresa la contraseña `Icin2026` cuando te lo pida).*

2. **Navega a la carpeta de Desarrollo del Frontend:**
   ```bash
   cd gestuni/dev/Frontend
   ```

3. **Enciende el servidor de desarrollo:**
   Es obligatorio usar la bandera `--host` para que Vite exponga el puerto hacia la red (y no se quede bloqueado internamente en `localhost`).
   ```bash
   npm run dev -- --host
   ```
   
   > 💡 **Nota para mantenerlo encendido (Background):** Si ejecutas el comando normal y luego cierras tu terminal SSH, el entorno Dev se apagará. Para dejarlo corriendo de forma continua en segundo plano, usa este comando en su lugar:
   > `nohup npm run dev -- --host &`

4. Vite se iniciará y la aplicación estará disponible en la red.

**URLs Oficiales de Entorno (Estudiantes):**
- 🌐 **Desarrollo (Dev):** [http://192.168.50.22:5174/](http://192.168.50.22:5174/)
- 🌐 **Producción (Prod):** [http://192.168.50.22:5173/](http://192.168.50.22:5173/)

**URLs del Panel de Administración:**
- 🛡️ **Desarrollo (Dev):** [http://192.168.50.22:5174/admin](http://192.168.50.22:5174/admin)
- 🛡️ **Producción (Prod):** [http://192.168.50.22:5173/admin](http://192.168.50.22:5173/admin)

### 2. Despliegue en Producción (Prod)

El entorno de producción no ejecuta Vite en modo desarrollo, sino que despacha los archivos estáticos precompilados y optimizados.

**Paso a paso manual para desplegar en Producción:**
*(Nota: Aunque hay un Pipeline de Jenkins que automatiza esto, puedes hacerlo manualmente así):*

1. **Conéctate al servidor vía SSH:**
   ```bash
   ssh icin@192.168.50.22
   ```

2. **Navega a la carpeta de Producción del Frontend:**
   ```bash
   cd gestuni/prod/Frontend
   ```

3. **Compila el proyecto:**
   Si acabas de bajar cambios (git pull), asegúrate de tener las dependencias al día antes de compilar.
   ```bash
   npm install
   npm run build
   ```
   Esto generará una carpeta llamada `/dist/` que contiene la versión final, minificada y lista del frontend.

4. **Copiar o servir con tu servidor web:**
   El contenido generado en `/dist/` debe ser movido a la carpeta que expone tu servidor web (por ejemplo, `/var/www/html/gestuni/`) para que se despache en el puerto `5173`.

   > 💡 **Nota sobre el servidor de Producción:** A diferencia del entorno de desarrollo, en producción **no necesitas instalar Node.js ni ejecutar comandos de NPM** para mantener el Frontend corriendo. Al compilarse a archivos estáticos (HTML/CSS/JS), todo lo que necesitas instalar en tu servidor Ubuntu es un servidor web ligero como **Nginx** o **Apache**. 
   > 
   > **Importante para Vue Router:** Asegúrate de configurar Nginx para redirigir todas las peticiones a `index.html` en caso de que no encuentre el archivo (Fallback para SPAs), de lo contrario, si alguien entra directo a una subruta como `/admin` obtendrá un error 404.

## 🔑 Credenciales de Prueba

Utiliza las siguientes credenciales para loguearte, explorar las pantallas y comprobar los flujos sin modificar datos sensibles:

- **Rol Administrador:**
  - **Usuario:** `ADMIN-123`
  - **Contraseña:** `admin2026`
- **Rol Estudiante:**
  - **Usuario:** `9999999-9`
  - **Contraseña:** `123`

*(Nota: Asegúrate de que el backend esté en ejecución para que las pruebas de inicio de sesión funcionen correctamente).*

---
**Desarrollado para la excelencia académica e interactiva — Sistema GestUni.**
