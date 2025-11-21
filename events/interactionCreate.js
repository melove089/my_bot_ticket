import { PermissionFlagsBits, ChannelType, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } from 'discord.js';
import { readProducts, readTickets, writeTickets, readConfig } from '../utils/database.js';
import { hasAdminPermission } from '../utils/permissions.js';

export default {
  name: 'interactionCreate',
  async execute(interaction, client) {
    if (!interaction.isButton() && !interaction.isStringSelectMenu()) return;

    const config = readConfig();

    if (interaction.isStringSelectMenu() && interaction.customId === 'ticket_category') {
      const selectedProduct = interaction.values[0];
      const products = readProducts();
      const product = products.find(p => p.id === selectedProduct);

      if (!product) {
        return interaction.reply({ content: '❌ المنتج غير موجود!', ephemeral: true });
      }

      const tickets = readTickets();
      const userTickets = Object.values(tickets).filter(t => t.userId === interaction.user.id && !t.closed);

      if (userTickets.length >= 1) {
        return interaction.reply({
          content: '❌ لديك تذكرة مفتوحة بالفعل! يرجى إغلاقها أولاً قبل فتح تذكرة جديدة.',
          ephemeral: true
        });
      }

      await interaction.deferReply({ ephemeral: true });

      try {
        const category = await interaction.guild.channels.fetch(config.ticketCategoryId);
        
        const channelName = `${product.name.toLowerCase().replace(/\s+/g, '-')}-${interaction.user.username}`;
        
        const ticketChannel = await interaction.guild.channels.create({
          name: channelName,
          type: ChannelType.GuildText,
          parent: category,
          permissionOverwrites: [
            {
              id: interaction.guild.id,
              deny: [PermissionFlagsBits.ViewChannel],
            },
            {
              id: interaction.user.id,
              allow: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.SendMessages,
                PermissionFlagsBits.ReadMessageHistory,
              ],
            },
            ...config.adminRoles.map(roleId => ({
              id: roleId,
              allow: [
                PermissionFlagsBits.ViewChannel,
                PermissionFlagsBits.SendMessages,
                PermissionFlagsBits.ReadMessageHistory,
              ],
            })),
          ],
        });

        const embed = new EmbedBuilder()
          .setColor(config.embedColor)
          .setTitle(`${product.emoji} ${product.name}`)
          .setDescription(`**حياك الله يا** ${interaction.user}\n\n${product.description}\n\n**اكتب الي تحتاجه بالضبط وراح نساعدك في أقرب وقت! 💙**`)
          .setFooter({ text: 'نظام التذاكر' })
          .setTimestamp();

        const row = new ActionRowBuilder()
          .addComponents(
            new ButtonBuilder()
              .setCustomId('claim_ticket')
              .setLabel('استلام التذكرة')
              .setEmoji('✋')
              .setStyle(ButtonStyle.Primary),
            new ButtonBuilder()
              .setCustomId('close_ticket')
              .setLabel('إغلاق التذكرة')
              .setEmoji('🔒')
              .setStyle(ButtonStyle.Danger)
          );

        await ticketChannel.send({ embeds: [embed], components: [row] });

        tickets[ticketChannel.id] = {
          userId: interaction.user.id,
          channelId: ticketChannel.id,
          productId: product.id,
          productName: product.name,
          claimed: false,
          claimedBy: null,
          closed: false,
          createdAt: Date.now()
        };

        writeTickets(tickets);

        await interaction.editReply({
          content: `✅ تم فتح تذكرتك بنجاح في ${ticketChannel}`,
        });

      } catch (error) {
        console.error('خطأ في إنشاء التذكرة:', error);
        await interaction.editReply({
          content: '❌ حدث خطأ أثناء إنشاء التذكرة! تأكد من إعدادات البوت.',
        });
      }
    }

    if (interaction.customId === 'claim_ticket') {
      const tickets = readTickets();
      const ticket = tickets[interaction.channel.id];

      if (!ticket) {
        return interaction.reply({ content: '❌ هذه التذكرة غير موجودة في النظام!', ephemeral: true });
      }

      if (ticket.userId === interaction.user.id) {
        return interaction.reply({ content: '❌ لا يمكنك استلام تذكرتك الخاصة!', ephemeral: true });
      }

      if (!hasAdminPermission(interaction.member)) {
        return interaction.reply({ content: '❌ ليس لديك صلاحية لاستلام التذاكر!', ephemeral: true });
      }

      if (ticket.claimed) {
        return interaction.reply({
          content: `❌ تم استلام هذه التذكرة بالفعل بواسطة <@${ticket.claimedBy}>`,
          ephemeral: true
        });
      }

      ticket.claimed = true;
      ticket.claimedBy = interaction.user.id;
      writeTickets(tickets);

      const embed = new EmbedBuilder()
        .setColor('#00ff00')
        .setDescription(`✅ **تم استلام التذكرة من قبل:** ${interaction.user}\n\nسيتم الرد عليك في أقرب وقت!`)
        .setTimestamp();

      await interaction.reply({ embeds: [embed] });
    }

    if (interaction.customId === 'close_ticket') {
      const tickets = readTickets();
      const ticket = tickets[interaction.channel.id];

      if (!ticket) {
        return interaction.reply({ content: '❌ هذه التذكرة غير موجودة في النظام!', ephemeral: true });
      }

      const isOwner = ticket.userId === interaction.user.id;
      const isAdmin = hasAdminPermission(interaction.member);

      if (!isOwner && !isAdmin) {
        return interaction.reply({ content: '❌ ليس لديك صلاحية لإغلاق هذه التذكرة!', ephemeral: true });
      }

      await interaction.reply({ content: '🔒 جاري إغلاق التذكرة...' });

      ticket.closed = true;
      ticket.closedBy = interaction.user.id;
      ticket.closedAt = Date.now();
      writeTickets(tickets);

      setTimeout(async () => {
        try {
          await interaction.channel.delete();
        } catch (error) {
          console.error('خطأ في حذف القناة:', error);
        }
      }, 3000);
    }
  },
};
