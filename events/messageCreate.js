export default {
  name: 'messageCreate',
  async execute(message, client) {
    if (message.author.bot) return;
    if (!message.content.startsWith('!')) return;

    const args = message.content.slice(1).trim().split(/ +/);
    const commandName = args.shift().toLowerCase();

    const command = client.commands.get(commandName);

    if (!command) return;

    try {
      await command.execute(message, args, client);
    } catch (error) {
      console.error(`خطأ في تنفيذ الأمر ${commandName}:`, error);
      await message.reply('❌ حدث خطأ أثناء تنفيذ هذا الأمر!').catch(() => {});
    }
  },
};
