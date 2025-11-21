import { ensureProductsInitialized } from '../utils/database.js';

export default {
  name: 'clientReady',
  once: true,
  execute(client) {
    console.log(`✅ تم تسجيل الدخول بنجاح: ${client.user.tag}`);
    console.log(`🤖 البوت جاهز في ${client.guilds.cache.size} سيرفر`);
    
    ensureProductsInitialized();
    
    client.user.setActivity('نظام التذاكر 🎫', { type: 'WATCHING' });
    console.log('🚀 نظام التذاكر جاهز للاستخدام!');
  },
};
