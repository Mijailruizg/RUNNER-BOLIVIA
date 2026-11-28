# BOLIVIA RUNNER — Aventura Infinita

Endless runner 2.5D de tres carriles por **10 regiones de Bolivia**, hecho con **Phaser 3** (juego, WebGL) y **Vue 3** (menús e interfaz), empaquetado con **Vite**. Todo es 2D: la profundidad se consigue con proyección en perspectiva, escalado, parallax y extrusión de sprites.

Todo el contenido (personajes, escenarios, vehículos, obstáculos, hojas, música y efectos) es **original y se genera por código**: dibujo vectorial en Canvas 2D y síntesis con Web Audio API. No usa recursos de terceros ni grabaciones comerciales.

> **Aviso de parodia:** los personajes basados en figuras públicas (Evo Morales, Jhonny Fernández, Rodrigo Paz y Mamén Saavedra) son caricaturas humorísticas y ficticias. No se les atribuyen delitos ni existe vinculación oficial con el juego. Los uniformes policiales son ficticios.

---

## Inicio rápido (Windows 11)

1. Instala **Node.js 20 LTS o superior** desde <https://nodejs.org> (instalador `.msi`, opciones por defecto).
2. Descomprime `bolivia-runner.zip`, por ejemplo en `C:\Juegos\bolivia-runner`.
3. Abre la carpeta, escribe `cmd` en la barra de direcciones del Explorador y pulsa **Enter**.
4. Ejecuta, uno por uno:

```bash
npm install
```

```bash
npm run dev
```

5. Abre <http://localhost:5173>. Para jugar desde el móvil en la misma Wi-Fi, usa la dirección "Network" que muestra Vite (y permite el acceso si el Firewall pregunta).

Otros comandos:

```bash
npm test
```

```bash
npm run build
```

`npm run build` genera `dist/` para publicar en cualquier hosting estático.

---

## Controles

| Acción | Teclado | Táctil |
|---|---|---|
| Cambiar de carril | ← → o A / D | Deslizar a izquierda / derecha |
| Saltar | ↑, W o Espacio | Deslizar hacia arriba |
| Deslizarse | ↓ o S (en el aire: caída rápida) | Deslizar hacia abajo |
| Pausa | Esc o P | Botón de pausa |
| Jugar (en el menú) | Enter | Botón JUGAR |

Choque lateral = **tropiezo**: el perseguidor se acerca (barra en el HUD). Un segundo tropiezo en 7 s = **te atrapa**. Choque frontal o caer en un hueco terminan la carrera.

---

## Las 10 regiones (rotación infinita)

Cada **1.100 m** cambia la región. A los **11.000 m** vuelve a Santa Cruz **sin reiniciar** puntuación ni distancia, con más velocidad (+1,2 m/s por vuelta, tope 36 m/s) y algo más de dificultad (tope fijo).

| # | Región | Desde | Identidad visual | Mecánica especial |
|---|---|---|---|---|
| 1 | Santa Cruz de la Sierra | 0 m | Galerías coloniales, Equipetrol, tajibos, palmeras, Cristo Redentor y catedral de fondo, micros "LÍNEA 18", trufis, semáforos, postes con cables, banderas cruceñas | **Lluvia cruceña** (35 %): charcos, salpicaduras, calles inundadas que obligan a saltar o subir a rutas elevadas sobre micros |
| 2 | Amazonía boliviana | 1.100 m | Árboles gigantes, palmeras, palafitos, capibaras, monos, tucanes, canoas, parabas y mariposas | **Ríos con un solo puente de madera**, troncos, ramas bajas, lluvia ocasional |
| 3 | Salar de Uyuni | 2.200 m | Suelo de sal hexagonal, volcanes, Isla Incahuasi, cardones, pirámides de sal, llamas, hotel de sal, 4x4 turísticos | **Ráfagas de viento** (solo visuales, sin quitar el control) y **temporada húmeda** con efecto espejo y reflejo del jugador |
| 4 | La Paz | 3.300 m | Illimani, laderas con casas de ladrillo, teleféricos de colores, minibuses, fachadas andinas | **Pendientes visuales**: la calle sube y baja sin alterar carriles ni colisiones |
| 5 | Lago Titicaca | 4.400 m | Lago, cordillera nevada, basílica de cúpulas blancas, casas con puertas azules, balsas de totora | **Muelles y pasarelas** con tablones faltantes (siempre con ruta viable) |
| 6 | Cochabamba | 5.500 m | Cristo de la Concordia, jacarandás, mercados, micros amarillos | **Curvas visuales** y **+70 % de hojas** |
| 7 | Sucre | 6.600 m | Casas blancas, balcones de madera, teja, empedrado, faroles | **Calles estrechas** con decorado cercano |
| 8 | Potosí | 7.700 m | Cerro Rico, casonas de piedra, balcones cerrados, bocaminas y vagonetas estilizadas | **Caminos pedregosos y polvo** |
| 9 | Tarija | 8.800 m | Viñedos, casas de adobe, molles, pérgolas de uva, tractores con fardos | **Curvas y pendientes suaves** |
| 10 | Chiquitanía | 9.900 m | Tierra roja, toborochis, casas chiquitanas, templo misional, carretas | **Polvo y luz cambiante** |

