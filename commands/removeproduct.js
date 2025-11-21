import { EmbedBuilder } from 'discord.js';
import { readProducts, writeProducts } from '../utils/database.js';
import { hasCommandPermission } from '../utils/permissions.js';

export default {
  name: 'removeproduct',
  description: 'حذف منتج من القائمة',
  async execute(message, args) {
    if (!hasCommandPermission(message.member)) {
      return message.reply('❌ ليس لديك صلاحية لاستخدام هذا الأمر!');
    }

    const products = readProducts();

    if (products.length === 0) {
      return message.reply('❌ لا توجد منتجات لحذفها!');
    }

    const productList = products.map((p, i) => `**${i + 1}.** ${p.emoji} ${p.name}`).join('\n');

    const embed = new EmbedBuilder()
      .setColor('#ff0000')
      .setTitle('🗑️ حذف منتج')
      .setDescription(`${productList}\n\nأرسل رقم المنتج الذي تريد حذفه:`)
      .setFooter({ text: 'لديك 30 ثانية للرد' });

    await message.reply({ embeds: [embed] });

    const filter = m => m.author.id === message.author.id && !isNaN(m.content);
    const collected = await message.channel.awaitMessages({ filter, max: 1, time: 30000 });

    if (!collected.size) {
      return message.channel.send('⏰ انتهى الوقت!');
    }

    const index = parseInt(collected.first().content) - 1;

    if (index < 0 || index >= products.length) {
      return message.channel.send('❌ رقم غير صحيح!');
    }

    const removedProduct = products.splice(index, 1)[0];
    writeProducts(products);

    const successEmbed = new EmbedBuilder()
      .setColor('#00ff00')
      .setTitle('✅ تم حذف المنتج بنجاح!')
      .setDescription(`تم حذف: ${removedProduct.emoji} **${removedProduct.name}**`)
      .setTimestamp();

    await message.channel.send({ embeds: [successEmbed] });
  },
};
