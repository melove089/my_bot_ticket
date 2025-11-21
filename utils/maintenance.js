import fs from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { readConfig, writeConfig, readProducts, writeProducts, readTickets, writeTickets } from './database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

function createBackup(filePath) {
  try {
    if (fs.existsSync(filePath)) {
      const backupPath = `${filePath}.backup`;
      fs.copyFileSync(filePath, backupPath);
      return backupPath;
    }
  } catch (error) {
    console.error('خطأ في إنشاء النسخة الاحتياطية:', error.message);
  }
  return null;
}

function isNotFoundError(error) {
  return error.code === 10003 || error.code === 10004 || error.code === 10008 || error.code === 10011;
}

export async function runDiagnostics(guild) {
  const issues = [];
  const fixes = [];

  try {
    const configPath = join(__dirname, '..', 'config.json');
    const config = readConfig();

    if (!config.embedColor || !/^#[0-9A-F]{6}$/i.test(config.embedColor)) {
      issues.push('لون Embed غير صحيح');
      const configPath = join(__dirname, '..', 'config.json');
      createBackup(configPath);
      config.embedColor = '#0099ff';
      writeConfig(config);
      fixes.push('تم إصلاح لون Embed إلى القيمة الافتراضية');
    }

    if (config.ticketCategoryId) {
      try {
        const category = await guild.channels.fetch(config.ticketCategoryId);
        if (!category || category.type !== 4) {
          issues.push('فئة التذاكر غير موجودة أو غير صحيحة');
          fixes.push('يرجى إعادة تعيين الفئة باستخدام !setup category');
        }
      } catch (error) {
        issues.push('لا يمكن الوصول إلى فئة التذاكر');
        fixes.push('يرجى إعادة تعيين الفئة باستخدام !setup category');
      }
    } else {
      issues.push('لم يتم تعيين فئة التذاكر');
    }

    if (config.ticketChannelId) {
      try {
        await guild.channels.fetch(config.ticketChannelId);
      } catch (error) {
        issues.push('قناة لوحة التذاكر غير موجودة');
        fixes.push('يرجى إعادة تعيين القناة باستخدام !setup channel');
      }
    }

    const invalidAdminRoles = [];
    for (const roleId of config.adminRoles) {
      try {
        await guild.roles.fetch(roleId);
      } catch (error) {
        if (isNotFoundError(error)) {
          issues.push(`رتبة الأدمن ${roleId} غير موجودة`);
          invalidAdminRoles.push(roleId);
        } else {
          issues.push(`خطأ مؤقت في التحقق من رتبة الأدمن ${roleId}`);
        }
      }
    }

    if (invalidAdminRoles.length > 0) {
      const configPath = join(__dirname, '..', 'config.json');
      createBackup(configPath);
      config.adminRoles = config.adminRoles.filter(r => !invalidAdminRoles.includes(r));
      writeConfig(config);
      fixes.push(`تم إزالة ${invalidAdminRoles.length} رتبة أدمن غير موجودة`);
    }

    const invalidCommandRoles = [];
    for (const roleId of config.commandRoles) {
      try {
        await guild.roles.fetch(roleId);
      } catch (error) {
        if (isNotFoundError(error)) {
          issues.push(`رتبة الأوامر ${roleId} غير موجودة`);
          invalidCommandRoles.push(roleId);
        } else {
          issues.push(`خطأ مؤقت في التحقق من رتبة الأوامر ${roleId}`);
        }
      }
    }

    if (invalidCommandRoles.length > 0) {
      const configPath = join(__dirname, '..', 'config.json');
      createBackup(configPath);
      config.commandRoles = config.commandRoles.filter(r => !invalidCommandRoles.includes(r));
      writeConfig(config);
      fixes.push(`تم إزالة ${invalidCommandRoles.length} رتبة أوامر غير موجودة`);
    }

  } catch (error) {
    issues.push('خطأ في قراءة ملف الإعدادات');
    const configPath = join(__dirname, '..', 'config.json');
    createBackup(configPath);
    fixes.push('تم إنشاء ملف إعدادات جديد');
    writeConfig({
      guildId: 'YOUR_GUILD_ID',
      ticketCategoryId: 'YOUR_CATEGORY_ID',
      ticketChannelId: 'YOUR_TICKET_CHANNEL_ID',
      logChannelId: 'YOUR_LOG_CHANNEL_ID',
      adminRoles: [],
      commandRoles: [],
      embedColor: '#0099ff'
    });
  }

  try {
    const productsPath = join(__dirname, '..', 'data', 'products.json');
    const products = readProducts();
    
    if (!Array.isArray(products)) {
      issues.push('ملف المنتجات تالف');
      const productsPath = join(__dirname, '..', 'data', 'products.json');
      createBackup(productsPath);
      writeProducts([]);
      fixes.push('تم إصلاح ملف المنتجات');
    }

    const validProducts = products.filter(p => p.id && p.name && p.emoji && p.description);
    if (validProducts.length !== products.length) {
      issues.push('بعض المنتجات غير مكتملة');
      const productsPath = join(__dirname, '..', 'data', 'products.json');
      createBackup(productsPath);
      writeProducts(validProducts);
      fixes.push(`تم إزالة ${products.length - validProducts.length} منتج غير صحيح`);
    }

  } catch (error) {
    issues.push('خطأ في قراءة ملف المنتجات');
    const productsPath = join(__dirname, '..', 'data', 'products.json');
    createBackup(productsPath);
    writeProducts([]);
    fixes.push('تم إنشاء ملف منتجات جديد');
  }

  try {
    const ticketsPath = join(__dirname, '..', 'data', 'tickets.json');
    const tickets = readTickets();
    
    if (typeof tickets !== 'object' || Array.isArray(tickets)) {
      issues.push('ملف التذاكر تالف');
      const ticketsPath = join(__dirname, '..', 'data', 'tickets.json');
      createBackup(ticketsPath);
      writeTickets({});
      fixes.push('تم إصلاح ملف التذاكر');
    }

    const invalidTickets = [];
    for (const [channelId, ticket] of Object.entries(tickets)) {
      try {
        await guild.channels.fetch(channelId);
      } catch (error) {
        if (isNotFoundError(error)) {
          invalidTickets.push(channelId);
        }
      }
    }

    if (invalidTickets.length > 0) {
      const ticketsPath = join(__dirname, '..', 'data', 'tickets.json');
      createBackup(ticketsPath);
      for (const channelId of invalidTickets) {
        delete tickets[channelId];
      }
      writeTickets(tickets);
      fixes.push(`تم تنظيف ${invalidTickets.length} تذكرة قديمة أو محذوفة`);
    }

  } catch (error) {
    issues.push('خطأ في قراءة ملف التذاكر');
    const ticketsPath = join(__dirname, '..', 'data', 'tickets.json');
    createBackup(ticketsPath);
    writeTickets({});
    fixes.push('تم إنشاء ملف تذاكر جديد');
  }

  const dataDir = join(__dirname, '..', 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
    fixes.push('تم إنشاء مجلد البيانات');
  }

  return {
    issuesFound: issues.length,
    issues,
    fixesApplied: fixes.length,
    fixes,
    status: issues.length === 0 ? 'healthy' : 'fixed'
  };
}

export function validateJSON(filePath) {
  try {
    const data = fs.readFileSync(filePath, 'utf8');
    JSON.parse(data);
    return { valid: true };
  } catch (error) {
    return { valid: false, error: error.message };
  }
}
