import { StyleSheet, View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function SettingsScreen() {
  const router = useRouter();
  const settingsItems = [
    { icon: 'notifications-outline', title: 'Notifications', subtitle: 'Manage alerts and updates' },
    { icon: 'shield-checkmark-outline', title: 'Privacy & Security', subtitle: 'Biometric lock and permissions' },
    { icon: 'cloud-upload-outline', title: 'Cloud Sync', subtitle: 'Backup your tags and favorites' },
    { icon: 'color-palette-outline', title: 'Appearance', subtitle: 'Dark mode and accent colors' },
    { icon: 'help-circle-outline', title: 'Support', subtitle: 'FAQ and contact us' },
    { icon: 'trash-outline', title: 'Manage Duplicates', subtitle: 'Find and remove similar images', route: '/duplicates' },
    { icon: 'information-circle-outline', title: 'About', subtitle: 'Version 1.0.0' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
        </View>

        <View style={styles.section}>
          {settingsItems.map((item, index) => (
            <TouchableOpacity 
              key={index} 
              style={styles.item}
              onPress={() => item.route && router.push(item.route as any)}
            >
              <View style={styles.iconContainer}>
                <Ionicons name={item.icon as any} size={22} color="#007AFF" />
              </View>
              <View style={styles.textContainer}>
                <Text style={styles.itemTitle}>{item.title}</Text>
                <Text style={styles.itemSubtitle}>{item.subtitle}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#333" />
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.logoutButton}>
          <Text style={styles.logoutText}>Advanced Options</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  scroll: {
    padding: 20,
  },
  header: {
    marginBottom: 30,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  section: {
    backgroundColor: '#1C1C1E',
    borderRadius: 16,
    overflow: 'hidden',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2C2C2E',
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: 'rgba(0,122,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  textContainer: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#fff',
  },
  itemSubtitle: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 2,
  },
  logoutButton: {
    marginTop: 40,
    backgroundColor: '#1C1C1E',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  logoutText: {
    color: '#007AFF',
    fontSize: 17,
    fontWeight: '600',
  },
});
