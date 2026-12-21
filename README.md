# Chuleta, la chihuahua negra

Novela visual interactiva en español, hecha con HTML, CSS y JavaScript puro (sin instalaciones ni dependencias).

> **Chuleta** es una chihuahua negra pequeña como un calcetín con opiniones y valiente como un león... si el león midiera veinte centímetros. Hoy es la Fiesta del Barrio y hay concurso: elige a la Chihuahua Más Valiente del Parque. El premio es el **Hueso de Oro**. ¿Te apuntas?

## Cómo se juega

- **Abrir el juego:** descarga el proyecto y abre `index.html` en cualquier navegador. No hace falta instalar nada.
- **Avanzar:** haz clic o toca en cualquier parte de la escena (o pulsa `Espacio`, `Enter` o `→`).
- **Elegir:** pulsa una de las opciones cuando aparezcan (o teclas `1`, `2`, `3`).
- **Volver al inicio:** botón **Inicio** de la esquina superior izquierda.

Cada decisión cambia lo que pasa y suma puntos de **Valentía**, **Astucia** o **Ternura**. Hay **5 capítulos** y **3 finales distintos**; el juego recuerda en tu navegador qué finales ya has descubierto.

### Si prefieres un servidor local

```bash
python3 -m http.server 8000
# y abre http://localhost:8000
```

### Publicarlo gratis con GitHub Pages

1. Entra en el repositorio en GitHub y abre **Settings → Pages**.
2. En *Build and deployment*, elige **Deploy from a branch**.
3. Selecciona la rama `main`, carpeta `/ (root)` y pulsa **Save**.
4. En unos minutos el juego estará en `https://deadbytex.github.io/chuleta-la-chihuahua/`.

## Qué incluye

- Pantalla de inicio con portada ilustrada y el título **Chuleta, la chihuahua negra**.
- 5 capítulos con narración, diálogos, humor perruno y decisiones.
- Escenarios ilustrados que cambian en cada capítulo y retrato de Chuleta que cambia según su ánimo (feliz, valiente, astuta, sorprendida y tierna), además de los retratos de Doña Croqueta y Don Bigotes.
- Cuadro de diálogo con etiqueta de personaje y efecto de escritura.
- Botones de elección, pantalla final con el resumen de tus decisiones y contador de finales descubiertos.
- Diseño adaptable a móvil y escritorio, con modo de movimiento reducido.
- Sin dependencias externas salvo las fuentes tipográficas de Google Fonts (si no hay conexión, se usan fuentes del sistema).

## Personajes

- **Chuleta** — chihuahua negra, bajita, con una capa roja y mucha personalidad. Narradora de la historia.
- **Luis** — su humano. Presentador oficial de la Fiesta del Barrio.
- **Doña Croqueta** — vecina mayor, con moño rosa y una gran voz para el pregón.
- **Don Bigotes** — gato naranja, «Emperador del Parque» (autoproclamado).

## Finales

Hay tres finales y se desbloquean según lo que decidas en el último capítulo. La historia cambia un poco según tus decisiones anteriores (por ejemplo, si hiciste amistad con Don Bigotes).

<details>
<summary>Ver nombres de los finales (con spoiler)</summary>

1. **La Reina del Barrio** — compartir el Hueso de Oro con todo el barrio.
2. **La Leyenda del Parque** — guardar el Hueso de Oro como tesoro y dejar que Don Bigotes te haga de mánager.
3. **La Guardiana del Hogar** — volver a casa a celebrarlo con Luis.

</details>

## Estructura del proyecto

```
chuleta-la-chihuahua/
├── index.html            # Estructura de las pantallas (inicio, juego y final)
├── css/
│   └── styles.css        # Estilos y diseño adaptable
├── js/
│   ├── story.js          # Guion: capítulos, decisiones, finales y textos
│   └── game.js           # Motor de la novela visual
├── assets/
│   ├── favicon.svg       # Icono de la web
│   └── images/           # Portada, fondos y retratos (WebP optimizado)
└── README.md
```

## Cómo cambiar la historia

Todo el texto está en `js/story.js`. Cada escena tiene su capítulo, fondo, líneas de narración o diálogo y, si toca, una elección con sus opciones. Los finales están en `endings` y pueden usar las decisiones del jugador (`state`).

## Créditos

- Historia, código y diseño: hechos para Luis.
- Ilustraciones: creadas para este proyecto y guardadas en `assets/images/`.

## Licencia

Puedes usar, copiar y modificar el proyecto libremente. Las ilustraciones se han hecho para esta historia.
