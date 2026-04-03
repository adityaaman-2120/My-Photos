import React, { useState, useEffect } from 'react';
import { StyleSheet, View, TextInput, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { searchFiles, MediaFile } from '../../services/mediaService';
import MediaGrid from '../../components/MediaGrid';
import { useRouter } from 'expo-router';

export default function SearchScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'photo' | 'video'>('all');
  const [dateFilter, setDateFilter] = useState<number | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleSearch();
    }, 500);

    return () => clearTimeout(timer);
  }, [query, activeFilter, dateFilter]);

  const handleSearch = async () => {
    if (!query && activeFilter === 'all' && !dateFilter) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const files = await searchFiles({
        text: query,
        type: activeFilter === 'all' ? undefined : activeFilter,
        days: dateFilter || undefined
      });
      setResults(files);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMediaPress = (item: MediaFile) => {
    // In search results, we use a slightly different approach for the viewer 
    // since the indices might not match the main gallery.
    // However, for this demo, we'll just navigate to the viewer with a specific URI or use the results list.
    router.push({
      pathname: '/media-viewer',
      params: { uri: item.uri } // Update MediaViewer to handle single URI if index is missing
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#888" style={styles.searchIcon} />
          <TextInput
            style={styles.input}
            placeholder="Search by tags or category..."
            placeholderTextColor="#888"
            value={query}
            onChangeText={setQuery}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={20} color="#888" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          <TouchableOpacity 
            style={[styles.filterChip, activeFilter === 'all' && styles.activeChip]}
            onPress={() => setActiveFilter('all')}
          >
            <Text style={[styles.filterText, activeFilter === 'all' && styles.activeFilterText]}>All</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.filterChip, activeFilter === 'photo' && styles.activeChip]}
            onPress={() => setActiveFilter('photo')}
          >
            <Text style={[styles.filterText, activeFilter === 'photo' && styles.activeFilterText]}>Photos</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.filterChip, activeFilter === 'video' && styles.activeChip]}
            onPress={() => setActiveFilter('video')}
          >
            <Text style={[styles.filterText, activeFilter === 'video' && styles.activeFilterText]}>Videos</Text>
          </TouchableOpacity>
          
          <View style={styles.separator} />
          
          <TouchableOpacity 
            style={[styles.filterChip, dateFilter === 7 && styles.activeChip]}
            onPress={() => setDateFilter(dateFilter === 7 ? null : 7)}
          >
            <Text style={[styles.filterText, dateFilter === 7 && styles.activeFilterText]}>Last 7 Days</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.filterChip, dateFilter === 30 && styles.activeChip]}
            onPress={() => setDateFilter(dateFilter === 30 ? null : 30)}
          >
            <Text style={[styles.filterText, dateFilter === 30 && styles.activeFilterText]}>Last 30 Days</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      ) : results.length > 0 ? (
        <MediaGrid mediaFiles={results} onPress={handleMediaPress} />
      ) : (
        <View style={styles.center}>
          <Ionicons name="search-outline" size={64} color="#333" />
          <Text style={styles.emptyText}>
            {query || activeFilter !== 'all' || dateFilter 
              ? 'No results found' 
              : 'Try searching for "Nature" or "UI Design"'}
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    padding: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
  },
  searchIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    color: '#fff',
    fontSize: 16,
  },
  filterContainer: {
    marginBottom: 8,
  },
  filterScroll: {
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#1C1C1E',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#333',
  },
  activeChip: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  filterText: {
    color: '#888',
    fontSize: 14,
    fontWeight: '600',
  },
  activeFilterText: {
    color: '#fff',
  },
  separator: {
    width: 1,
    height: 20,
    backgroundColor: '#333',
    marginHorizontal: 8,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 100,
  },
  emptyText: {
    color: '#888',
    marginTop: 16,
    fontSize: 16,
  },
});