Cada región tiene: cielo, sol, nubes, 2 capas parallax, carretera con estilo propio, decorado, **monumentos característicos junto a la carretera**, 7 tipos de obstáculos con arte propio (2 variantes de obstáculo bajo, 2 de obstáculo alto, vehículo largo, vehículo en movimiento y rampa), estilo de hueco (bache, agua, grieta o zona en reparación), arco de bienvenida, partículas, música y ambiente sonoro.

**Monumentos por región** (`src/game/art/boliviaLandmarks.js`, reinterpretaciones estilizadas):

| Región | Monumentos | Obstáculos (bajo / bajo 2 · alto / alto 2) |
|---|---|---|
| Santa Cruz | Catedral Metropolitana, Cristo Redentor en su rotonda | conos / barricada · cartel de obras / cables caídos |
| Amazonía | Mirador de madera con paraba | tronco / cajas de suministros · rama / barrera de madera |
| Uyuni | Cementerio de trenes, monumento de sal con banderas | montículo de sal / cajas · arco turístico / cartel TOUR |
| La Paz | Mi Teleférico, edificio de colores, San Francisco | barricada / conos · desvío / cables caídos |
| Titicaca | Basílica de Copacabana | cajas de embarque / rocas · redes / arco del muelle |
| Cochabamba | Cristo de la Concordia, Plaza 14 de Septiembre | cajas de mercado / conos · feria / obras |
| Sucre | Casa de la Libertad, Catedral | maceteros / barricada · balcón / en obra |
| Potosí | Casa de la Moneda (con su mascarón), Torre de la Compañía | rocas / carretilla · viga minera / barrera |
| Tarija | Bodega de vinos y singani, iglesia de San Roque | cajas de uva / carretilla · pérgola / barrera |
| Chiquitanía | Campanario misional de madera | tronco / rocas · tranquera / rama |

**Transición:** el HUD avisa "Próxima región: X en N m". Hay una **zona segura sin obstáculos** antes y después del cambio, y un fundido breve de pantalla y de fondo. Los controles siguen activos durante todo el cambio.

**Configuración escalable:** todas las regiones están en `src/game/config/maps.js`. Para añadir una región basta con agregar un objeto a `MAPS`; la rotación (`mapIndex = floor(d/1100) % total`, `cycle = floor(d/(1100·total))`), las texturas, el audio y la pantalla de mapas se adaptan solos.

---

## Canciones de cada región

Al correr por cada región suena su canción en un **pequeño reproductor de YouTube** (200×200 px, abajo a la derecha). Es el tamaño mínimo que permiten las normas de YouTube, que exigen que el reproductor sea visible. Muestra el nombre de la canción, cambia sola al pasar de región, se pausa con el juego, usa el volumen de música y se cierra con la **X** (entonces suena la música sintetizada). Necesita internet.

| Región | Canción | Desde |
|---|---|---|
| Santa Cruz | Date una vuelta por Santa Cruz (canción de carnaval) | 0:00 |
| Amazonía | En las playas del Beni · Los Taitas | 0:00 |
| Salar de Uyuni | Potosino soy · Savia Andina | 0:00 |
| La Paz | Idilio · Kollamarka | 0:00 |
| Lago Titicaca | Lago Azul · Llajtaymanta | 0:40 |
| Cochabamba | Llorando se fue · Los Kjarkas | 0:00 |
| Sucre | Sucre · Conjunto Serenata de Sucre | 0:08 |
| Potosí | Norte Potosino · Cosakait | 0:15 |
| Tarija | Moto Méndez · Los Cantores del Valle | 0:00 |
| Chiquitanía | Paica en Carnaval · Arminda Alba | 0:00 |

