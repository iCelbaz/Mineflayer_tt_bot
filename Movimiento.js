// Modulo para lo del movimiento

const mineflayer = require('Mineflayer');
// importacion de pathfidner
const knockback  = require('./Knockback');
const vec3 = require('vec3')
// crear al bot

const modulo_inventario = require('./Inventario');

/*
const bot = mineflayer.createBot({
    host:     'localhost',
    port:     '59531',
    username: 'SoyGreen_gay',
    version:  '1.8.9'
});

knockback.init(bot);
*/


// Funcion de tepearse a coordenada xyz

function determinar_direccion(cord_dest, cord_orig) {
    // Resta del vector de destino menos el de origen
    const diferencia = cord_dest.minus(cord_orig);
    // Normalizar el vector para obtener el unitario
    const unitario = diferencia.unit(); // Retorna el vector unitario

    return unitario;
}

/*
function direccion_opuesta(coordenada) {
    return coordenada.scaled(-1); 
}
mejor ocupar .scaled(-1)
*/

// aqui, esta direccion solo debe ser utilizada para (0,0,1), o similares de ser posible
function coord_suma(direccion, coord_ref, cantidad_bloques) {
    
    const desplazamiento = direccion.scaled(cantidad_bloques);
    

    return coord_ref.plus(desplazamiento);
}


function coord_ref_cantidad(direccion, coord_ref, cantidad) {
    // 1. Obtener las magnitudes (valores absolutos) de cada eje
    const absX = Math.abs(direccion.x);
    const absY = Math.abs(direccion.y);
    const absZ = Math.abs(direccion.z);

    // 2. Encontrar cuál de los tres ejes es el dominante
    const maxAbs = Math.max(absX, absY, absZ);

    // 3. Construir un nuevo vector direccional puro (unitario de cuadrícula)
    let vector_cardinal = new vec3(0, 0, 0);

    if (maxAbs === absX) {
        vector_cardinal.x = Math.sign(direccion.x); // Será 1 o -1
    } else if (maxAbs === absY) {
        vector_cardinal.y = Math.sign(direccion.y); // Será 1 o -1
    } else {
        vector_cardinal.z = Math.sign(direccion.z); // Será 1 o -1
    }

    // 4. Utilizar tu función existente para sumar este vector al origen
    return coord_suma(vector_cardinal, coord_ref, cantidad);
}
/*
const A = new vec3(977, 4, 211);
const B = new vec3(976, 5, 207);
const C = new vec3(973, 4, 207 );
direccion = determinar_direccion(B,A)
console.log(direccion)
c = direccion.scaled(-1)
console.log(c)

d = coord_suma(c, A, 10)
console.log(d)

e = coord_siguiente(direccion,  A)
console.log(e)
*/
// saber la pocision exacta del bot
// bot.entity.position


// funcion funciona correr, complementarlocon mirar bloque 
function correr(bot, activar) {
    // En Minecraft, para correr necesitas apretar 'W' (forward) y 'Sprint'
    bot.setControlState('forward', activar);
    bot.setControlState('sprint', activar);
}

// solo shiftea
function shiftear(bot, activar) {
    // activar debe ser un booleano (true para agacharse, false para levantarse)
    bot.setControlState('sneak', activar);
    return activar; // Retorna el booleano como pediste en tu pseudocódigo
}

// funcion deprecada, por si misma no funcionaria, se estima no crear mas funciones y ocupar solo existentes
function avanzar(bot, activar) {
    bot.setControlState('forward', activar);
}

/*
desactivar los controles
bot.clearControlStates();
*/
/*
bot.once('spawn', async () => {
    // El evento 'spawn' garantiza que el bot ya cargó en el mundo
    // y su 'entity' ya tiene datos geométricos.
    //  = demora en spawnaear
    await new Promise(resolve => setTimeout(resolve, 2000));
    await modulo_inventario.prepararBotParaSimulacion(bot);
    await bot.waitForTicks(20);


   await new Promise(resolve => setTimeout(resolve, 1000));
   await mirar_cara_continuo(bot, C, CARAS.ARRIBA)

   bot.setQuickBarSlot(3); 

   await bot.waitForTicks(20);
   await apilar_bloques(bot, C, 2, CARAS.NORTE)

});

*/


const CARAS = {
    ARRIBA: new vec3(0,  1,  0), // + Y
    ABAJO:  new vec3(0, -1,  0), // - Y
    NORTE:  new vec3(0,  0, -1), // - Z
    SUR:    new vec3(0,  0,  1), // + Z
    ESTE:   new vec3(1,  0,  0), // + X
    OESTE:  new vec3(-1, 0,  0) // - X
};

