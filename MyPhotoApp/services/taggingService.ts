import { getMediaMetadata, saveMediaMetadata } from './databaseService';

export interface TaggingTask {
  uri: string;
  category?: string;
}

class TaggingService {
  private queue: TaggingTask[] = [];
  private isProcessing = false;
  private onTaskComplete?: (uri: string, tags: string[]) => void;

  // Mock tags dictionary for demonstration
  private mockTags: Record<string, string[]> = {
    'Camera': ['Nature', 'Landscape', 'Outdoor', 'Travel', 'Architecture'],
    'Screenshots': ['UI Design', 'App', 'Graphic', 'Text', 'Information'],
    'Videos': ['Action', 'Motion', 'Clip', 'Record', 'Moment'],
    'Downloads': ['Web Content', 'Downloaded', 'Asset', 'Digital'],
    'Other': ['Media', 'General', 'Uncategorized']
  };

  setTaskCompleteListener(listener: (uri: string, tags: string[]) => void) {
    this.onTaskComplete = listener;
  }

  addTask(uri: string, category?: string) {
    // Avoid duplicates in the queue
    if (!this.queue.find(task => task.uri === uri)) {
      this.queue.push({ uri, category });
      this.startProcessing();
    }
  }

  private async startProcessing() {
    if (this.isProcessing || this.queue.length === 0) return;

    this.isProcessing = true;
    while (this.queue.length > 0) {
      const task = this.queue.shift();
      if (task) {
        await this.processTask(task);
        // Small delay to simulate processing and avoid blocking the JS thread
        await new Promise(resolve => setTimeout(resolve, 1500));
      }
    }
    this.isProcessing = false;
  }

  private async processTask(task: TaggingTask) {
    try {
      console.log(`Analyzing image: ${task.uri}`);
      
      // Check if already tagged
      const existing = await getMediaMetadata(task.uri);
      if (existing && existing.tags && existing.tags.length > 0) {
        console.log(`Image already tagged: ${task.uri}`);
        return;
      }

      // Simulate on-device labeling logic
      // In a real app, this is where you'd call TensorFlow Lite or an AI API
      const tags = this.generateMockTags(task);

      // Save to SQLite
      await saveMediaMetadata({
        uri: task.uri,
        category: task.category || 'Other',
        tags: tags,
        isFavorite: existing?.isFavorite || false
      });

      console.log(`Tagged ${task.uri} with: ${tags.join(', ')}`);
      
      if (this.onTaskComplete) {
        this.onTaskComplete(task.uri, tags);
      }
    } catch (error) {
      console.error(`Failed to tag image ${task.uri}:`, error);
    }
  }

  private generateMockTags(task: TaggingTask): string[] {
    const baseTags = this.mockTags[task.category || 'Other'] || this.mockTags['Other'];
    
    // Pick 2-3 random tags from the base list
    const count = Math.floor(Math.random() * 2) + 2; // 2 or 3 tags
    const shuffled = [...baseTags].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, count);

    // Add some random specific tags occasionally
    if (Math.random() > 0.7) selected.push('Featured');
    if (Math.random() > 0.8) selected.push('High Quality');

    return selected;
  }
}

export const taggingService = new TaggingService();