- Si no hay conexión o un autor bloquea la inserción de su video, suena la música sintetizada y aparece un aviso.
- En *Ajustes → Fuente* puedes elegir **Sintetizada** para no usar YouTube.
- **Opcional:** si copias un MP3 propio en `public/assets/music/` con el nombre de la región (`santacruz.mp3`, `lapaz.mp3`…), se reproduce de fondo y esa región no muestra el reproductor.
- Para cambiar una canción, edita el campo `song` de la región en `src/game/config/maps.js` (`youtube` = identificador del video, `start` = segundo de inicio).
- Las canciones pertenecen a sus autores; se reproducen con el reproductor oficial de YouTube, sin descargar ni extraer audio.

## Música sintetizada de cada región

Con la opción **Sintetizada** (o como respaldo), cada región tiene música **original** compuesta con el ritmo, la escala y los instrumentos del género típico del lugar, generada en tiempo real (`src/game/audio/regionalMusic.js`). No usa grabaciones.

| Región | Género | Instrumentos sintetizados |
|---|---|---|
| Santa Cruz | Taquirari (carnaval cruceño) | Bronces, acordeón, tuba, bombo, caja y sonajero |
| Amazonía | Chovena / música beniana | Flautas, guitarra, bombo, caja y sonajeros |
| Uyuni | Huayño del altiplano | Quena con vibrato, charango, bombo suave |
| La Paz | Morenada | Bronces, tuba, bombo pesado y matraca |
| Titicaca | Sikuri | Sikus en contrapunto (ira y arca) en octavas y quintas, bombo grande |
| Cochabamba | Cueca (6/8 con hemiola) | Guitarra, charango, violín, palmas |
| Sucre | Bailecito chuquisaqueño (6/8) | Guitarra arpegiada, piano, violín |
| Potosí | Tinku | Charango rasgueado, bombo fuerte, quena, gritos |
| Tarija | Rueda chapaca (6/8) | Violín, caja chapaca, quena, guitarra |
| Chiquitanía | Barroco misional | Clave, violines y violonchelo |

## Ambientación de cada nivel

- **Adornos colgantes sobre la calle:** banderines verdes y blancos (Santa Cruz), lianas con flores (Amazonía), cabinas y cables del teleférico (La Paz), cuerdas con boyas (Titicaca), papel picado (Cochabamba), guirnaldas de focos (Sucre), banderas (Potosí), guirnaldas de parra (Tarija) y flores de papel (Chiquitanía).
- **Detalles del suelo** junto al camino: pasto, flores, piedras, cristales de sal, totora, tierra roja, charcos y basureros (en calidad Alta).
- **Pasos de cebra** en las ciudades (Santa Cruz, La Paz, Cochabamba).

## Personajes

**Corredores**:

| Corredor | Precio | Rasgos |
|---|---|---|
| Evo Morales (parodia) | Gratis | Pelo negro abundante con raya y flequillo, cara ancha, cejas gruesas, saco azul oscuro con bordado de colores en el cuello |
| Jhonny Fernández (parodia) | Gratis | Pelo peinado hacia atrás con volumen, gran sonrisa, saco azul rey y camisa blanca abierta |
| Martina, La Exploradora | 1.500 | Coleta, sudadera deportiva, mochila pequeña |
| Inti, El Viajero | 3.500 | Chullo andino con orejeras, chamarra de montaña |
| Killa, La Aventurera | 7.000 | Trenzas largas, ropa con aguayo, zapatillas modernas |
| Rosa, La Paceña | 500 | Trenzas, chompa verde con aguayo y calzas moradas |

**Perseguidores** (categoría aparte, se eligen por separado): **Rodrigo Paz** (uniforme ficticio verde oliva) y **Mamén Saavedra** (uniforme ficticio azul petróleo con chaleco reflectante).

**Animaciones**, horneadas en un spritesheet por personaje: idle, run (10 fotogramas), sprint, jump, land, slide, dodge izquierda/derecha, stumble, hit, game over, victory y **capture** (perseguidores). También hay versiones frontales para los menús.

---

## Potenciadores, hojas, mejoras y tienda

- **Hojas de coca** ilustradas: son la moneda del juego, con el mismo valor que las antiguas monedas.
- **Potenciadores** (con tus imágenes en `public/assets/items/`; en la pista aparecen dentro de una burbuja brillante):

