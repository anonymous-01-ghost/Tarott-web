# Tarot · Baraja Española

Aplicación web estática modular para lecturas simbólicas con una baraja española de 40 cartas.

## Arquitectura

```text
Tarott-web/
├── index.html
├── assets/
│   ├── cards/          # 39 caras optimizadas + reverso; As de Bastos SVG recreado
│   └── css/main.css
├── src/
│   ├── app.js
│   └── data.js
└── .github/workflows/generate-cards.yml
```

## Funciones

- Tiradas de 1, 3, 5 y 7 cartas.
- Barajado aleatorio y selección individual.
- Cartas invertidas opcionales.
- Revelado individual o completo.
- Interpretación por posición y síntesis.
- Imágenes individuales WebP para las cartas y reverso.
- Diseño adaptable a móviles y escritorio.

## Recursos gráficos

Las cartas visibles proceden de la lámina «Cartas Tatú con 1 de bastos dado vuelta» de Wikimedia Commons, publicada bajo licencia CC0 1.0. El As de Bastos no aparece como cara en esa lámina: el primer espacio de la fila de Bastos muestra el reverso. Por eso `assets/cards/bastos_01.svg` es una ilustración vectorial recreada para completar la baraja y no debe confundirse con el original Tatú.

El flujo `.github/workflows/generate-cards.yml` descarga la lámina CC0, recorta las cartas y genera recursos WebP optimizados.

## Ejecución local

Servir la carpeta raíz mediante un servidor HTTP estático. Los módulos JavaScript ES requieren HTTP y no deben abrirse directamente mediante `file://`.

## Publicación

El Worker `tarot` sirve la página y sus recursos estáticos en rutas independientes. No depende de acceso público al repositorio GitHub.

La cartomancia se presenta como reflexión simbólica y entretenimiento, no como predicción garantizada.
