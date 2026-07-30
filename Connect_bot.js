const mineflayer = require('mineflayer');
const knockback  = require('./Knockback');

const bot = mineflayer.createBot({
    host:     'localhost',
    port:     '62726',
    username: 'SoyGreen',
    version:  '1.8.9'
});

// Módulo de knockback — activo siempre, sobrevive a muertes
knockback.init(bot);

// Aquí irá tu lógica de inventario, bloques, etc.
bot.once('spawn', () => {
    console.log('[Bot] Listo.');
    // lógica futura...
});

bot.on('error', err => console.error('[Error]', err));