| Potenciador | Antes | Efecto | Base |
|---|---|---|---|
| Chuspa Magnética | Imán de hojas | Atrae las hojas de coca cercanas de los tres carriles | 8 s |
| Casco Minero | Escudo del viajero | Protege de un impacto válido y destruye el obstáculo. No evita las caídas | 12 s |
| Super Pilfrut | Botas saltarinas | Saltos mucho más altos: techos y plataformas sin rampas | 10 s |
| Coca-Cola Turbo | Turbo tropical | Velocidad extrema, invencibilidad y recolección automática de hojas | 5 s |
| Yapa x2 | Multiplicador x2 | Duplica los puntos | 12 s |

- **Mejoras:** 6 niveles por potenciador (250 / 500 / 900 / 1.500 / 2.400 / 3.600). Duración = base × (1 + 0,18 × nivel); el nivel 6 da 2,08×.
- **Tienda** (mismos IDs, así que las compras guardadas se conservan): Gorra Camba (300), Audífonos del Trufi (500), Mochila del Chapaco (700), Capa del Altiplano (1.200) y Corona del Salar (2.500). La tienda muestra tu imagen de cada accesorio. Sobre el personaje, cada accesorio se dibuja con los mismos colores y formas y sigue sus animaciones (saltar, deslizarse…).
- **Cambiar nombres o imágenes:** potenciadores en `src/game/config/constants.js` (campos `name`, `desc`, `img`); accesorios en `src/game/art/characters.js`. Las imágenes son PNG de 256×256.

> **Marcas registradas:** "Coca-Cola" y "Pilfrut/PIL" pertenecen a sus dueños. Las fotos de producto, de la mochila, del poncho y de la chuspa vienen de las imágenes que aportaste. Para uso privado no hay problema; si vas a publicar el juego, conviene reemplazarlas por nombres e imágenes propias o con licencia.

---

## Progresión y guardado

Se guarda en `localStorage` con **esquema versionado y migración** (`src/store/migrate.js`).

- **Migración v1 → v2:** conserva hojas (antes monedas), récords, estadísticas, historial, niveles de mejora y accesorios. Los personajes comprados pasan a sus equivalentes: Nova→Evo, Kai→Jhonny, Zuri→Martina, Remy→Inti, Lumi→Killa.
- **Misiones de regiones:** recorrer 1.100 m en Santa Cruz, completar la Amazonía sin choques, recoger 100 hojas en Uyuni, llegar a La Paz, visitar N regiones en una partida y conseguir N potenciadores. Se suman a las misiones anteriores.
- **Logros nuevos:** llegar a la Amazonía, a Uyuni y a La Paz; visitar 5 regiones; completar las 10 regiones (premio: hojas + la **Corona Dorada del Salar**); alcanzar 22.000 m; tres potenciadores en una carrera.
- **Pantalla Mapas:** muestra las 10 regiones con ilustración, descripción, obstáculos, ambiente, género musical, estado (desbloqueada o bloqueada) y mejor distancia. En cada región **desbloqueada** aparece **Practicar aquí**: la carrera empieza en esa región y da hojas, pero no cuenta para récords, historial ni misiones. También permite **escuchar la música** de cada región y elegir el **fondo del menú**.

---

## Rendimiento y memoria

- Las texturas de cada región se generan **bajo demanda**: la siguiente se prepara de forma incremental unos 900 m antes (con un presupuesto de tiempo por fotograma) y se liberan las regiones lejanas. En memoria solo hay 2–3 regiones a la vez.
- *Object pooling* de todos los sprites, purga de sprites de texturas liberadas, HUD a 10 Hz y ajuste de calidad (Alta / Media / Baja).

---

## Arquitectura (archivos principales)

```
src/game/config/maps.js        Las 10 regiones + rotación, zona segura y dificultad
src/game/systems/MapAssets.js  Generación/liberación de texturas por región
src/game/art/boliviaScenery.js Edificios, árboles, objetos, animales y fondos con monumentos
src/game/art/boliviaObjects.js Vehículos, obstáculos, arcos, hojas y potenciadores
src/game/art/characters.js     Corredores, perseguidores y accesorios
src/game/systems/Chaser.js     Sistema de persecución y captura
src/game/systems/World.js      Generador procedural (inundaciones, puentes, muelles)
src/game/systems/RoadRenderer.js Asfalto, tierra, sal, empedrado, tablones, baches, charcos
src/game/systems/Background.js Cielo y parallax por región con fundidos
src/game/systems/Effects.js    Lluvia, viento, polvo, aves, mariposas, luz
src/game/scenes/RunScene.js    Bucle de juego, transiciones, clima, estadísticas
src/store/save.js, migrate.js  Guardado, misiones, logros, migración
src/components/MapSelect.vue, PursuerSelect.vue  Pantallas nuevas
tests/unit/*.test.js           Pruebas unitarias (npm test)
tests/autopilot.js             Bot de prueba en navegador
```

