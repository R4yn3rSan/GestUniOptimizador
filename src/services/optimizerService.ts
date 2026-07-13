export interface EvaluacionInput {
  nombre: string;
  peso: number;
  min_horas: number;
  max_horas: number;
}

export interface AsignaturaInput {
  nombre: string;
  sct: number;
  tasa_reprobacion: number;
  prerrequisitos_bloqueados: number;
  preferencia: number;
  evaluaciones: EvaluacionInput[];
}

export interface OptimizacionRequest {
  tiempo_total_disponible: number;
  asignaturas: AsignaturaInput[];
}

export interface TareaOptimizada {
  asignatura: string;
  evaluacion: string;
  horas_asignadas: number;
  coeficiente_importancia: number;
}

export interface OptimizacionResponse {
  total_horas_asignadas: number;
  distribucion: TareaOptimizada[];
}

const API_URL = 'http://127.0.0.1:8000/api/v1/optimize';

export const optimizerService = {
  async optimizeTime(data: OptimizacionRequest): Promise<OptimizacionResponse> {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(`Error en el servidor de optimización: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error al conectar con Optimizador:', error);
      throw error;
    }
  }
};
