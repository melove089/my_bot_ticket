import { EmbedBuilder } from 'discord.js';
import { readConfig, writeConfig } from '../utils/database.js';

export default {
  name: 'addrole',
  description: 'إضافة/إزالة رتبة من صلاحيات استلام التذاكر',
  async execute(message, args) {
    if (!message.member.permissions.has('Administrator')) {
      return message.reply('❌ هذا الأمر متاح فقط للأدمنستريتور!');
    }

    const roleId = args[0]?.replace(/[<@&>]/g, '');

    if (!roleId) {
      return message.reply('❌ الاستخدام: `!addrole <@role>` أو `!addrole <role_id>`');
    }

    const role = message.guild.roles.cache.get(roleId);
    if (!role) {
      return message.reply('❌ الرتبة غير موجودة!');
    }

    const config = readConfig();

    if (config.adminRoles.includes(roleId)) {
      config.adminRoles = config.adminRoles.filter(r => r !== roleId);
      writeConfig(config);

      const embed = new EmbedBuilder()
        .setColor('#ff0000')
        .setDescription(`🗑️ تم إزالة ${role} من صلاحيات استلام التذاكر!`)
        .setTimestamp();

      return message.reply({ embeds: [embed] });
    } else {
      config.adminRoles.push(roleId);
      writeConfig(config);

      const embed = new EmbedBuilder()
        .setColor('#00ff00')
        .setDescription(`✅ تم إضافة ${role} لصلاحيات استلام التذاكر!\n\nالآن أعضاء هذه الرتبة يمكنهم استلام وإغلاق التذاكر.`)
        .setTimestamp();

      return message.reply({ embeds: [embed] });
    }
  },
};