// Offset reducido en el eje perpendicular a la cara para evitar
// el límite de bloque. 0.45 en vez de 0.5.
const OFFSET_CARA = 0.5;

let _tickListener = null;

function calcularPuntoFocal(coordBloque, cara) {
    const centro = coordBloque.offset(0.5, 0, 0.5);

    // Para caras horizontales (NORTE/SUR/ESTE/OESTE): offset reducido en X o Z
    const offset = new vec3(
        cara.x * 0.5,
        cara.y * 0,    // ← Y sin offset
        cara.z * 0.5
    );

    return centro.plus(offset);
}

function mirar_cara_continuo(bot, coordBloque, cara) {
    const puntoFocal = calcularPuntoFocal(coordBloque, cara);
    console.log(`[Mirada] Objetivo: (${puntoFocal.x}, ${puntoFocal.y.toFixed(3)}, ${puntoFocal.z})`);

    detener(bot);

    _tickListener = () => {
        bot.lookAt(puntoFocal, true);
    };

    bot.on('physicsTick', _tickListener);
}

async function mirar_una_vez(bot, coordBloque, cara) {
    const puntoFocal = calcularPuntoFocal(coordBloque, cara);
    await bot.lookAt(puntoFocal, true);
}

function detener(bot) {
    if (_tickListener) {
        bot.removeListener('physicsTick', _tickListener);
        _tickListener = null;
        console.log('[Mirada] Detenida.');
    }
}


async function apilar_bloques(bot, coord_ref, cantidad, direccion)
{
    // direccion es v3 tipo (0,1,0)
    bloque_original = bot.blockAt(coord_ref)


    for (let i = 0; i < cantidad ; i++){
        // calcular bloque nuevo
        coord_bloque = coord_suma(direccion, coord_ref, i) // comprobar si con i = 1 no se rompe
        bloque_nuevo = bot.blockAt(coord_bloque)

        // simular realismo 
        await mirar_una_vez(bot, coord_bloque, direccion)

        await bot.placeBlock(bloque_nuevo, direccion);
        await bot.waitForTicks(10);
    }
}


/*
bot.placeBlock(referenceBlock, faceVector)
This function returns a Promise, with void as its argument when
the server confirms that the block has indeed been placed.

referenceBlock - the block you want to place a new block next to
faceVector - one of the six cardinal directions, such as new 
Vec3(0, 1, 0) for the top face, indicating which face of the
referenceBlock to place the block against.
The new block will be placed at referenceBlock.position.plus(faceVector).

bot.placeEntity(referenceBlock, faceVector)
This function returns a Promise, with Entity as its argument upon completion.

referenceBlock - the block you want to place the entity next to
faceVector - one of the six cardinal directions, such as new Vec3(0, 1, 0)
for the top face, indicating which face of the referenceBlock to place the block 
against.


*/


// LOGICA A reusar a futuro


/*
// bot.blockAtCursor()
   // bot.blockAt(coord)
   /*
   bloque_mirando = bot.blockAt(C)
   bot.placeBlock(bloque_mirando, CARAS.ARRIBA);


   bloque_arriba = coord_suma(new vec3 (0,1,0), C, 1)
   bloque_mirando_arriba = bot.blockAt(bloque_arriba)
   await mirar_cara_continuo(bot, bloque_arriba, CARAS.ARRIBA)
   await bot.waitForTicks(20);
   await bot.placeBlock(bloque_mirando_arriba, CARAS.ARRIBA);
    
   */

    // await bot.lookAt(B, true); // false para mas realismo pero sacrifica rapidez

    /*
    shiftear(bot, true)
    avanzar(bot, true)
    compatible shiftear con avanzar
    */
   // bot.clearControlStates();

    // await bot.lookAt(B, true); // false para mas realismo pero sacrifica rapidez

    /*
    shiftear(bot, true)
    avanzar(bot, true)
    compatible shiftear con avanzar
    */
   // bot.clearControlStates();


   // maquina de estados 

const ESTADOS = {
    REPOSO: 'REPOSO',
    MOVIENDOSE: 'MOVIENDOSE',
    TRABAJANDO: 'TRABAJANDO' // Para cuando pica o apila bloques
};

function inicializar_estados(bot) {
    bot.estado_actual = ESTADOS.REPOSO;
}

function cambiar_estado(bot, nuevo_estado) {
    console.log(`[ESTADO] ${bot.estado_actual} -> ${nuevo_estado}`);
    bot.estado_actual = nuevo_estado;
}

module.exports = {
    apilar_bloques,
    mirar_cara_continuo,
    coord_suma,
    determinar_direccion,
    coord_ref_cantidad,
    shiftear,
    avanzar,
    correr,
    mirar_una_vez,
    CARAS,
    detener
    // cualquier otra funcion
};