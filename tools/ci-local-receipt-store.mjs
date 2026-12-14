import os from 'node:os';
import path from 'node:path';

export function receiptsDirectory({
  configHome = process.env.XDG_CONFIG_HOME,
  home = os.homedir(),
} = {}) {
  const configRoot = configHome || path.join(home, '.config');
  return path.join(configRoot, 't3-projects', 'roadmap', 'recibos');
}
