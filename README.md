# ✦ HSR — Agenda 2030

Planificador personal, interactivo y responsive de **Honkai: Star Rail**, creado para organizar los tres megaequipos de Kazus, con foco en inversión vertical, rotaciones y sinergias de **Exultación**.

> Más velocidad = más Exultación = más daño.

## Enlaces

- Web (cuando esté habilitado GitHub Pages): https://gtalex1.github.io/StarRail/
- Código: https://github.com/GTAlex1/StarRail

Aplicación estática en HTML, CSS y JavaScript, sin dependencias.

## Funcionalidades

- **Vista general:** estado de tres megaequipos, personajes y prioridades.
- **Megaequipos:** las cuatro posiciones de cada composición, actual y premium.
- **Personajes:** atributos, Eidolones actuales y objetivo, conos, sets, ornamentos y anotaciones.
- **Simulador de Exultación:** ficha contra combate, buffs, límites de rastros, Exultación compartida de Yao Guang y velocidad del Momento Aha.
- **Buffs:** efectos activables y editables con requisitos de personaje, Eidolón y set; diferenciación entre fuente verificada e hipótesis.
- **Reliquias:** inventario de piezas con mainstat, substats, nivel y asignación.
- **Objetivos:** tareas de farmeo y de evolución de builds.
- **Tiradas:** jades, pases, pity, selectores y prioridades de inversión.
- **Persistencia:** localStorage del navegador, importación y exportación JSON.
- **Diseño:** estética nocturna y adaptación a móviles.

El estado inicial se ha reconstruido con los datos aportados en las conversaciones; no se ha importado automáticamente el almacenamiento de ninguna web previa. La web no se conecta a HoYoLAB.

## Modelo de velocidad

La estadística de ficha incluye las reliquias y el cono equipados.

    VEL en combate = VEL en ficha + VEL base × (suma % VEL externa) + VEL plana externa

El simulador ordena a las cuatro unidades de Exultación por velocidad efectiva:

    Momento Aha = 94 + (12 si su cono S1 está activado)
                 + 0.20 × VEL más alta
                 + 0.10 × segunda
                 + 0.05 × tercera
                 + 0.025 × cuarta

Las pasivas de Silver Wolf Niv. 999 (160 → 260 VEL), Yao Guang (120 → 320 VEL), Nihilux (125 / 150 VEL) y Perla (DEF) son modeladas de forma individual. Las fórmulas relacionadas con equilibrio del juego pueden cambiar: verificar antes de inversiones.

Los efectos temporales requieren activación manual. No se simulan turnos discretos, energía, daño final ni uptime automático. El adelanto de acción tampoco se confunde con VEL.

## Origen de las imágenes y datos

Se usan retratos en tiempo de ejecución enlazados a **[Mar-7th/StarRailRes](https://github.com/Mar-7th/StarRailRes)**, que mantiene índices de personajes y recursos del juego en español.

Identificadores cotejados con el índice:
- Silver Wolf Niv. 999: 1506
- Yao Guang: 1502
- Nihilux / Eón ★ Aha: 1511
- Perla: 1503
- Larganoche: 1413
- Cirene: 1415
- Chispa: 1501
- Sparkle: 1306

StarRailRes declara la licencia **GNU AGPL-3.0**, pero esto **no implica que HoYoverse haya cedido derechos sobre todas las ilustraciones**. La aplicación no empaqueta el catálogo: enlaza las imágenes remotas y atribuye su origen. Ver [NOTICE.md](NOTICE.md).

## Archivos

    index.html
    styles.css
    app.js
    README.md
    NOTICE.md
    .github/workflows/pages.yml

## GitHub Pages

El workflow despliega al actualizar main. Si es necesario, entra en **Settings → Pages → Build and deployment → Source: GitHub Actions**. La URL esperada es https://gtalex1.github.io/StarRail/.

## Privacidad

Los datos se guardan en localStorage del navegador. La aplicación carga imágenes externas desde raw.githubusercontent.com y no utiliza ninguna base de datos. Exporta JSON periódicamente para conservar tus cambios.

Proyecto de fans no oficial, sin afiliación con HoYoverse ni con los autores de StarRailRes.
