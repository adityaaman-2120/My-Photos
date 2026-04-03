import { Platform } from 'react-native';

export interface MediaMetadata {
  id?: number;
  uri: string;
  tags: string[]; // Stored as JSON string in DB
  category: string;
  isFavorite: boolean; // Stored as 0 or 1 in DB
  mediaType?: string;
  creationTime?: number;
  fileHash?: string;
  fileSize?: number;
}

let db: any = null; // SQLite database instance (null on web)

export const initDatabase = async () => {
  if (db) return;
  
  if (Platform.OS === 'web') {
    console.log('SQLite not available on web platform');
    return;
  }
  
  const SQLite = await import('expo-sqlite');
  db = await SQLite.openDatabaseAsync('photos.db');
  
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS media_tags (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      uri TEXT UNIQUE,
      tags TEXT,
      category TEXT,
      isFavorite INTEGER DEFAULT 0,
      mediaType TEXT,
      creationTime INTEGER,
      fileHash TEXT,
      fileSize INTEGER
    );
  `);

  // Simple migration to add columns if they don't exist
  try {
    await db.execAsync(`ALTER TABLE media_tags ADD COLUMN mediaType TEXT;`);
  } catch (e) {}
  try {
    await db.execAsync(`ALTER TABLE media_tags ADD COLUMN creationTime INTEGER;`);
  } catch (e) {}
  try {
    await db.execAsync(`ALTER TABLE media_tags ADD COLUMN fileHash TEXT;`);
  } catch (e) {}
  try {
    await db.execAsync(`ALTER TABLE media_tags ADD COLUMN fileSize INTEGER;`);
  } catch (e) {}
  
  console.log('Database initialized');
};

export const saveMediaMetadata = async (metadata: Omit<MediaMetadata, 'id'>) => {
  if (!db) await initDatabase();
  
  const tagsJson = JSON.stringify(metadata.tags);
  const isFav = metadata.isFavorite ? 1 : 0;
  
  await db!.runAsync(
    `INSERT OR REPLACE INTO media_tags (uri, tags, category, isFavorite, mediaType, creationTime, fileHash, fileSize) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      metadata.uri, 
      tagsJson, 
      metadata.category, 
      isFav, 
      metadata.mediaType || null, 
      metadata.creationTime || null,
      metadata.fileHash || null,
      metadata.fileSize || null
    ]
  );
};

export const getMediaMetadata = async (uri: string): Promise<MediaMetadata | null> => {
  if (!db) await initDatabase();
  
  const result = await db!.getFirstAsync<any>(
    `SELECT * FROM media_tags WHERE uri = ?`,
    [uri]
  );
  
  if (!result) return null;
  
  return {
    ...result,
    tags: JSON.parse(result.tags || '[]'),
    isFavorite: result.isFavorite === 1
  };
};

export const getAllMetadata = async (): Promise<MediaMetadata[]> => {
  if (!db) await initDatabase();
  
  const results = await db!.getAllAsync<any>(`SELECT * FROM media_tags`);
  
  return results.map(result => ({
    ...result,
    tags: JSON.parse(result.tags || '[]'),
    isFavorite: result.isFavorite === 1
  }));
};

export const searchMedia = async (params: { 
  text?: string, 
  type?: string, 
  startDate?: number, 
  endDate?: number 
}): Promise<MediaMetadata[]> => {
  if (!db) await initDatabase();
  
  let query = `SELECT * FROM media_tags WHERE 1=1`;
  const args: any[] = [];
  
  if (params.text) {
    query += ` AND (tags LIKE ? OR category LIKE ?)`;
    args.push(`%${params.text}%`, `%${params.text}%`);
  }
  
  if (params.type) {
    query += ` AND mediaType = ?`;
    args.push(params.type);
  }
  
  if (params.startDate) {
    query += ` AND creationTime >= ?`;
    args.push(params.startDate);
  }
  
  if (params.endDate) {
    query += ` AND creationTime <= ?`;
    args.push(params.endDate);
  }
  
  query += ` ORDER BY creationTime DESC`;
  
  const results = await db!.getAllAsync<any>(query, args);
  
  return results.map(result => ({
    ...result,
    tags: JSON.parse(result.tags || '[]'),
    isFavorite: result.isFavorite === 1
  }));
};
