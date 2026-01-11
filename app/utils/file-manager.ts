// utils/file-manager.ts
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export const FileManager = {
  async downloadAndSave(url: string, filename: string) {
    try {
      const downloadResumable = FileSystem.createDownloadResumable(
        url,
        FileSystem.documentDirectory + filename,
        {}
      );

      const { uri } = await downloadResumable.downloadAsync();
      
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri);
      }
      
      return uri;
    } catch (error) {
      console.error('Erreur lors du téléchargement:', error);
      throw error;
    }
  }
};