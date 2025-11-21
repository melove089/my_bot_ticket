import { AttachmentBuilder } from 'discord.js';
import archiver from 'archiver';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { hasCommandPermission } from '../utils/permissions.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default {
  name: 'givesource',
  description: 'الحصول على السورس الكامل',
  async execute(message) {
    if (!hasCommandPermission(message.member)) {
      return message.reply('❌ ليس لديك صلاحية لاستخدام هذا الأمر!');
    }

    const statusMsg = await message.reply('⏳ جاري تجهيز ملف السورس...');

    try {
      const tempDir = join(__dirname, '..', 'temp');
      if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
      }

      const outputPath = join(tempDir, `discord-ticket-bot-${Date.now()}.zip`);
      const output = fs.createWriteStream(outputPath);
      const archive = archiver('zip', { zlib: { level: 9 } });

      archive.pipe(output);

      const rootDir = join(__dirname, '..');
      const filesToInclude = [
        'index.js',
        'package.json',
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
        name: 'discord-ticket-bot.zip',
        description: 'سورس بوت التذاكر الكامل'
      });

      await statusMsg.edit('✅ تم تجهيز الملف بنجاح!');
      await message.channel.send({
        content: '📦 **إليك السورس الكامل للبوت!**\n\n' +
                 '**نصائح مهمة:**\n' +
                 '• تأكد من قراءة ملف README.md للحصول على التعليمات الكاملة\n' +
                 '• لا تنسى إضافة التوكن في متغيرات البيئة\n' +
                 '• قم بتعديل ملف config.json حسب احتياجاتك\n' +
                 '• استخدم `npm install` لتثبيت المكتبات المطلوبة\n' +
                 '• استخدم `node index.js` لتشغيل البوت\n\n' +
                 '**بالتوفيق! 💙**',
        files: [attachment]
      });

      fs.unlinkSync(outputPath);

    } catch (error) {
      console.error('خطأ في إنشاء ملف ZIP:', error);
      await statusMsg.edit('❌ حدث خطأ أثناء تجهيز الملف! حاول مرة أخرى.');
    }
  },
};
