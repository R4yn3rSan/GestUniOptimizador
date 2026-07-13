from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .models import OptimizacionRequest, OptimizacionResponse
from .ahp_engine import AHPEngine
from .linear_solver import LinearOptimizer

app = FastAPI(
    title="GestUni Optimizer Backend",
    description="Motor AHP y de Programación Lineal para la asignación de horas de estudio."
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Permite peticiones desde el frontend en localhost:5173
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ahp_engine = AHPEngine()
optimizer = LinearOptimizer()

@app.post("/api/v1/optimize", response_model=OptimizacionResponse)
def optimize_time(request: OptimizacionRequest):
    # Convertir asignaturas a diccionarios para el motor AHP
    asignaturas_dict = []
    for asig in request.asignaturas:
        asignaturas_dict.append({
            'sct': asig.sct,
            'tasa_reprobacion': asig.tasa_reprobacion,
            'prerrequisitos_bloqueados': asig.prerrequisitos_bloqueados,
            'preferencia': asig.preferencia
        })
        
    # Calcular prioridades basadas en AHP
    prioridades_interpoladas = ahp_engine.calcular_prioridades(asignaturas_dict)
    
    # Resolver modelo lineal
    resultado = optimizer.resolver(request, prioridades_interpoladas)
    
    return resultado

@app.get("/")
def read_root():
    return {"message": "GestUni Optimizer Backend. Visita /docs para probar la API."}
