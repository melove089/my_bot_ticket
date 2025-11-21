import { EmbedBuilder } from 'discord.js';
import { readProducts, writeProducts } from '../utils/database.js';
import { hasCommandPermission } from '../utils/permissions.js';

export default {
  name: 'addproduct',
  description: 'إضافة منتج جديد للتذاكر',
  async execute(message, args) {
    if (!hasCommandPermission(message.member)) {
      return message.reply('❌ ليس لديك صلاحية لاستخدام هذا الأمر!');
    }

    const embed = new EmbedBuilder()
      .setColor('#0099ff')
      .setTitle('📝 إضافة منتج جديد')
      .setDescription('أرسل اسم المنتج (مثال: دعم فني)')
      .setFooter({ text: 'لديك 60 ثانية للرد' });

    await message.reply({ embeds: [embed] });

    const filter = m => m.author.id === message.author.id;
    const collector = message.channel.createMessageCollector({ filter, time: 60000, max: 3 });

    let productData = {};
    let step = 1;

    collector.on('collect', async (m) => {
      if (step === 1) {
        productData.name = m.content;
        embed.setDescription('✅ تم حفظ الاسم!\n\nأرسل الإيموجي أو ID الإيموجي أو رابط الإيموجي (مثال: 🎫 أو <:emoji:123456789>)');
        await m.reply({ embeds: [embed] });
        step++;
      } else if (step === 2) {
        productData.emoji = m.content;
        embed.setDescription('✅ تم حفظ الإيموجي!\n\nأرسل وصف المنتج (مثال: للحصول على دعم فني سريع)');
        await m.reply({ embeds: [embed] });
        step++;
      } else if (step === 3) {
        productData.description = m.content;
        
        const products = readProducts();
        const newProduct = {
          id: `product_${Date.now()}`,
          ...productData,
          createdAt: Date.now()
        };
        
        products.push(newProduct);
        writeProducts(products);

        const successEmbed = new EmbedBuilder()
          .setColor('#00ff00')
          .setTitle('✅ تم إضافة المنتج بنجاح!')
          .addFields(
            { name: 'الاسم', value: newProduct.name, inline: true },
            { name: 'الإيموجي', value: newProduct.emoji, inline: true },
            { name: 'الوصف', value: newProduct.description }
          )
          .setTimestamp();

        await m.reply({ embeds: [successEmbed] });
        collector.stop();
      }
    });

    collector.on('end', (collected, reason) => {
      if (reason === 'time') {
        message.channel.send('⏰ انتهى الوقت! يرجى المحاولة مرة أخرى باستخدام `!addproduct`');
      }
    });
  },
};