**Sustituir el arte por sprites profesionales:** cada textura tiene una clave (`m{región}_low`, `m0_block_front`, `pw_magnet`, etc.). Basta con cargar una imagen con la misma clave y registrar sus píxeles por metro en `TEX_PPU`. Los personajes aceptan cualquier spritesheet con fotogramas `nombreAnimación_N`.

---

## Resultados de pruebas (17-11-2026, Windows 11, Node 24, navegador Chromium integrado)

| Prueba | Resultado |
|---|---|
| `npm install` | OK |
| `npm test` | **10/10** (rotación de 10 mapas, cambios en 1.100…11.000 m, regreso a Santa Cruz, zona segura, límite de dificultad, configuración de mapas, migración del guardado, fórmula de mejoras) |
| `npm run build` | OK |
| `npm run dev` | OK, juego cargado sin errores |
| Cambio de región en 1.100, 2.200, … 9.900 y 11.000 m | Verificado en el juego: los 10 cambios en orden, y a los 11.000 m vuelve a Santa Cruz sin detener la partida |
| Capturas reales | Las 10 regiones, menú, mapas, perseguidores, corredores y fin de carrera |
| Bot automático (solo controles legales) | 300 s de juego, ~7.100 m, 7 regiones, **0 muertes**; otra tanda de 240 s por 5 regiones también sin muertes |
| Reinicios | 6 reinicios seguidos sin errores |
| Memoria | Solo 2–3 regiones cargadas a la vez; sin texturas huérfanas tras recorrer las 10 |
| CPU por fotograma | ~1,0 ms de media, p99 ≤ 2 ms en partida activa |

**60 FPS:** el coste de CPU por fotograma deja mucho margen, pero no pude medir la tasa real de FPS en pantalla en un dispositivo físico. Usa *Ajustes → Mostrar FPS*; en móviles modestos usa calidad *Media* o *Baja*.

## Pendiente / limitaciones honestas

- **Parecido de las caricaturas:** se basan en rasgos generales (peinado, ropa, colores), no en retratos. Que sean "reconocibles" de verdad requiere ilustraciones de un artista; el juego ya acepta spritesheets externos.
- El arte es vectorial procedural, no pintado a mano.
- Los monumentos (Cristo Redentor, Illimani, Cerro Rico, Cristo de la Concordia, templos misionales…) son siluetas estilizadas en el fondo, no modelos detallados.
- Las mecánicas de pendiente y curva son visuales: no cambian la física.
- Durante un cambio de región puede aparecer algún fotograma más lento al subir texturas a la GPU (no medible en el entorno de prueba).
- Los récords de la versión anterior se conservan como récord general; no existen récords por región anteriores a esta versión.
- No hay modo "revivir" ni tabla de clasificación en línea.

## Licencias

| Recurso | Licencia |
|---|---|
| Código, arte, animaciones, música y efectos del juego | Propios del proyecto |
| Phaser 3 · Vue 3 · Vite | MIT |
| Lucide (`lucide-vue-next`) | ISC |
| Lilita One · Nunito (vía Fontsource) | SIL OFL 1.1 |

## Datos en JSON y estado con Pinia

- **Pinia** (`src/store/`): `pinia.js` crea la instancia (`app.use(pinia)` en `main.js`); `save.js` define el store **`partida`** (hojas, récords, personajes, mejoras, misiones, logros, ajustes; se guarda en localStorage con `$subscribe`) y `ui.js` el store **`ui`** (pantalla, HUD, avisos).
- **Datos del juego** (`src/data/`): `niveles.json`, `personajes.json` (corredores y perseguidores), `accesorios.json`, `poderes.json`, `misiones.json`, `logros.json`. El código solo los lee.
- **Agregar contenido sin tocar código**: copia un objeto de `ejemplos/` (`nivel-nuevo.json`, `personaje-nuevo.json`, `mision-nueva.json`, `logro-nuevo.json`) dentro del JSON correspondiente de `src/data/` y guarda. `npm test` valida los JSON.
