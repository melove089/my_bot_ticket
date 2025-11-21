import { EmbedBuilder } from 'discord.js';
import { readProducts } from '../utils/database.js';
import { hasCommandPermission } from '../utils/permissions.js';

export default {
  name: 'products',
  description: 'عرض جميع المنتجات',
  async execute(message) {
    if (!hasCommandPermission(message.member)) {
      return message.reply('❌ ليس لديك صلاحية لاستخدام هذا الأمر!');
    }

    const products = readProducts();

    if (products.length === 0) {
      return message.reply('❌ لا توجد منتجات! استخدم `!addproduct` لإضافة منتج.');
    }

    const embed = new EmbedBuilder()
      .setColor('#0099ff')
      .setTitle('📦 قائمة المنتجات')
      .setDescription(products.map((p, i) => 
        `**${i + 1}.** ${p.emoji} **${p.name}**\n${p.description}`
      ).join('\n\n'))
      .setFooter({ text: `إجمالي المنتجات: ${products.length}` })
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  },
};
