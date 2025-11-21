import { EmbedBuilder } from 'discord.js';
import { runDiagnostics } from '../utils/maintenance.js';
import { ensureProductsInitialized } from '../utils/database.js';

export default {
  name: 'repair',
  description: 'فحص وإصلاح أخطاء البوت تلقائياً',
  async execute(message) {
    if (!message.guild) {
      return message.reply('❌ هذا الأمر يعمل فقط داخل السيرفر!');
    }

    if (!message.member.permissions.has('Administrator')) {
      return message.reply('❌ هذا الأمر متاح فقط للأدمنستريتور!');
    }

    const statusMsg = await message.reply('🔧 جاري فحص البوت وإصلاح الأخطاء...');

    try {
      const diagnostics = await runDiagnostics(message.guild);

      ensureProductsInitialized();

      const embed = new EmbedBuilder()
        .setTitle('🔧 تقرير الإصلاح التلقائي')
        .setTimestamp();

      if (diagnostics.status === 'healthy') {
        embed.setColor('#00ff00');
        embed.setDescription('✅ **البوت يعمل بشكل ممتاز!**\n\nلم يتم العثور على أي مشاكل.');
      } else {
        embed.setColor('#ffaa00');
        embed.setDescription(`🔧 **تم فحص وإصلاح البوت بنجاح!**\n\n**المشاكل المكتشفة:** ${diagnostics.issuesFound}\n**الإصلاحات المطبقة:** ${diagnostics.fixesApplied}`);

        if (diagnostics.issues.length > 0) {
          embed.addFields({
            name: '⚠️ المشاكل المكتشفة',
            value: diagnostics.issues.map((issue, i) => `${i + 1}. ${issue}`).join('\n').substring(0, 1024),
            inline: false
          });
        }

        if (diagnostics.fixes.length > 0) {
          embed.addFields({
            name: '✅ الإصلاحات المطبقة',
            value: diagnostics.fixes.map((fix, i) => `${i + 1}. ${fix}`).join('\n').substring(0, 1024),
            inline: false
          });
        }
      }

      embed.setFooter({ text: 'نظام الصيانة التلقائي' });

      await statusMsg.edit({ content: null, embeds: [embed] });

    } catch (error) {
      console.error('خطأ في عملية الإصلاح:', error);
      
      const errorEmbed = new EmbedBuilder()
        .setColor('#ff0000')
        .setTitle('❌ خطأ في عملية الإصلاح')
        .setDescription(`حدث خطأ أثناء محاولة إصلاح البوت:\n\`\`\`${error.message}\`\`\``)
        .setFooter({ text: 'يرجى المحاولة مرة أخرى أو التواصل مع المطور' })
        .setTimestamp();

      await statusMsg.edit({ content: null, embeds: [errorEmbed] });
    }
  },
};
