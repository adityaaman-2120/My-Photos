import React, { useState, useEffect, useCallback, useRef } from 'react';
import { StyleSheet, View, Text, FlatList, Dimensions, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Image } from 'expo-image';
import { Video, ResizeMode } from 'expo-av';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withSpring 
} from 'react-native-reanimated';
import { getMediaFiles, MediaFile } from '../services/mediaService';
import { taggingService } from '../services/taggingService';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const ZoomableImage = React.memo(({ uri }: { uri: string }) => {
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);

  const pinchGesture = Gesture.Pinch()
    .onUpdate((e) => {
      scale.value = savedScale.value * e.scale;
    })
    .onEnd(() => {
      if (scale.value < 1) {
        scale.value = withSpring(1);
      }
      savedScale.value = scale.value;
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <GestureDetector gesture={pinchGesture}>
      <Animated.View style={[styles.mediaContainer, animatedStyle]}>
        <Image
          source={{ uri }}
          style={styles.fullScreenMedia}
          contentFit="contain"
        />
      </Animated.View>
    </GestureDetector>
  );
});

const VideoPlayer = React.memo(({ uri }: { uri: string }) => {
  const video = useRef<Video>(null);
  const [status, setStatus] = useState<any>({});

  return (
    <View style={styles.mediaContainer}>
      <Video
        ref={video}
        style={styles.fullScreenMedia}
        source={{ uri }}
        useNativeControls
        resizeMode={ResizeMode.CONTAIN}
        isLooping
        onPlaybackStatusUpdate={status => setStatus(() => status)}
      />
    </View>
  );
});

export default function MediaViewer() {
  const { index, uri } = useLocalSearchParams<{ index: string, uri: string }>();
  const router = useRouter();
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const fetch = async () => {
      try {
        const files = await getMediaFiles();
        setMediaFiles(files);
        
        // Determine initial index
        if (uri) {
          const foundIndex = files.findIndex(f => f.uri === uri);
          if (foundIndex !== -1) setCurrentIndex(foundIndex);
        } else if (index) {
          setCurrentIndex(parseInt(index, 10));
        }
      } finally {
        setLoading(false);
      }
    };
    fetch();

    // Listen for background tagging completions to update the UI
    taggingService.setTaskCompleteListener((uri, tags) => {
      setMediaFiles(prev => prev.map(file => 
        file.uri === uri ? { ...file, tags } : file
      ));
    });
  }, []);

  const renderItem = useCallback(({ item }: { item: MediaFile }) => {
    if (item.mediaType === 'video') {
      return <VideoPlayer uri={item.uri} />;
    }
    return <ZoomableImage uri={item.uri} />;
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  const currentMedia = mediaFiles[currentIndex];

  return (
    <GestureHandlerRootView style={styles.container}>
      <StatusBar style="light" />
      <FlatList
        data={mediaFiles}
        renderItem={renderItem}
        horizontal
        pagingEnabled
        initialScrollIndex={currentIndex}
        getItemLayout={(_, index) => ({
          length: screenWidth,
          offset: screenWidth * index,
          index,
        })}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(e.nativeEvent.contentOffset.x / screenWidth);
          setCurrentIndex(index);
        }}
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
      />

      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backText}>✕</Text>
      </TouchableOpacity>

      {currentMedia && (
        <View style={styles.infoOverlay}>
          <Text style={styles.infoTitle}>
            {currentMedia.mediaType.toUpperCase()}
          </Text>
          <Text style={styles.infoSubtitle}>
            {new Date(currentMedia.creationTime).toLocaleDateString()} • {currentMedia.width}x{currentMedia.height}
          </Text>
          {currentMedia.tags && currentMedia.tags.length > 0 && (
            <View style={styles.tagContainer}>
              {currentMedia.tags.map(tag => (
                <View key={tag} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      )}
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  mediaContainer: {
    width: screenWidth,
    height: screenHeight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullScreenMedia: {
    width: screenWidth,
    height: screenHeight,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  backText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  infoOverlay: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
  },
  infoTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  infoSubtitle: {
    color: '#ccc',
    fontSize: 12,
    marginBottom: 10,
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 8,
  },
  tag: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    margin: 4,
  },
  tagText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
});
