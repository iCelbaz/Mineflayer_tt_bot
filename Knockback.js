// modules/knockback.js
// Aplica knockback real del servidor al bot en 1.8.9
// Uso: require('./modules/knockback').init(bot)
const movimiento = ('/Movimiento.js')


function init(bot) {

    // Registrar listeners al spawnar (y RE-registrar tras cada muerte/respawn)
    function attachListeners() {

        // Interceptar paquete de velocidad del servidor
        // En 1.8 el campo es packet.velocity.{x,y,z} (vec3i16)
        bot._client.on('entity_velocity', onEntityVelocity);

        bot.on('entityHurt', onEntityHurt);
        bot.on('death', onDeath);
    }

    function onEntityVelocity(packet) {
        if (packet.entityId !== bot.entity.id) return;

        const vel = packet.velocity;
        if (!vel) return;

        bot.entity.velocity.x = vel.x / 8000;
        bot.entity.velocity.y = vel.y / 8000;
        bot.entity.velocity.z = vel.z / 8000;

        console.log(`[Knockback] x:${bot.entity.velocity.x.toFixed(3)} y:${bot.entity.velocity.y.toFixed(3)} z:${bot.entity.velocity.z.toFixed(3)}`);
    }

    function onEntityHurt(entity) {
        if (entity !== bot.entity) return;
        console.log(`[Daño] HP restante: ${bot.health}`);
    }

    function onDeath() {
        console.log('[Muerte] Bot murió. Esperando respawn...');

        // Remover listeners del _client para no duplicarlos tras respawn
        // Los listeners de bot (entityHurt, death) se limpian solos con .once('spawn')
        bot._client.removeListener('entity_velocity', onEntityVelocity);

        // Re-registrar cuando vuelva a spawnear
        bot.once('spawn', () => {
            console.log('[Respawn] Bot respawneó. Reactivando knockback...');
            bot._client.on('entity_velocity', onEntityVelocity);
        });
    }




    
    // Primer spawn
    bot.once('spawn', () => {
        console.log('[Knockback] Módulo activo.');
        attachListeners();
    });


    
}
/*


Equipar mejor herramienta en base a bloque identificado

1. Summary
bot.tool.equipForBlock(block: Block, options?: MiningEquipOptions, cb?: (err?: Error) => void): Promise<void>

Can be used to instruct the bot to equip the best tool for mining the target block. Tools that are faster are considered better.

Options:

requireHarvest: boolean

If true, only tools that can harvest the item are considered. 
(I.e. requires iron pickaxe to mine diamond ore) If bot does not have a tool in it's inventory that can harvest the target block, an error is thrown.
  

 */


module.exports = { init };