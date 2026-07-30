// Estados.js
const MinecraftData = require('minecraft-data');
const mineflayer = require('Mineflayer');
const toolPlugin = require('mineflayer-tool').plugin

const movimiento = require('./Movimiento');
const inventario = require('./Inventario');
const knockback = require('./Knockback');

const vec3 = require('vec3');

// Variable global de la máquina de estados
// Funcion de colocar un item en la mano

const { addItemData } = require('mineflayer-web-inventory/utils');
const windows = require('prismarine-windows')('1.8')
const Item = require('prismarine-item')('1.8')



const bot = mineflayer.createBot({
    host:     'localhost',
    port:     '64589',
    username: 'SoyGreen_gay',
    version:  '1.8.9'
});

knockback.init(bot);
bot.loadPlugin(toolPlugin);

coord_origen = new vec3(940, 6, 183);
coord_destino = new vec3(936, 6, 183)

bot.once('spawn', async () => {
    // El evento 'spawn' garantiza que el bot ya cargó en el mundo
    // y su 'entity' ya tiene datos geométricos.
    //  = demora en spawnaear
    await new Promise(resolve => setTimeout(resolve, 2000));
    await inventario.prepararBotParaSimulacion(bot);
    await bot.waitForTicks(20);

    // tp a coordenadas de origen
    bot.chat ("/gamemode creative")
    await bot.waitForTicks(20);
    bot.chat(`/tp ${bot.username} ${coord_origen.x} ${coord_origen.y} ${coord_origen.z}`)
    bot.chat ("/gamemode survival")



    // romper cristal

    hueco = await entrar_hueco(bot, coord_origen, coord_destino)

    // taparse, en vez de coord_origen, se necestia estimar la coordenada siguiente
    await taparse(bot, hueco, coord_destino)
    
    // bug a resolver a futuro, se demora demasiado en romper cristal abajo, y valla a la misma altura

    await rushear_punto(bot, hueco, coord_destino)

});

function reposo(){



}


async function entrar_hueco(bot, coord_origen, coord_destino){
    // primero estimar el bloque que esta debajo, revisar modulo movimiento
    // coordenada de abajo
    coord_abajo = movimiento.coord_suma(new vec3(0,-1,0), coord_origen, 1)



    // nos falta direccion
    direccion = movimiento.determinar_direccion(coord_destino, coord_origen)

    coord_valla_sup = movimiento.coord_ref_cantidad(direccion, coord_origen, 1)
    coord_valla_inf = movimiento.coord_suma(new vec3(0,-1,0), coord_valla_sup, 1)



    // Identifica herramienta y pica el de abajo con la mejor herramienta
    // mientras lo hace deberia estar shifteando
    movimiento.shiftear(bot, true)


    await movimiento.mirar_una_vez(bot, coord_abajo, movimiento.CARAS.ARRIBA)
    // deberia mirar solamente coordenada de destino 1 vez

    await inventario.picar(coord_abajo, bot)
    await new Promise(resolve => setTimeout(resolve, 200));

    movimiento.mirar_una_vez(bot, coord_destino, movimiento.CARAS.ABAJO)
    // al mismo tiempo avanzar
    movimiento.avanzar(bot,true)



    // Ahora romper 2 vallas, se podria calcular de antes, o , cuando el bot este en pocisiones, coonviene antes
    // falta determianr la direccion como vector (0,1,0) movimiento.mirar_una_vez(bot, coord_valla_sup, movimiento.CARAS.)
    await inventario.picar(coord_valla_sup, bot)
    await inventario.picar(coord_valla_inf, bot)


    // coordenada hueco inferior debera se la misma que valla inferior
    return coord_valla_inf
    // comprobar si el bot, rompio vidrio, y , si puede recibir hit mientras rompe, tiene problemas rompiendo bloque de abajo
    // puede romper bloque, de abajo mientraas se le pega, bloque de enfrente misma altura dificultades

}

// ahora se cancela 
async function taparse(bot, coord_origen, coord_destino){
    // 2 enfoques, calcula en base a pocision actual, o, en base a la coordenada de origen, asumiendo que entro a hueco
    // dado que por espacio de valla, puede esplazarse o estar en 3 coordenadas dependiendo si se le empuja
    // se va a sumir que coord_origen es la que esta ahora, se le debe pasar coordenada calcula de antes

    // pocisionar en la hotbar el item con bloques, en este caaso el 3
    bot.setQuickBarSlot(3); 

    direccion = movimiento.determinar_direccion(coord_destino, coord_origen)
    direccion_opuesta = direccion.scaled(-1)

    // bloque a apuntar
    coordenada_abajo = movimiento.coord_suma(new vec3(0,-1,0), coord_origen, 1)
    coord_bloque_inferior = movimiento.coord_ref_cantidad(direccion_opuesta, coordenada_abajo, 1)

   // dejar de moverse por precaucion
   // de alguna forma, habria que comprobar que el bot, realmente este en coodenada, en direccion 1 mas, peero
   // por simplicidad se va a poner un tiempo arbitrario, para que le de tiempo a meterse hueco
    await new Promise(resolve => setTimeout(resolve, 1000));
    movimiento.avanzar(bot, false)
    // apilar los 2 bloque 
    await movimiento.apilar_bloques(bot, coord_bloque_inferior, 2, movimiento.CARAS.ARRIBA)

    // Mirar a la direccion
    // mirar al bloque de enfrente

    movimiento.mirar_una_vez(bot, coord_destino, movimiento.CARAS.ABAJO)
}



async function rushear_punto(bot, coord_origen, coord_destino){
    await movimiento.shiftear(bot, false);

    // Mirada continua al destino para guiar la carrera
    movimiento.mirar_cara_continuo(bot, coord_destino, movimiento.CARAS.ABAJO);
    movimiento.correr(bot, true);

    // Función que cuenta bloques enteros de distancia (Distancia Manhattan), ignorando la altura (Y)
    const calcular_distancia_cuadricula = () => {
        let pos_actual = bot.entity.position.floored();
        let dx = Math.abs(pos_actual.x - coord_destino.x);
        let dz = Math.abs(pos_actual.z - coord_destino.z);
        return dx + dz; 
    };

    let distancia_bloques = calcular_distancia_cuadricula();

    // BUCLE: Corre y destruye mientras la mesa de crafteo NO sea el bloque inmediatamente contiguo
    while (distancia_bloques > 1) {
        let pos_actual = bot.entity.position.floored();
        let direccion = movimiento.determinar_direccion(coord_destino, pos_actual);
        
        // Proyección rígida usando tu matemática
        let coord_siguiente_inf = movimiento.coord_ref_cantidad(direccion, pos_actual, 1);
        let coord_siguiente_sup = movimiento.coord_suma(new vec3(0,1,0), coord_siguiente_inf, 1);

        // Despejar el camino
        await inventario.picar(coord_siguiente_sup, bot, false);
        await inventario.picar(coord_siguiente_inf, bot, false);
        
        // Redundancia táctica
        await inventario.picar(coord_siguiente_sup, bot, false);
        await inventario.picar(coord_siguiente_inf, bot, false);

        await new Promise(resolve => setTimeout(resolve, 100));
        
        // Actualizar la distancia estricta
        distancia_bloques = calcular_distancia_cuadricula();
    }

    // ==========================================
    // FUNCIÓN DE TÉRMINO: LLEGÓ A LA MESA
    // ==========================================
    bot.clearControlStates(); // Suelta todas las teclas, frena en seco
    movimiento.detener(bot);  // Deja de forzar el cuello

    return true;
}

