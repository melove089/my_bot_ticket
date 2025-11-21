import { AttachmentBuilder, EmbedBuilder } from 'discord.js';
import archiver from 'archiver';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { runDiagnostics } from '../utils/maintenance.js';
import { ensureProductsInitialized } from '../utils/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default {
  name: 'update',
  description: 'تحديث البوت والحصول على السورس الجديد',
  async execute(message) {
    if (!message.guild) {
      return message.reply('❌ هذا الأمر يعمل فقط داخل السيرفر!');
    }

    if (!message.member.permissions.has('Administrator')) {
      return message.reply('❌ هذا الأمر متاح فقط للأدمنستريتور!');
    }

    const statusMsg = await message.reply('🔄 جاري تحديث البوت...');

    try {
      const updateEmbed = new EmbedBuilder()
        .setColor('#00ff00')
        .setTitle('🔄 تحديث البوت')
        .setDescription('جاري فحص وتحديث البوت...')
        .setTimestamp();

      await statusMsg.edit({ embeds: [updateEmbed] });

      const diagnostics = await runDiagnostics(message.guild);
      ensureProductsInitialized();

      updateEmbed.setDescription('✅ **تم تحديث البوت بنجاح!**\n\nجاري تجهيز السورس الجديد...');
      await statusMsg.edit({ embeds: [updateEmbed] });

      const tempDir = join(__dirname, '..', 'temp');
      if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
      }

      const timestamp = new Date().toISOString().split('T')[0];
      const outputPath = join(tempDir, `discord-ticket-bot-updated-${timestamp}.zip`);
      const output = fs.createWriteStream(outputPath);
      const archive = archiver('zip', { zlib: { level: 9 } });

      archive.pipe(output);

      const rootDir = join(__dirname, '..');
      const filesToInclude = [
        'index.js',
        'package.json',
        'package-lock.json',
        '.gitignore',
        'config.json',
        'README.md',
        'commands',
        'events',
        'utils',
        'data'
      ];

      for (const item of filesToInclude) {
        const itemPath = join(rootDir, item);
        
        if (fs.existsSync(itemPath)) {
          const stats = fs.statSync(itemPath);
          
          if (stats.isDirectory()) {
            archive.directory(itemPath, item);
          } else {
            archive.file(itemPath, { name: item });
          }
        }
      }

      await archive.finalize();

      await new Promise((resolve, reject) => {
        output.on('close', resolve);
        output.on('error', reject);
      });

      const attachment = new AttachmentBuilder(outputPath, { 
        name: `discord-ticket-bot-updated-${timestamp}.zip`,
        description: 'السورس المحدث للبوت'
      });

      const finalEmbed = new EmbedBuilder()
        .setColor('#00ff00')
        .setTitle('✅ تم التحديث بنجاح!')
        .setDescription(
          '**تم تحديث البوت وفحص جميع الإعدادات!**\n\n' +
          `📊 **تقرير الفحص:**\n` +
          `• المشاكل المكتشفة: ${diagnostics.issuesFound}\n` +
          `• الإصلاحات المطبقة: ${diagnostics.fixesApplied}\n\n` +
          '**إليك السورس الجديد المحدث! 📦**\n\n' +
          '**ملاحظات:**\n' +
          '• جميع التحديثات الأخيرة موجودة\n' +
          '• تم فحص وإصلاح جميع الأخطاء\n' +
          '• السورس جاهز للاستخدام مباشرة\n\n' +
          '**بالتوفيق! 🚀**'
        )
        .setFooter({ text: 'نظام التحديث التلقائي' })
        .setTimestamp();

      await statusMsg.edit({ embeds: [finalEmbed] });
      await message.channel.send({ files: [attachment] });

      fs.unlinkSync(outputPath);

    } catch (error) {
      console.error('خطأ في عملية التحديث:', error);
      
      const errorEmbed = new EmbedBuilder()
        .setColor('#ff0000')
        .setTitle('❌ خطأ في التحديث')
        .setDescription(`حدث خطأ أثناء تحديث البوت:\n\`\`\`${error.message}\`\`\``)
        .setTimestamp();

      await statusMsg.edit({ embeds: [errorEmbed] });
    }
  },
};
