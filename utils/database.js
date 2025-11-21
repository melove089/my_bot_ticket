import fs from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dataDir = join(__dirname, '..', 'data');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

export function readProducts() {
  try {
    const data = fs.readFileSync(join(dataDir, 'products.json'), 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

export function writeProducts(products) {
  fs.writeFileSync(join(dataDir, 'products.json'), JSON.stringify(products, null, 2));
}

export function readTickets() {
  try {
    const data = fs.readFileSync(join(dataDir, 'tickets.json'), 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return {};
  }
}

export function writeTickets(tickets) {
  fs.writeFileSync(join(dataDir, 'tickets.json'), JSON.stringify(tickets, null, 2));
}

export function readConfig() {
  try {
    const data = fs.readFileSync(join(__dirname, '..', 'config.json'), 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('❌ خطأ في قراءة ملف الإعدادات:', error.message);
    return {
      adminRoles: [],
      commandRoles: [],
      embedColor: '#0099ff'
    };
  }
}

export function writeConfig(config) {
  fs.writeFileSync(join(__dirname, '..', 'config.json'), JSON.stringify(config, null, 2));
}

const DEFAULT_PRODUCTS = [
  {
    id: 'cheat_bo6',
    name: 'Cheat BO6',
    emoji: '🎮',
    description: 'شيتات Call of Duty: Black Ops 6',
    createdAt: Date.now()
  },
  {
    id: 'cheat_bo7',
    name: 'Cheat BO7',
    emoji: '🎯',
    description: 'شيتات Call of Duty: Black Ops 7',
    createdAt: Date.now()
  },
  {
    id: 'perm_spoofer',
    name: 'Perm Spoofer',
    emoji: '🛡️',
    description: 'سبوفر دائم لحماية الحساب',
    createdAt: Date.now()
  },
  {
    id: 'temp_spoofer',
    name: 'Temp Spoofer',
    emoji: '⏰',
    description: 'سبوفر مؤقت للاستخدام السريع',
    createdAt: Date.now()
  },
  {
    id: 'support',
    name: 'Support',
    emoji: '💬',
    description: 'دعم فني عام وحل المشاكل',
    createdAt: Date.now()
  }
];

export function ensureProductsInitialized() {
  let products = readProducts();
  let updated = false;

  if (!products || products.length === 0) {
    products = DEFAULT_PRODUCTS.map(p => ({ ...p }));
    writeProducts(products);
    console.log(`📦 تم إنشاء المنتجات الافتراضية (${products.length} منتج)`);
    return products;
  }

  for (const defaultProduct of DEFAULT_PRODUCTS) {
    const exists = products.some(p => p.id === defaultProduct.id || p.name === defaultProduct.name);
    if (!exists) {
      products.push({ ...defaultProduct });
      updated = true;
      console.log(`✅ تم إضافة المنتج الافتراضي: ${defaultProduct.name}`);
    }
  }

  if (updated) {
    writeProducts(products);
    console.log(`📦 تم تحديث قائمة المنتجات (${products.length} منتج)`);
  }

  return products;
}
