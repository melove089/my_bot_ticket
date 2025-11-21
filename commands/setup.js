import { EmbedBuilder } from 'discord.js';
import { readConfig, writeConfig } from '../utils/database.js';

export default {
  name: 'setup',
  description: 'إعداد نظام التذاكر',
  async execute(message, args) {
    if (!message.member.permissions.has('Administrator')) {
      return message.reply('❌ هذا الأمر متاح فقط للأدمنستريتور!');
    }

    const action = args[0]?.toLowerCase();

    if (action === 'category') {
      const categoryId = args[1];
      if (!categoryId) {
        return message.reply('❌ الاستخدام: `!setup category <category_id>`');
      }

      try {
        const category = await message.guild.channels.fetch(categoryId);
        if (category.type !== 4) {
          return message.reply('❌ يجب أن يكون ID لفئة (Category)!');
        }

        const config = readConfig();
        config.ticketCategoryId = categoryId;
        writeConfig(config);

        const embed = new EmbedBuilder()
          .setColor('#00ff00')
          .setDescription(`✅ تم تعيين الفئة: **${category.name}**`)
          .setTimestamp();

        return message.reply({ embeds: [embed] });
      } catch (error) {
        return message.reply('❌ فئة غير موجودة!');
      }
    }

    if (action === 'channel') {
      const channelId = args[1];
      if (!channelId) {
        return message.reply('❌ الاستخدام: `!setup channel <channel_id>`');
      }

      try {
        const channel = await message.guild.channels.fetch(channelId);
        
        const config = readConfig();
        config.ticketChannelId = channelId;
        writeConfig(config);

        const embed = new EmbedBuilder()
          .setColor('#00ff00')
          .setDescription(`✅ تم تعيين قناة التذاكر: ${channel}`)
          .setTimestamp();

        return message.reply({ embeds: [embed] });
      } catch (error) {
        return message.reply('❌ قناة غير موجودة!');
      }
    }

    const embed = new EmbedBuilder()
      .setColor('#0099ff')
      .setTitle('⚙️ إعداد نظام التذاكر')
      .setDescription(
        '**!setup category <category_id>** - تعيين الفئة التي سيتم إنشاء التذاكر فيها\n' +
        '**!setup channel <channel_id>** - تعيين قناة عرض لوحة التذاكر\n\n' +
        '**لمعرفة ID القناة/الفئة:** قم بتفعيل Developer Mode ثم انقر بزر الماوس الأيمن'
      )
      .setFooter({ text: 'نظام التذاكر' });

    await message.reply({ embeds: [embed] });
  },
};
