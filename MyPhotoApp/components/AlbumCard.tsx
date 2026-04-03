import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { Image } from 'expo-image';

interface AlbumCardProps {
  title: string;
  count: number;
  coverUri?: string;
  onPress: () => void;
}

const screenWidth = Dimensions.get('window').width;
const cardWidth = (screenWidth - 48) / 2;

const AlbumCard: React.FC<AlbumCardProps> = ({ title, count, coverUri, onPress }) => {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.imageContainer}>
        {coverUri ? (
          <Image source={{ uri: coverUri }} style={styles.image} contentFit="cover" />
        ) : (
          <View style={[styles.image, styles.placeholder]} />
        )}
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{count}</Text>
        </View>
      </View>
      <Text style={styles.title} numberOfLines={1}>{title}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    width: cardWidth,
    marginBottom: 16,
  },
  imageContainer: {
    width: cardWidth,
    height: cardWidth,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#eee',
    marginBottom: 8,
  },
  image: {
    flex: 1,
  },
  placeholder: {
    backgroundColor: '#ddd',
  },
  badge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
});

export default AlbumCard;
