import React, { useEffect, useState, useCallback } from 'react';
import { StyleSheet, View, Text, ScrollView, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { getMediaFiles, MediaFile } from '../../services/mediaService';
import AlbumCard from '../../components/AlbumCard';

interface AlbumData {
  title: string;
  count: number;
  coverUri?: string;
  files: MediaFile[];
}

export default function AlbumsScreen() {
  const [albums, setAlbums] = useState<AlbumData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  const fetchAndCategorize = useCallback(async () => {
    try {
      const files = await getMediaFiles();
      
      const categories = ['Screenshots', 'Camera', 'Videos', 'Downloads', 'Other'];
      const grouped: AlbumData[] = categories.map(cat => {
        const filteredFiles = files.filter(f => f.category === cat);
        return {
          title: cat,
          count: filteredFiles.length,
          coverUri: filteredFiles[0]?.uri,
          files: filteredFiles
        };
      }).filter(album => album.count > 0);

      setAlbums(grouped);
    } catch (error) {
      console.error('Failed to fetch albums:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAndCategorize();
  }, [fetchAndCategorize]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchAndCategorize();
  }, [fetchAndCategorize]);

  const handleAlbumPress = (album: AlbumData) => {
    // Navigate to a filtered gallery view
    // In a real app, you'd pass the category and index
    console.log('Opening album:', album.title);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>💿 Albums</Text>
      </View>
      
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.grid}>
          {albums.map((album) => (
            <AlbumCard
              key={album.title}
              title={album.title}
              count={album.count}
              coverUri={album.coverUri}
              onPress={() => handleAlbumPress(album)}
            />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  scrollContent: {
    padding: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});
