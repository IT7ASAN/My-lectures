import fs from 'fs';
import path from 'path';

export function performDatabaseBackup() {
  const dbPath = process.env.DATABASE_URL
    ? process.env.DATABASE_URL.replace('file:', '').trim()
    : './prisma/dev.db';

  const absoluteDbPath = path.resolve(process.cwd(), dbPath);
  if (!fs.existsSync(absoluteDbPath)) {
    console.error(`❌ SQLite Database file not found at: ${absoluteDbPath}`);
    return { success: false, message: 'Database file not found' };
  }

  const backupDir = path.resolve(process.cwd(), 'backups');
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupFileName = `backup_${timestamp}.db`;
  const backupPath = path.join(backupDir, backupFileName);

  try {
    fs.copyFileSync(absoluteDbPath, backupPath);
    const stats = fs.statSync(backupPath);
    console.log(`✅ Database backed up to: ${backupPath} (${stats.size} bytes)`);
    return {
      success: true,
      filename: backupFileName,
      path: backupPath,
      size: stats.size,
      timestamp: new Date().toISOString(),
    };
  } catch (err: any) {
    console.error(`❌ Backup failed:`, err);
    return { success: false, message: err?.message || 'Backup failed' };
  }
}

if (process.argv[1] && process.argv[1].endsWith('backup.ts')) {
  performDatabaseBackup();
}
