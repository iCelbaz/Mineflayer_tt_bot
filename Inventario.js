// Funcion de colocar un item en la mano
const MinecraftData = require('minecraft-data');
const mineflayer = require('Mineflayer');
const vec3 = require('vec3')
const movimiento = require('./Movimiento');
const { addItemData } = require('mineflayer-web-inventory/utils');
const toolPlugin = require('mineflayer-tool').plugin
const windows = require('prismarine-windows')('1.8')
const Item = require('prismarine-item')('1.8')
const knockback  = require('./Knockback');

// funcion para equipar bloques y herramientas


// crear al bot
/* Codigo para prueba
const bot = mineflayer.createBot({
    host:     'localhost',
    port:     '62999',
    username: 'SoyGreen_gay',
    version:  '1.8.9'
});
knockback.init(bot);
*/

// let bot = mineflayer.createBot(botArgs);
// Funcion de equipar una herramineta, en el slot 


const mcData = require('minecraft-data')('1.8.9');


// Mapeo: Posición visual 1-4 -> Slots internos 36-39
// Faltaria la armadura botas encantadas con proteccion proyectiles 3

// color : 16711680 es color rojo
const kitConfig = [
    { name: 'stone_sword', hotbarPos: 0, count: 1,},   // Slot 1
    { name: 'stone_pickaxe', hotbarPos: 1, count: 1}, // Slot 2
    { name: 'stone_axe', hotbarPos: 2, count: 1},     // Slot 3
    { name: 'planks', hotbarPos: 3, count: 64}, // slot 4
    { name: 'golden_apple', hotbarPos: 4, count : 64}, // slot 5
    { name: 'leather_helmet', armorSlot: 5, count: 1, color : 16711680, destination : 'head'}, // slot 6
    { name: 'leather_chestplate', armorSlot: 6, count : 1, color : 16711680, destination : 'torso'}, // slot 7
    { name: 'chainmail_leggings', armorSlot: 7, count : 1, destination : 'legs'}, // slot 8
    { name: 'iron_boots', armorSlot: 8, count : 1,  enchantment: 'projectile_protection', level : 2, destination : 'feet'}, // slot 9
    
];



// funciones utiles 


/*
bot.equip(item, destination)
This function returns a Promise, with void as its argument when you have successfully 
equipped the item or when you learn that you have failed to equip the item.

Equips an item from your inventory. If the argument item is of Instance Item equip will
equip this specific item from its window slot. If the argument item is of type number
equip will equip the first item found with that id searched by rising slot id 
(Hotbar is searched last. Armor, crafting, crafting result and off-hand slots are excluded).

item - Item instance or number for item id. See window.items().
destination
"hand" - null aliases to this
"head"
"torso"
"legs"
"feet"
"off-hand" - when available







item.enchants
get item.enchants(): { name: string, lvl: number }[]
Returns an array of enchants on the Item with their name and level

set item.enchants({ name: string, lvl: number }[])
Updates the Item's NBT enchantments based on assigned array




*/ 


    // Registrar listeners al spawnar (y RE-registrar tras cada muerte/respawn)

    


