import numpy as np
from typing import List, Dict

class AHPEngine:
    def __init__(self):
        # Matriz de comparación por pares AHP (4x4)
        # Orden de Criterios: C1 (SCT), C2 (Reprobación), C3 (Criticidad), C4 (Preferencia)
        # Nueva Jerarquía (Para dar más peso a la decisión del alumno sin romper el modelo):
        # C3 (Criticidad) > C2 (Reprobación) = C4 (Preferencia) > C1 (SCT)
        # Esto hace que la preferencia del alumno (C4) valga lo mismo que la tasa de reprobación (C2).
        
        self.matrix = np.array([
            [1,   1/3, 1/5, 1/3], # C1
            [3,   1,   1/2, 1  ], # C2
            [5,   2,   1,   2  ], # C3
            [3,   1,   1/2, 1  ]  # C4
        ])
        self.weights = self._calculate_weights()
        
    def _calculate_weights(self) -> np.ndarray:
        col_sums = self.matrix.sum(axis=0)
        matrix_normalized = self.matrix / col_sums
        weights = matrix_normalized.mean(axis=1)
        
        # Opcional: Calcular Consistencia
        weighted_sum = np.dot(self.matrix, weights)
        lambda_max = (weighted_sum / weights).mean()
        n = self.matrix.shape[0]
        ci = (lambda_max - n) / (n - 1)
        ri = 0.9 # Para n=4
        cr = ci / ri
        if cr > 0.1:
            print(f"Advertencia: Matriz AHP Inconsistente (CR = {cr:.4f})")
            
        return weights

    def calcular_prioridades(self, asignaturas_data: List[Dict]) -> List[float]:
        if not asignaturas_data:
            return []
            
        # Encontrar maximos para normalizar
        max_sct = max((a['sct'] for a in asignaturas_data), default=1) or 1
        max_rep = max((a['tasa_reprobacion'] for a in asignaturas_data), default=1) or 1
        max_crit = max((a['prerrequisitos_bloqueados'] for a in asignaturas_data), default=1) or 1
        max_pref = 5.0
        
        puntajes_absolutos = []
        for a in asignaturas_data:
            c1_norm = a['sct'] / max_sct
            c2_norm = a['tasa_reprobacion'] / max_rep
            c3_norm = a['prerrequisitos_bloqueados'] / max_crit
            c4_norm = a['preferencia'] / max_pref
            
            p_final = (self.weights[0] * c1_norm +
                       self.weights[1] * c2_norm +
                       self.weights[2] * c3_norm +
                       self.weights[3] * c4_norm)
            puntajes_absolutos.append(p_final)
            
        # Interpolar a escala 1 a 5 usando el rango absoluto [0, 1]
        # p_final siempre está entre 0 y 1 porque es una suma ponderada de valores normalizados entre 0 y 1.
        prioridades_finales = []
        for p in puntajes_absolutos:
            p_interpolado = 1 + (p * 4) # p=0 -> 1, p=1 -> 5
            prioridades_finales.append(p_interpolado)
                
        return prioridades_finales
