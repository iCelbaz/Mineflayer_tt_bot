# Mineflayer_proyecto

Proyecto de bots para Minecraft hecho con [Mineflayer](https://github.com/PrismarineJS/mineflayer) y módulos auxiliares para movimiento, inventario, combate y knockback.

## Requisitos

- Node.js 18 o superior.
- Un servidor de Minecraft al que el bot pueda conectarse.
- La versión del servidor debe ser compatible con los scripts del proyecto, que están pensados para `1.8.9`.

## Instalación

1. Abre una terminal en la carpeta del proyecto.
2. Instala las dependencias:

```bash
npm install
```

Si no se descargan los módulos correctamente, vuelve a ejecutar `npm install` dentro de la carpeta `Mineflayer_proyecto`.

## Cómo ejecutar

El proyecto no tiene un script `start` definido en `package.json`, así que debes ejecutar directamente el archivo que quieras probar.

Ejemplos:

```bash
node Connect_bot.js
node Simple_bot.js
node Estados.js
```

### Archivo recomendado para empezar

- `Connect_bot.js`: crea un bot básico, carga el módulo de knockback y muestra cuándo el bot aparece en el servidor.

### Otros puntos de entrada

- `Simple_bot.js`: ejemplo simple de conexión a un servidor local.
- `Estados.js`: flujo más completo, con coordinación entre movimiento, inventario y combate.
- `Bot_tt_proyecto.js`: archivo de notas y desarrollo, no parece ser un entrypoint listo para ejecutar.

## Qué cambiar antes de ejecutar

En la mayoría de los scripts hay valores hardcodeados que debes ajustar antes de probar:

- `host`: dirección del servidor. Si juegas localmente, suele ser `localhost`.
- `port`: puerto del servidor. Debe coincidir con el de tu instancia.
- `username`: nombre con el que el bot se conectará.
- `version`: versión de Minecraft soportada por el servidor.

Ejemplo en `Connect_bot.js`:

```js
const bot = mineflayer.createBot({
    host: 'localhost',
    port: '62726',
    username: 'SoyGreen',
    version: '1.8.9'
});
```

Si vas a usar otro servidor, cambia esos datos en el archivo que estés ejecutando.

## Estructura de archivos

- `Connect_bot.js`: conexión básica y carga del módulo de knockback.
- `Simple_bot.js`: conexión mínima de prueba.
- `Estados.js`: lógica principal de estados y acciones encadenadas.
- `Inventario.js`: preparación del bot, equipamiento y acciones de inventario/minado.
- `Movimiento.js`: funciones de movimiento, mirada, colocación de bloques y cálculo de direcciones.
- `Knockback.js`: manejo de velocidad/impacto para simular knockback real del servidor.
- `Bot_tt_proyecto.js`: ideas, pruebas y comentarios de desarrollo.

## Flujo general del proyecto

La idea del repositorio es dividir el comportamiento del bot en módulos:

- `Movimiento.js` controla mirar, avanzar, correr, agacharse y colocar bloques.
- `Inventario.js` prepara el kit, equipa objetos y coordina herramientas.
- `Knockback.js` mantiene el control de la respuesta física del bot cuando recibe daño.
- `Estados.js` usa esos módulos para construir una secuencia más completa de acciones.

## Notas importantes

- Ejecuta solo un archivo principal a la vez. Varios scripts crean su propio bot con sus propias credenciales y puerto.
- Algunas partes del código están en desarrollo y tienen comentarios de prueba o funciones incompletas.
- Varias acciones usan comandos del servidor como `/gamemode creative`, `/gamemode survival` y `/tp`, así que el bot necesita permisos para ejecutarlos.
- Si algo falla al iniciar, revisa primero la versión del servidor, el puerto y que el bot tenga acceso al mundo.

## Cómo adaptar el proyecto a tu servidor

1. Abre el archivo que quieras usar como entrada, normalmente `Connect_bot.js` o `Estados.js`.
2. Cambia `host`, `port`, `username` y `version`.
3. Ajusta los nombres de jugador, coordenadas y comandos si tu servidor usa otras ubicaciones o lógica.
4. Si necesitas un comportamiento nuevo, añade la lógica en el módulo correspondiente en lugar de poner todo en un solo archivo.

## Dependencias principales

- `mineflayer`: cliente principal del bot.
- `mineflayer-pathfinder`: navegación y pathfinding.
- `mineflayer-tool`: selección automática de herramientas.
- `mineflayer-web-inventory`: utilidades de inventario.
- `minecraft-data`: datos de bloques, ítems y versiones.
- `chalk`: coloreado de consola.

## Estado actual

El repositorio parece ser un proyecto funcional en desarrollo, no una aplicación empaquetada. La mejor forma de usarlo es ejecutar un archivo concreto, ajustar la conexión y probar el comportamiento módulo por módulo.