async function prepararBotParaSimulacion(bot) {
    // 2. Bot se setea en creativo
    bot.chat('/gamemode creative');
    
    // Esperamos un momento a que el servidor confirme el cambio de modo
    // Esto evita que bot.creative sea undefined
    await new Promise(resolve => setTimeout(resolve, 1000));

    if (!bot.creative) {
        console.error("No se pudo entrar en modo creativo. ¿Tienes permisos?");
        return;
    }



    // 3. Bot se equipa en las posiciones 1,2,3,4 de su hotbar
    console.log("Iniciando equipamiento...");
    for (const conf of kitConfig) {
        const itemInfo = mcData.itemsByName[conf.name];
        if (itemInfo) {
            const itemInstance = new Item(itemInfo.id, conf.count || 1);
            // El slot 36 es el primer espacio de la hotbar en el código
            // color se va a obviar

            if (conf.enchantment){
                itemInstance.enchants = [{ name: conf.enchantment, lvl: conf.level }]
            }
            


            let slotDestino;
            if (conf.armorSlot !== undefined) {
                slotDestino = conf.armorSlot; // Va directo a la cabeza/cuerpo
            } else {
                slotDestino = 36 + conf.hotbarPos; // Va a la barra rápida
            }
            // problematico paras 1.8.9, ya que en vez de item, necesita fromato hbt
            bot._client.write('set_creative_slot', {
                slot: slotDestino,
                item: Item.toNotch(itemInstance)
            });
        }
    }
    // equipar armadura
 



    // 4. El bot cambia a survival
    bot.chat('/gamemode survival');
    await new Promise(resolve => setTimeout(resolve, 500));

    // 5. El bot pone su mano en el slot 1 (índice 0)
    bot.setQuickBarSlot(5); 
    bot.chat("Kit equipado y en guardia.");
    console.log("Simulación lista.");



     function onDeath() {
        console.log('[Muerte] Bot murió. Esperando respawn...');

        // Re-registrar cuando vuelva a spawnear
        bot.once('spawn', () => {
            console.log(' Bot respawneó. Equipando armadura...');
        });
    }



}


// Load the tool plugin Codigo testeo modulo
//bot.loadPlugin(toolPlugin)
// 1. Esperamos a que el bot nazca en el servidor


/*
bot.once('spawn', async () => {
        console.log(" [SPAWN] Bot ha entrado al mundo. Iniciando test de inventario...");
        
        // 2. Ejecutamos la simulación ahora que es seguro
        await prepararBotParaSimulacion(bot);


        console.log("Esperando 4 segundos a que se apague la invulnerabilidad de Minecraft");
        await new Promise(resolve => setTimeout(resolve, 4000));

        // Comprobacion de items en lista Lista_items(items = bot.inventory.items())

        // ejemplo de identificacion de bloque
        const player = bot.players["Celbaz"]
        const blockPos = player.entity.position.offset(0, -1, 0)
        // la metadata ya infica la pocicion del bloque por defecto
        // equipar_mejor_herramienta(blockPos, bot) funcion picar ya la incluye


        // comprobacion de si el bot se dirigira al lugar a picar

        picar(blockPos, bot) // resultado, el bot solo rompera bloque que este en rango de rompimiento, no se movera
        // por si solo , problema n° 1, el bot es incapaz de recibir knockback cuando esta rompiendo bloque

})

Codigo para probar modulo independiente

*/


/*


Equipar mejor herramienta en base a bloque identificado

1. Summary
bot.tool.equipForBlock(block: Block, options?: MiningEquipOptions, cb?: (err?: Error) => void): Promise<void>

Can be used to instruct the bot to equip the best tool for mining the target block. Tools that are faster are considered better.

Options:

requireHarvest: boolean

If true, only tools that can harvest the item are considered. 
(I.e. requires iron pickaxe to mine diamond ore)
 If bot does not have a tool in it's inventory that can harvest the target block, an error is thrown.
  

 */


 function  Lista_items(items = bot.inventory.items()) {
  console.log(items)

  const output = items.map(item => item.name)
  if (output) {
    console.log(output)
  } else {
    console.log('empty')
  }
}





function equipar_mejor_herramienta (cords_bloque, bot) {
    const bloque_minar = bot.blockAt(cords_bloque)

    // bot.chat(`Mejor herramienta para minar el bloque ${bloque_minar.name}`)

    bot.tool.equipForBlock(bloque_minar, {
            requireHarvest: false, // If true, the bot will only use tools that can harvest the block
        })    
    }


