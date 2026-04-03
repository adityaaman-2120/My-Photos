import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

interface PhotoCardProps {
  id: string;
  title: string;
  onPress?: () => void;
}

export const PhotoCard = ({ id, title, onPress }: PhotoCardProps) => {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.placeholder}>
        <Text style={styles.placeholderText}>📷</Text>
      </View>
      <Text style={styles.title}>{title}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#fff',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  placeholder: {
    width: '100%',
    height: 200,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 48,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    padding: 12,
  },
});
