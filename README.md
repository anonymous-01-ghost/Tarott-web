# Tarot · Baraja Española

Aplicación web estática modular para lecturas simbólicas con la baraja española de 40 cartas.

## Arquitectura

```text
Tarott-web/
├── index.html
├── assets/
│   └── css/
│       └── main.css
├── src/
│   ├── app.js
│   └── data.js
└── README.md
```

## Funciones

- Tiradas de 1, 3, 5 y 7 cartas.
- Barajado aleatorio y selección individual.
- Cartas invertidas opcionales.
- Revelado individual o completo.
- Interpretación por posición y síntesis.
- Diseño adaptable a móviles y escritorio.

## Ejecución local

Servir la carpeta raíz mediante un servidor HTTP estático. Los módulos JavaScript ES requieren HTTP y no deben abrirse directamente mediante `file://`.

## Publicación

El Worker `tarot` sirve la página y sus recursos estáticos en rutas independientes. No depende de acceso público al repositorio GitHub.

La cartomancia se presenta como reflexión simbólica y entretenimiento, no como predicción garantizada.
