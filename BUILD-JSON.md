# Formato de intercambio de builds · HSR Agenda 2030

Puedes pegar JSON o cargar un archivo .json desde Personajes → Importar build JSON
o desde Reliquias. Este formato importa un solo personaje; no es una copia de la Agenda.

## Ejemplo ficticio (no una build real)

```json
{
  "format": "hsr-build-v1",
  "character": "ever",
  "stats": {"hp": 8000, "atk": 1200, "def": 1400, "spd": 110, "cr": 70.5, "cd": 180.2},
  "relics": [
    {
      "slot": "Cabeza",
      "setId": "113",
      "level": 15,
      "main": {"stat": "hpFlat", "value": "auto"},
      "substats": {"spd": 10, "cr": 6.4, "cd": 12.9}
    }
  ]
}
```

- **character**: ID interno (p. ej. `ever`, `sw`, `sparkle`) o nombre del catálogo. La plantilla genera el ID de la ficha seleccionada. No debe contradecir el personaje de destino.
- **stats**: opcional, estadísticas de ficha **fuera de combate**. Solo actualiza los campos presentes. No pongas buffs activos ni valores estimados.
- **relics**: hasta seis objetos; una por posición. Permite 2+2, sets incompletos, piezas sueltas y ornamentos distintos. Las posiciones omitidas conservan el equipo anterior.
- **slot**: Cabeza, Manos, Cuerpo, Botas, Esfera, Cuerda.
- **setId**: ID o nombre exacto del conjunto de StarRailRes. Si no se distingue en la captura, `null` deja la pieza sin conjunto y avisa; no se inventan bonus.
- **level**: nivel de 0 a 15.
- **main**: `stat` (clave de atributo principal), `value` (valor numérico visible o `"auto"` para calcular una pieza de 5★ al nivel indicado).
- **substats**: objeto con hasta cuatro atributos y sus valores totales, no el número de rolls. No incluyas el stat principal repetido. Si no se leen los substats, es mejor pedir una captura adicional antes de crear esa pieza. Los porcentajes son puntos porcentuales (12.5, no 0.125).
- Opcionales: `cone: {"id":"21064","superimposition":5,"autoStats":true}`, `eidolon:1`. No se cambian si no están presentes. `autoStats` es opcional; solo actívalo cuando los bonos permanentes no se hayan anotado en bonificaciones adicionales.
- `mode`: opcional, `"manual"` o `"relics"`. Si no se indica, una captura con stats usa modo ficha; seis piezas sin stats usan modo calculado; una importación parcial conserva el modo salvo elección explícita.
- Si se incluye `statsContext`, debe ser `"sheet"` (fuera de combate).

## Claves de estadísticas

| Clave | Significado |
|---|---|
| hp, atk, def | PV, ATQ, DEF totales (solo ficha) |
| hpFlat, atkFlat, defFlat | PV, ATQ, DEF planos |
| hpPct, atkPct, defPct | PV, ATQ, DEF porcentuales |
| spd | Velocidad |
| cr, cd | Prob. CRIT y Daño CRIT (%) |
| ehr, res | Acierto de efecto, RES a efecto (%) |
| break | Efecto de Ruptura (%) |
| err | Recarga de energía (%) |
| heal | Curación realizada (%) |
| elation | Exultación (%) (solo ficha) |
| Physical, Fire, Ice, Thunder, Wind, Quantum, Imaginary | Bonificación de daño elemental (%) |

La web valida qué atributos pueden ser principales en cada posición y cuáles
pueden ser substats. La recarga, curación y daño elemental no son substats.
Las piezas previas del mismo slot quedan desequipadas, no eliminadas.
La previsualización no guarda nada. Confirmar actualiza únicamente esa build,
recalcula sus conjuntos y conserva las demás builds y objetivos.
