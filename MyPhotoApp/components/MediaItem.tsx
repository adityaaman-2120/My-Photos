import React from 'react';
import { TouchableOpacity, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { MediaFile } from '../services/mediaService';

interface MediaItemProps {
  item: MediaFile;
  size: number;
  onPress: () => void;
}

const MediaItem: React.FC<MediaItemProps> = React.memo(({ item, size, onPress }) => {
  const isVideo = item.mediaType === 'video';

  return (
    <TouchableOpacity onPress={onPress} style={[styles.container, { width: size, height: size }]}>
      <Image
        source={{ uri: item.uri }}
        style={styles.image}
        contentFit="cover"
        transition={200}
        recyclingKey={item.id}
      />
      {isVideo && (
        <View style={styles.videoBadge}>
          <Text style={styles.videoText}>▶</Text>
        </View>
      )}
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  container: {
    padding: 1,
    overflow: 'hidden',
  },
  image: {
    flex: 1,
  },
  videoBadge: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoText: {
    color: 'white',
    fontSize: 10,
  },
});

export default MediaItem;
