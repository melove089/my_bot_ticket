import { EmbedBuilder } from 'discord.js';
import { readConfig, writeConfig } from '../utils/database.js';

export default {
  name: 'role',
  description: 'إدارة صلاحيات استخدام الأوامر',
  async execute(message, args) {
    if (!message.member.permissions.has('Administrator')) {
      return message.reply('❌ هذا الأمر متاح فقط للأدمنستريتور!');
    }

    const action = args[0]?.toLowerCase();

    if (action === 'use') {
      const roleId = args[1]?.replace(/[<@&>]/g, '');

      if (!roleId) {
        return message.reply('❌ الاستخدام: `!role use <@role>` أو `!role use <role_id>`');
      }

      const role = message.guild.roles.cache.get(roleId);
      if (!role) {
        return message.reply('❌ الرتبة غير موجودة!');
      }

      const config = readConfig();

      if (config.commandRoles.includes(roleId)) {
        config.commandRoles = config.commandRoles.filter(r => r !== roleId);
        writeConfig(config);

        const embed = new EmbedBuilder()
          .setColor('#ff0000')
          .setDescription(`🗑️ تم إزالة ${role} من صلاحيات استخدام الأوامر!`)
          .setTimestamp();

        return message.reply({ embeds: [embed] });
      } else {
        config.commandRoles.push(roleId);
        writeConfig(config);

        const embed = new EmbedBuilder()
          .setColor('#00ff00')
          .setDescription(`✅ تم إضافة ${role} لصلاحيات استخدام الأوامر!`)
          .setTimestamp();

        return message.reply({ embeds: [embed] });
      }
    }

    if (action === 'list') {
      const config = readConfig();

      const embed = new EmbedBuilder()
        .setColor('#0099ff')
        .setTitle('📋 قائمة الصلاحيات')
        .addFields(
          {
            name: '👥 الرتب المسموح لها باستخدام الأوامر',
            value: config.commandRoles.length > 0
              ? config.commandRoles.map(r => `<@&${r}>`).join('\n')
              : 'الجميع (لم يتم تحديد رتب)',
            inline: false
          },
          {
            name: '👮 الرتب المسموح لها باستلام التذاكر',
            value: config.adminRoles.length > 0
              ? config.adminRoles.map(r => `<@&${r}>`).join('\n')
              : 'لا يوجد (استخدم !addrole)',
            inline: false
          }
        )
        .setTimestamp();

      return message.reply({ embeds: [embed] });
    }

    const embed = new EmbedBuilder()
      .setColor('#0099ff')
      .setTitle('ℹ️ استخدام أمر الصلاحيات')
      .setDescription(
        '**!role use <@role>** - إضافة/إزالة رتبة من صلاحيات استخدام الأوامر\n' +
        '**!role list** - عرض جميع الصلاحيات الحالية'
      );

    await message.reply({ embeds: [embed] });
  },
};
