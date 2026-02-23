# CPR-013 — Cierre formal (ES)

Fecha: 2026-02-19  
Lugar: Lima, Perú

## Identificación
- Artefacto: CPR-013
- Condición operativa: Recuperación confirmada con memoria disipativa
- Estado: FROZEN

FROZEN significa: no pueden producirse nuevas trazas.
Cualquier ejecución que genere nuevas trazas no corresponde a CPR-013.

## Condición pretendida
El sistema solo puede reentrar si la presión vuelve a crecer después de haberse confirmado una fase de recuperación real.
La recuperación debe ser sostenida y debe disipar la fatiga histórica acumulada.

## Evidencia observada
- La transición ACTIVE → WITHDRAWN ocurre sin ambigüedad.
- El estado RECOVERED aparece únicamente tras presión sostenida por debajo de recovery_threshold.
- El historial y los promedios se limpian al entrar en RECOVERED.
- La reentrada a ACTIVE ocurre únicamente desde RECOVERED.

La evidencia está disponible en los logs.

## Invariantes (validados)
1) No existe reentrada sin recuperación.
2) La recuperación depende del tiempo, no de un instante.
3) RECOVERED no ejecuta regulación.
4) La memoria de fatiga es descartada.
5) La retirada es completa.

## Lo que NO está probado
- No se afirma optimalidad de los umbrales.
- No se afirma generalización a otros entornos.
- No se demuestra convergencia.
- No existe detección de “salud real” del sistema.
- No se garantiza que la reentrada sea siempre deseable.

## Fallos / límites
- La recuperación depende de la ventana temporal elegida.
- La presión es un proxy, no una verdad de estado.
- No se ha probado robustez ante manipulación adversaria.

## Decisión de congelamiento
CPR-013 se congela porque demuestra una ley estructural:
la reentrada requiere recuperación confirmada, no persistencia de memoria.

Cualquier extensión pertenece a CPR-014 o posteriores.

Estado final: SELLADO.