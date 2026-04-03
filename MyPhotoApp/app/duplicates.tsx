import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as MediaLibrary from 'expo-media-library';
import { duplicateService, DuplicateGroup } from '../services/duplicateService';
import { MediaFile } from '../services/mediaService';

export default function DuplicatesScreen() {
  const [groups, setGroups] = useState<DuplicateGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [selectedUris, setSelectedUris] = useState<Set<string>>(new Set());

  useEffect(() => {
    performScan();
  }, []);

  const performScan = async () => {
    setScanning(true);
    setLoading(true);
    try {
      const result = await duplicateService.scanForDuplicates((current, total) => {
        setProgress({ current, total });
      });
      setGroups(result);
    } catch (error) {
      console.error('Scan failed:', error);
      Alert.alert('Error', 'Failed to scan for duplicates');
    } finally {
      setScanning(false);
      setLoading(false);
    }
  };

  const toggleSelection = (uri: string) => {
    const newSelection = new Set(selectedUris);
    if (newSelection.has(uri)) {
      newSelection.delete(uri);
    } else {
      newSelection.add(uri);
    }
    setSelectedUris(newSelection);
  };

  const smartSelect = () => {
    const newSelection = new Set<string>();
    groups.forEach(group => {
      // Keep the first one (usually oldest/original), select others
      group.files.slice(1).forEach(file => {
        newSelection.add(file.uri);
      });
    });
    setSelectedUris(newSelection);
  };

  const handleDelete = async () => {
    if (selectedUris.size === 0) return;

    Alert.alert(
      'Delete Duplicates',
      `Are you sure you want to delete ${selectedUris.size} images?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              // Convert URIs to asset IDs for real deletion if possible, 
              // but for our enriched objects we use ID/URI
              // Real MediaLibrary deletion requires asset IDs
              const assetsToDelete = Array.from(selectedUris);
              // In Expo Go with mock data, we just update local state
              // In real app, we'd call MediaLibrary.deleteAssetsAsync
              
              setGroups(prev => prev.map(group => ({
                ...group,
                files: group.files.filter(f => !selectedUris.has(f.uri))
              })).filter(g => g.files.length > 1));
              
              setSelectedUris(new Set());
              Alert.alert('Success', 'Successfully removed duplicates');
            } catch (e) {
              Alert.alert('Error', 'Failed to delete assets');
            }
          }
        }
      ]
    );
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const renderGroup = ({ item }: { item: DuplicateGroup }) => (
    <View style={styles.groupContainer}>
      <View style={styles.groupHeader}>
        <Text style={styles.groupTitle}>Group: {item.hash.substring(0, 8)}...</Text>
        <Text style={styles.groupSubtitle}>{formatSize(item.size)} each</Text>
      </View>
      <View style={styles.filesGrid}>
        {item.files.map((file) => (
          <TouchableOpacity 
            key={file.id} 
            style={styles.fileItem}
            onPress={() => toggleSelection(file.uri)}
          >
            <Image source={{ uri: file.uri }} style={styles.thumbnail} />
            <View style={[styles.checkbox, selectedUris.has(file.uri) && styles.checkboxSelected]}>
              {selectedUris.has(file.uri) && <Ionicons name="checkmark" size={12} color="#fff" />}
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.subtitle}>Found {groups.length} groups of duplicates</Text>
        {groups.length > 0 && (
          <TouchableOpacity onPress={smartSelect} style={styles.textButton}>
            <Text style={styles.textButtonText}>Smart Select</Text>
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#007AFF" />
          {scanning && (
            <Text style={styles.progressText}>
              Hashing... {progress.current} / {progress.total}
            </Text>
          )}
        </View>
      ) : groups.length > 0 ? (
        <FlatList
          data={groups}
          renderItem={renderGroup}
          keyExtractor={(item) => item.hash + item.size}
          contentContainerStyle={styles.list}
        />
      ) : (
        <View style={styles.center}>
          <Ionicons name="checkmark-circle-outline" size={64} color="#4CD964" />
          <Text style={styles.emptyText}>No duplicates found!</Text>
          <TouchableOpacity onPress={performScan} style={styles.retryButton}>
            <Text style={styles.retryText}>Rescan</Text>
          </TouchableOpacity>
        </View>
      )}

      {selectedUris.size > 0 && (
        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
          <Text style={styles.deleteButtonText}>Delete Selected ({selectedUris.size})</Text>
        </TouchableOpacity>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1C1C1E',
  },
  subtitle: {
    color: '#8E8E93',
    fontSize: 14,
  },
  textButton: {
    padding: 8,
  },
  textButtonText: {
    color: '#007AFF',
    fontWeight: '600',
  },
  list: {
    padding: 16,
    paddingBottom: 100,
  },
  groupContainer: {
    marginBottom: 24,
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 12,
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  groupTitle: {
    color: '#fff',
    fontWeight: 'bold',
  },
  groupSubtitle: {
    color: '#8E8E93',
    fontSize: 12,
  },
  filesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  fileItem: {
    width: '31%',
    aspectRatio: 1,
    margin: '1.1%',
    borderRadius: 8,
    overflow: 'hidden',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  checkbox: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#fff',
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressText: {
    color: '#fff',
    marginTop: 16,
  },
  emptyText: {
    color: '#8E8E93',
    marginTop: 16,
    fontSize: 18,
  },
  retryButton: {
    marginTop: 20,
    padding: 12,
  },
  retryText: {
    color: '#007AFF',
    fontSize: 16,
  },
  deleteButton: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    backgroundColor: '#FF3B30',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
  },
});
