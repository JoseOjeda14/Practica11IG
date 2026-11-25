# Guion de la Semana 11

# Kraken en el Mar — Prototipo Three.js y Tween.js

# 1. Descripción del proyecto
Este prototipo desarrolla una escena marítima en 3D protagonizada por un **Kraken** que emerge y se sumerge en un mar animado. El objetivo técnico es combinar **estructuras articuladas mediante huesos** con animaciones interpoladas mediante la biblioteca **`tween.js`**.

### Características principales
* **Estructura articulada del Kraken:** La criatura está compuesta por una cabeza central y 8 tentáculos distribuidos radialmente. Cada tentáculo es un `SkinnedMesh` gobernado por una cadena de 9 huesos que se deforman de forma sinusoidal y desfasada en el tiempo para lograr un movimiento orgánico.
* **Coreografía con `Tween.js`:** Se ha implementado un ciclo continuo de tres tweens encadenados, `emerger`, `patrullar` y `sumergir` utilizando funciones de interpolación suave para controlar la posición y rotación del Kraken en el agua.
* **Interactividad con el usuario:** Al hacer clic en cualquier punto de la pantalla, se dispara un tween puntual con efecto rebote que aumenta temporalmente la escala del Kraken y la velocidad de agitación de sus tentáculos.
* **Entorno marítimo:** Superficie oceánica generada a partir de un plano subdividido,`128 × 128` cuyos vértices se animan proceduralmente mediante combinación de ondas trigonométricas, acompañado de niebla, iluminación lunar y controles de cámara orbital limitados para no atravesar la superficie del agua.

---

## 2. Controles e interacción
* **Clic izquierdo + arrastrar:** Rotar la cámara alrededor del Kraken.
* **Rueda del ratón:** Acercar o alejar el zoom.
* **Clic en pantalla:** Provocar un impulso/ataque del Kraken con agitación rápida de tentáculos.

---

## 3. Fuentes y recursos utilizados
* **Material base de la asignatura:** Adaptación de la estructura articulada con `SkinnedMesh` y huesos basada en los ejemplos `script_47_gusano.js` y `script_48_bola_tentaculos.js`, así como el encadenamiento de tweens de `script_41_tween.js`.
* **Documentación oficial de Three.js:** Referencia de `SkinnedMesh`, `Skeleton`, `Bone` y `MeshStandardMaterial`.
* **Documentación de Tween.js:** Uso de `.chain()`, `.yoyo()`, `.repeat()` y curvas de *easing* (`@tweenjs/tween.js`).

---

## 4. Uso de herramientas de IA
Para el desarrollo de este prototipo se ha utilizado asistencia de inteligencia artificial, **Gemini** para adaptar la geometría de la criatura articulada a la temática marina, configurar el oleaje de forma más optimizada y para entender el estructurado del encadenamiento de estados e interactividad con `tween.js`.

## Video de ejemplo:

https://github.com/user-attachments/assets/980489e7-1bf1-4e92-acb3-0b340c4a032d
