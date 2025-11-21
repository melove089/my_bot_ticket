import { readConfig } from './database.js';

export function hasCommandPermission(member) {
  const config = readConfig();
  
  if (member.permissions.has('Administrator')) {
    return true;
  }
  
  if (config.commandRoles.length === 0) {
    return true;
  }
  
  return config.commandRoles.some(roleId => member.roles.cache.has(roleId));
}

export function hasAdminPermission(member) {
  const config = readConfig();
  
  if (member.permissions.has('Administrator')) {
    return true;
  }
  
  if (config.adminRoles.length === 0) {
    return false;
  }
  
  return config.adminRoles.some(roleId => member.roles.cache.has(roleId));
}
