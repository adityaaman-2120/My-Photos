import * as FileSystem from 'expo-file-system';
import { Md5 } from 'md5-typescript';
import { getMediaFiles, MediaFile } from './mediaService';
import { saveMediaMetadata, getMediaMetadata } from './databaseService';

export interface DuplicateGroup {
  hash: string;
  size: number;
  files: MediaFile[];
}

class DuplicateService {
  private isScanning = false;

  async scanForDuplicates(onProgress?: (count: number, total: number) => void): Promise<DuplicateGroup[]> {
    if (this.isScanning) return [];
    this.isScanning = true;

    try {
      const allFiles = await getMediaFiles();
      const groupsBySize: Record<number, MediaFile[]> = {};

      // Step 1: Group by file size (quick filter)
      for (const file of allFiles) {
        let size = file.fileSize;
        if (!size) {
          try {
            const info = await FileSystem.getInfoAsync(file.uri);
            size = info.exists ? info.size : 0;
            // Update DB with size
            const meta = await getMediaMetadata(file.uri);
            if (meta) {
              await saveMediaMetadata({ ...meta, fileSize: size });
            }
          } catch (e) {
            size = 0;
          }
        }
        
        if (size > 0) {
          if (!groupsBySize[size]) groupsBySize[size] = [];
          groupsBySize[size].push(file);
        }
      }

      // Step 2: Only check hashes for groups with > 1 file
      const potentialDuplicates = Object.values(groupsBySize).filter(group => group.length > 1);
      const totalToHash = potentialDuplicates.flat().length;
      let hashedCount = 0;

      const groupsByHash: Record<string, DuplicateGroup> = {};

      for (const group of potentialDuplicates) {
        for (const file of group) {
          let hash = file.fileHash;
          if (!hash) {
            try {
              // Generate MD5 hash using JS implementation
              hash = await this.generateFileHash(file.uri);
              // Update DB with hash
              const meta = await getMediaMetadata(file.uri);
              if (meta) {
                await saveMediaMetadata({ ...meta, fileHash: hash });
              }
            } catch (e) {
              hash = 'error-' + file.id;
            }
          }

          hashedCount++;
          if (onProgress) onProgress(hashedCount, totalToHash);

          const key = `${hash}-${group[0].fileSize}`;
          if (!groupsByHash[key]) {
            groupsByHash[key] = { hash: hash!, size: group[0].fileSize!, files: [] };
          }
          groupsByHash[key].files.push(file);
        }
      }

      // Final result: groups with > 1 file
      return Object.values(groupsByHash).filter(g => g.files.length > 1);
    } finally {
      this.isScanning = false;
    }
  }

  private async generateFileHash(uri: string): Promise<string> {
    try {
      // For demo/remote URLs or when file read fails, use URI for hash
      if (uri.startsWith('http')) {
        return Md5.init(uri);
      }

      const content = await FileSystem.readAsStringAsync(uri, {
        encoding: 'base64',
      });
      return Md5.init(content);
    } catch (e) {
      return Md5.init(uri);
    }
  }
}

export const duplicateService = new DuplicateService();
