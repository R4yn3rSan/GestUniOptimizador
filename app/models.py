from pydantic import BaseModel, Field
from typing import List

class Evaluacion(BaseModel):
    nombre: str
    peso: float = Field(..., description="Peso de la evaluación sobre la nota final del ramo, entre 0 y 1.")
    min_horas: float = Field(0.0, description="Mínimo de horas a dedicar")
    max_horas: float = Field(..., description="Máximo de horas a dedicar para evitar saturación")

class Asignatura(BaseModel):
    nombre: str
    sct: int = Field(..., description="Créditos SCT (C1)")
    tasa_reprobacion: float = Field(..., description="Tasa histórica de fracaso, entre 0 y 1 (C2)")
    prerrequisitos_bloqueados: int = Field(..., description="Cantidad de ramos que bloquea (C3)")
    preferencia: int = Field(..., ge=1, le=5, description="Urgencia percibida por el estudiante 1-5 (C4)")
    evaluaciones: List[Evaluacion]

class OptimizacionRequest(BaseModel):
    tiempo_total_disponible: float = Field(..., description="Horas totales semanales disponibles")
    asignaturas: List[Asignatura]
    
class TareaOptimizada(BaseModel):
    asignatura: str
    evaluacion: str
    horas_asignadas: float
    coeficiente_importancia: float

class OptimizacionResponse(BaseModel):
    total_horas_asignadas: float
    distribucion: List[TareaOptimizada]
