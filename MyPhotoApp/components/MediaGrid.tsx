import React from 'react';
import { View, FlatList, Dimensions, StyleSheet } from 'react-native';
import { MediaFile } from '../services/mediaService';
import MediaItem from './MediaItem';

interface MediaGridProps {
  mediaFiles: MediaFile[];
  onPress: (item: MediaFile) => void;
}

const numColumns = 4;
const screenWidth = Dimensions.get('window').width;
const itemSize = screenWidth / numColumns;

const MediaGrid: React.FC<MediaGridProps> = ({ mediaFiles, onPress }) => {
  const renderItem = React.useCallback(({ item }: { item: MediaFile }) => (
    <MediaItem 
      item={item} 
      size={itemSize} 
      onPress={() => onPress(item)} 
    />
  ), [onPress]);

  return (
    <FlatList
      data={mediaFiles}
      keyExtractor={(item) => item.id}
      numColumns={numColumns}
      renderItem={renderItem}
      contentContainerStyle={styles.container}
      getItemLayout={(_, index) => ({
        length: itemSize,
        offset: itemSize * Math.floor(index / numColumns),
        index,
      })}
      initialNumToRender={15}
      maxToRenderPerBatch={10}
      windowSize={5}
      removeClippedSubviews={true}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 1,
  },
});

export default MediaGrid;
