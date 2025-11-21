import { EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, StringSelectMenuOptionBuilder } from 'discord.js';
import { readProducts, readConfig } from '../utils/database.js';
import { hasCommandPermission } from '../utils/permissions.js';

export default {
  name: 'panel',
  description: 'إنشاء لوحة التذاكر',
  async execute(message) {
    if (!hasCommandPermission(message.member)) {
      return message.reply('❌ ليس لديك صلاحية لاستخدام هذا الأمر!');
    }

    const products = readProducts();

    if (products.length === 0) {
      return message.reply('❌ لا توجد منتجات! استخدم `!addproduct` لإضافة منتج أولاً.');
    }

    const config = readConfig();

    if (!config.ticketCategoryId) {
      return message.reply('❌ لم يتم تعيين الفئة! استخدم `!setup category <category_id>` أولاً.');
    }

    const embed = new EmbedBuilder()
      .setColor(config.embedColor)
      .setTitle('🎫 نظام التذاكر')
      .setDescription('اختر نوع التذكرة من القائمة أدناه')
      .setTimestamp();

    const options = products.map(p => {
      const option = new StringSelectMenuOptionBuilder()
        .setLabel(p.name)
        .setDescription(p.description.substring(0, 100))
        .setValue(p.id);
      
      const customEmojiMatch = p.emoji.match(/<a?:(\w+):(\d+)>/);
      if (customEmojiMatch) {
        option.setEmoji({ id: customEmojiMatch[2], name: customEmojiMatch[1] });
      } else if (p.emoji && p.emoji.length <= 4) {
        option.setEmoji(p.emoji);
      }
      
      return option;
    });

    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId('ticket_category')
      .setPlaceholder('اختر نوع التذكرة')
      .addOptions(options);

    const row = new ActionRowBuilder().addComponents(selectMenu);

    await message.channel.send({ embeds: [embed], components: [row] });
    
    await message.delete().catch(() => {});
  },
};