/*    // ==========================================
// PICAR (Con Resiliencia a Knockback y Obstáculos)
// ==========================================
async function picar(cords_bloque, bot) {
    // 1. Equipamos la herramienta (ya con su await)
    await equipar_mejor_herramienta(cords_bloque, bot);

    let roto = false;
    
    console.log(`Minando bloque`);

    // BUCLE RESILIENTE: No saldrá de aquí hasta que se rompa o se declare inalcanzable
    while (!roto) {
        // Refrescamos la memoria del bloque en cada iteración
        let bloque_minar = bot.blockAt(cords_bloque);
        
        // Si alguien más lo rompió o ya es aire, terminamos con éxito
        if (!bloque_minar || bloque_minar.name === 'air') {
            console.log("El bloque se destruyo");
            roto = true;
            break;
        }

        // bot.canDigBlock() evalúa automáticamente si la distancia es menor a 4.5 bloques 
        // y si la línea de visión está libre.
        if (!bot.canDigBlock(bloque_minar)) {
            console.log("Bloque fuera de alcance o bloqueado. Esperando ...");

            await new Promise(resolve => setTimeout(resolve, 20));
            
            // Reevaluamos después de los 2 segundos
            bloque_minar = bot.blockAt(cords_bloque); // Refrescamos por si cambió
            if (!bot.canDigBlock(bloque_minar)) {
                console.log("Cancelación mineria por inalcanzable");
                break; // Salimos del bucle (Se rinde)
            } else {
                console.log("Objetivo recuperado. Retomando el picado.");
            }
        }

        try {
            // Intentamos ejecutar el picado
            await bot.dig(bloque_minar);
            console.log('Bloque destruido por el bot.');
            roto = true; // El bucle termina exitosamente
            
        } catch (err) {
            // Si llegamos aquí, significa que el bot RECIBIÓ KNOCKBACK o interrupción.
            // A diferencia de antes, ahora no nos rendimos. Solo lo reportamos.
            console.log(`💥 [MINERÍA] Interrupción táctica: ${err.message}. Reevaluando instantáneamente...`);
            
            // El 'while' volverá a girar de inmediato. Si el bot no fue empujado
            // demasiado lejos, volverá a ejecutar bot.dig() en el siguiente milisegundo.
            await new Promise(resolve => setTimeout(resolve, 50)); // Micro-pausa para evitar spam de red
        }
    }
}
*/


// Mineria realista como jugador 
async function picar(cords_bloque, bot, mirar = true) {
    await equipar_mejor_herramienta(cords_bloque, bot);

    let bloque = bot.blockAt(cords_bloque);
    if (!bloque || bloque.name === 'air') return;

    console.log(`[MINERÍA] Rompiendo: ${bloque.name}`);

    while (true) {
        bloque = bot.blockAt(cords_bloque);
        if (!bloque || bloque.name === 'air') {
            console.log('[MINERÍA] Completado.');
            return;
        }

        const distancia = bloque.position.offset(0.5, 0.5, 0.5)
            .distanceTo(bot.entity.position.offset(0, 1.65, 0));
        if (distancia > 5.1) {
            await new Promise(r => setTimeout(r, 100));
            continue;
        }

        const ojos    = bot.entity.position.offset(0, bot.entity.eyeHeight, 0);
        const objetivo = bloque.position.offset(0.5, 0.5, 0.5);
        const dir     = objetivo.minus(ojos).normalize();
        const impacto = bot.world.raycast(ojos, dir, 5.1);

        if (impacto) {
            const p = impacto.position;
            const esObjetivo = p.x === bloque.position.x &&
                               p.y === bloque.position.y &&
                               p.z === bloque.position.z;
            if (!esObjetivo) {
                await new Promise(r => setTimeout(r, 100));
                continue;
            }
        }

        // ← Solo mira si se lo pedimos. En rushear, la mirada la controla mirar_cara_continuo
        if (mirar) {
            const esValla = bloque.name.includes('fence');
            await bot.lookAt(bloque.position.offset(0.5, esValla ? 0.75 : 0.5, 0.5), true);
        }

        try {
            await bot.dig(bloque);
        } catch {
            await new Promise(r => setTimeout(r, 50));
        }
    }

    
}










module.exports = {
    prepararBotParaSimulacion,
    picar,
    equipar_mejor_herramienta
};