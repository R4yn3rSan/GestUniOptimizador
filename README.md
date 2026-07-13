# GestUni Optimizer Backend (AHP + Programación Lineal)

Este microservicio en Python expone un endpoint para evaluar el modelo de Investigación de Operaciones planteado para GestUni, eliminando el sesgo del usuario mediante AHP y optimizando el tiempo con Programación Lineal.

## Requisitos Previos
Debes tener instalado **Python 3.9+** en tu máquina. Actualmente, los comandos en tu consola indicaron que no tienes Python configurado en tu entorno Windows, por lo que debes instalarlo desde el Microsoft Store o desde python.org.

## Instalación y Ejecución

1. **Abrir una terminal en este directorio** (`e:\Gestuni 2.0\GestUni-Optimizer-Backend`).
2. **Crear y activar un entorno virtual**:
   ```bash
   python -m venv venv
   .\venv\Scripts\activate
   ```
3. **Instalar las dependencias**:
   ```bash
   pip install -r requirements.txt
   ```
4. **Levantar el servidor local**:
   ```bash
   uvicorn app.main:app --reload
   ```

## Cómo Probarlo (Simulación Interactiva)

Una vez que el servidor esté corriendo, abre tu navegador web en:
**http://localhost:8000/docs**

Verás la interfaz gráfica generada automáticamente por FastAPI. Busca el endpoint `POST /api/v1/optimize`, dale a **"Try it out"** y envía este cuerpo JSON de prueba que replica el escenario de tu documento (Desarrollo de Software vs Redes):

```json
{
  "tiempo_total_disponible": 18,
  "asignaturas": [
    {
      "nombre": "Desarrollo de Software",
      "sct": 6,
      "tasa_reprobacion": 0.28,
      "prerrequisitos_bloqueados": 2,
      "preferencia": 3,
      "evaluaciones": [
        {
          "nombre": "Proyecto de Codigo",
          "peso": 0.6,
          "min_horas": 1.5,
          "max_horas": 10
        },
        {
          "nombre": "Control Teorico",
          "peso": 0.4,
          "min_horas": 1.0,
          "max_horas": 4
        }
      ]
    },
    {
      "nombre": "Redes",
      "sct": 4,
      "tasa_reprobacion": 0.09,
      "prerrequisitos_bloqueados": 0,
      "preferencia": 5,
      "evaluaciones": [
        {
          "nombre": "Proyecto de Redes",
          "peso": 0.5,
          "min_horas": 1.0,
          "max_horas": 5
        },
        {
          "nombre": "Control de Redes",
          "peso": 0.5,
          "min_horas": 1.0,
          "max_horas": 4
        }
      ]
    }
  ]
}
```

Verás que, aunque "Redes" tiene Preferencia = 5, el motor AHP detectará que "Desarrollo de Software" tiene más criticidad y reprobación histórica, disparando su ponderación. El solver de Programación Lineal (Simplex) destinará el máximo de horas permitidas a "Desarrollo de Software" para salvar al alumno de su sesgo.

## Próximos Pasos (Supabase)
Cuando estés listo, podemos conectar este motor para extraer los datos (`sct`, `tasa_reprobacion`, `prerrequisitos`) directamente de tu base de datos en **Supabase** usando su librería `supabase-py`.
