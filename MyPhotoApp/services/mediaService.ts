import { Platform } from 'react-native';
import * as MediaLibrary from 'expo-media-library';
import { saveMediaMetadata, getMediaMetadata, initDatabase, searchMedia } from './databaseService';
import { taggingService } from './taggingService';

export interface MediaFile {
  id: string;
  uri: string;
  mediaType: MediaLibrary.MediaTypeValue;
  creationTime: number;
  width: number;
  height: number;
  duration?: number;
  category: string;
  tags?: string[];
  isFavorite?: boolean;
  fileHash?: string;
  fileSize?: number;
}

const categorize = (uri: string, mediaType: string, filename?: string): string => {
  if (mediaType === 'video') return 'Videos';
  
  const path = (uri || '').toLowerCase();
  const name = (filename || '').toLowerCase();

  if (path.includes('screenshot') || name.includes('screenshot')) return 'Screenshots';
  if (path.includes('dcim') || path.includes('camera') || name.includes('img_')) return 'Camera';
  if (path.includes('download')) return 'Downloads';
  
  return 'Other';
};

const MOCK_MEDIA: MediaFile[] = [
  {
    id: '1',
    uri: 'https://images.unsplash.com/photo-1682687220742-aba13b6e50ba?w=800',
    mediaType: 'photo' as any,
    creationTime: Date.now(),
    width: 800,
    height: 600,
    category: 'Camera',
    fileSize: 1024 * 1024 * 2, // 2MB
    fileHash: 'demo-hash-1'
  },
  {
    id: '2',
    uri: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800',
    mediaType: 'photo' as any,
    creationTime: Date.now() - 100000,
    width: 800,
    height: 533,
    category: 'Camera',
    fileSize: 1024 * 512, // 512KB
    fileHash: 'demo-hash-2'
  },
  {
    id: '3',
    uri: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800',
    mediaType: 'photo' as any,
    creationTime: Date.now() - 200000,
    width: 800,
    height: 533,
    category: 'Screenshots',
    fileSize: 1024 * 256, // 256KB
    fileHash: 'demo-hash-3'
  },
  {
    id: '4',
    uri: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800',
    mediaType: 'photo' as any,
    creationTime: Date.now() - 300000,
    width: 800,
    height: 533,
    category: 'Downloads',
    fileSize: 1024 * 1024 * 1.5, // 1.5MB
    fileHash: 'demo-hash-4'
  },
  {
    id: '5',
    uri: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800',
    mediaType: 'photo' as any,
    creationTime: Date.now() - 400000,
    width: 800,
    height: 533,
    category: 'Camera',
    fileSize: 1024 * 1024 * 3, // 3MB
    fileHash: 'demo-hash-5'
  },
  {
    id: '6',
    uri: 'https://www.w3schools.com/html/mov_bbb.mp4',
    mediaType: 'video' as any,
    creationTime: Date.now() - 500000,
    width: 1920,
    height: 1080,
    duration: 10,
    category: 'Videos',
    fileSize: 1024 * 1024 * 5, // 5MB
    fileHash: 'demo-hash-video'
  },
  {
    id: '7-dup',
    uri: 'https://images.unsplash.com/photo-1682687220742-aba13b6e50ba?w=800',
    mediaType: 'photo' as any,
    creationTime: Date.now() - 500,
    width: 800,
    height: 600,
    category: 'Camera',
    fileSize: 1024 * 1024 * 2, // 2MB
    fileHash: 'demo-hash-1'
  }
];

const initMockData = async () => {
  for (const item of MOCK_MEDIA) {
    const existing = await getMediaMetadata(item.uri);
    if (!existing) {
      // Mock tags for demo
      const tags = ['Nature', 'Demo', 'Example', 'App'];
      await saveMediaMetadata({
        uri: item.uri,
        category: item.category || 'Other',
        tags: tags,
        isFavorite: false,
        mediaType: item.mediaType,
        creationTime: item.creationTime
      });
    }
  }
};


export const getMediaFiles = async (): Promise<MediaFile[]> => {
  await initDatabase();

  if (Platform.OS === 'web') {
    // For web, use mock data
    await initMockData();
    return MOCK_MEDIA;
  }

  try {
    const { status, canAskAgain } = await MediaLibrary.getPermissionsAsync(false, ['photo', 'video']);
    
    let finalStatus = status;
    if (status !== 'granted' && canAskAgain) {
      const { status: newStatus } = await MediaLibrary.requestPermissionsAsync(false, ['photo', 'video']);
      finalStatus = newStatus;
    }

    if (finalStatus !== 'granted') {
      console.warn('Permission to access media library was denied. Using mock data.');
      return MOCK_MEDIA;
    }

    const { assets } = await MediaLibrary.getAssetsAsync({
      first: 100,
      sortBy: [[MediaLibrary.SortBy.creationTime, false]],
      mediaType: [MediaLibrary.MediaType.photo, MediaLibrary.MediaType.video],
    });

    const enrichedAssets = await Promise.all(assets.map(async (asset: MediaLibrary.Asset) => {
      let metadata = await getMediaMetadata(asset.uri);
      
      if (!metadata) {
        const category = categorize(asset.uri, asset.mediaType, asset.filename);
        metadata = {
          uri: asset.uri,
          category,
          tags: [],
          isFavorite: false,
          mediaType: asset.mediaType,
          creationTime: asset.creationTime
        };
        await saveMediaMetadata(metadata);
      }

      // If no tags, add to tagging queue
      if (!metadata.tags || metadata.tags.length === 0) {
        taggingService.addTask(asset.uri, metadata.category);
      }

      return {
        id: asset.id,
        uri: asset.uri,
        mediaType: asset.mediaType,
        creationTime: asset.creationTime,
        width: asset.width,
        height: asset.height,
        duration: asset.duration,
        category: metadata.category,
        tags: metadata.tags,
        isFavorite: metadata.isFavorite,
        fileHash: metadata.fileHash,
        fileSize: metadata.fileSize
      };
    }));

    return enrichedAssets;
  } catch (error) {
    console.warn('Media library access failed, falling back to mock data.', error);
    await initMockData();
    return MOCK_MEDIA;
  }
};

export const searchFiles = async (params: {
  text?: string,
  type?: string,
  days?: number
}): Promise<MediaFile[]> => {
  let startDate: number | undefined;
  if (params.days) {
    startDate = Date.now() - (params.days * 24 * 60 * 60 * 1000);
  }

  const results = await searchMedia({
    text: params.text,
    type: params.type,
    startDate
  });

  return results.map(res => ({
    id: res.uri, // Use URI as ID for searched items
    uri: res.uri,
    mediaType: res.mediaType as any || 'photo',
    creationTime: res.creationTime || Date.now(),
    width: 0, // We don't store width/height in DB yet, search results might use placeholders or we can fetch info
    height: 0,
    category: res.category,
    tags: res.tags,
    isFavorite: res.isFavorite,
    fileHash: res.fileHash,
    fileSize: res.fileSize
  }));
};
