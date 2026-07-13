import pulp
import uuid
from .models import OptimizacionRequest, OptimizacionResponse, TareaOptimizada

class LinearOptimizer:
    def __init__(self):
        pass

    def resolver(self, request: OptimizacionRequest, prioridades: list[float]) -> OptimizacionResponse:
        prob = pulp.LpProblem("Maximizacion_Rendimiento_GestUni", pulp.LpMaximize)
        
        # Variables de decisión
        x_vars = {}
        coeficientes = {}
        
        for i, asignatura in enumerate(request.asignaturas):
            p_final = prioridades[i]
            for j, evaluacion in enumerate(asignatura.evaluaciones):
                base_val = evaluacion.min_horas
                extra = evaluacion.max_horas - evaluacion.min_horas
                if extra < 0: extra = 0
                
                # Variable base (fija al minimo)
                var_key_base = f"{i}_{j}_min"
                x_vars[var_key_base] = pulp.LpVariable(f"v_{i}_{j}_min", lowBound=base_val, upBound=base_val)
                
                base_coef = p_final * evaluacion.peso
                coeficientes[var_key_base] = base_coef
                
                # Granular chunks of 0.5 hours with geometric decay
                chunk_size = 0.5
                num_chunks = int(extra / chunk_size)
                decay_factor = 0.85
                
                for k in range(num_chunks):
                    var_key_chunk = f"{i}_{j}_c{k}"
                    x_vars[var_key_chunk] = pulp.LpVariable(f"v_{i}_{j}_c{k}", lowBound=0, upBound=chunk_size)
                    coeficientes[var_key_chunk] = base_coef * (decay_factor ** k)
                
                # Handle remaining fraction if extra is not perfectly divisible by 0.5
                remainder = extra - (num_chunks * chunk_size)
                if remainder > 0.01:
                    var_key_rem = f"{i}_{j}_rem"
                    x_vars[var_key_rem] = pulp.LpVariable(f"v_{i}_{j}_rem", lowBound=0, upBound=remainder)
                    coeficientes[var_key_rem] = base_coef * (decay_factor ** num_chunks)
                
        # Función Objetivo
        prob += pulp.lpSum([coeficientes[k] * x_vars[k] for k in x_vars])
        
        # Restricción de tiempo total
        prob += pulp.lpSum([x_vars[k] for k in x_vars]) <= request.tiempo_total_disponible, "Max_Horas_Semanales"
        
        # Resolver
        prob.solve(pulp.PULP_CBC_CMD(msg=0))
        
        # Construir Respuesta
        distribucion = []
        total_asignadas = 0.0
        
        for i, asignatura in enumerate(request.asignaturas):
            p_final = prioridades[i]
            for j, evaluacion in enumerate(asignatura.evaluaciones):
                horas_calc = pulp.value(x_vars[f"{i}_{j}_min"]) or 0.0
                
                extra = evaluacion.max_horas - evaluacion.min_horas
                if extra < 0: extra = 0
                chunk_size = 0.5
                num_chunks = int(extra / chunk_size)
                
                for k in range(num_chunks):
                    horas_calc += pulp.value(x_vars[f"{i}_{j}_c{k}"]) or 0.0
                    
                remainder = extra - (num_chunks * chunk_size)
                if remainder > 0.01:
                    horas_calc += pulp.value(x_vars[f"{i}_{j}_rem"]) or 0.0
                
                total_asignadas += horas_calc
                
                base_coef = p_final * evaluacion.peso
                
                distribucion.append(TareaOptimizada(
                    asignatura=asignatura.nombre,
                    evaluacion=evaluacion.nombre,
                    horas_asignadas=round(horas_calc, 2),
                    coeficiente_importancia=round(base_coef, 4)
                ))
                
        return OptimizacionResponse(
            total_horas_asignadas=round(total_asignadas, 2),
            distribucion=distribucion
        )
