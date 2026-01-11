//payslips-view.tsx
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import * as IntentLauncher from 'expo-intent-launcher';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { COLORS } from '../../constants/colors';

export default function PayslipViewScreen() {
  const router = useRouter();
  const { pdfUrl, payslipTitle } = useLocalSearchParams<{
    pdfUrl: string;
    payslipTitle: string;
  }>();
  const [loading, setLoading] = useState(true);
  const [localPdfUri, setLocalPdfUri] = useState<string | null>(null);

  useEffect(() => {
    const downloadAndOpenPdf = async () => {
      try {
        // Extraire le nom du fichier depuis l'URL ou utiliser un nom par défaut
        const urlParts = (pdfUrl as string).split('/');
        const fileName = `Bulletin-${urlParts[urlParts.length - 1] || 'payslip'}.pdf`;
        const localUri = `${FileSystem.documentDirectory}${fileName}`;

        // Télécharger le fichier
        const downloadResult = await FileSystem.downloadAsync(
          pdfUrl as string, 
          localUri
        );

        // Vérifier le téléchargement
        if (downloadResult.status === 200) {
          setLocalPdfUri(downloadResult.uri);
          
          // Ouvrir le PDF selon la plateforme
          if (Platform.OS === 'android') {
            // Utiliser le content URI pour Android (évite FileUriExposedException)
            const contentUri = await FileSystem.getContentUriAsync(downloadResult.uri);
            
            await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
              data: contentUri,
              flags: 1, // FLAG_ACTIVITY_NEW_TASK
              type: 'application/pdf'
            });
          } else if (Platform.OS === 'ios') {
            await Sharing.shareAsync(downloadResult.uri, { 
              UTI: 'com.adobe.pdf',
              mimeType: 'application/pdf'
            });
          }
        } else {
          throw new Error('Échec du téléchargement');
        }
      } catch (error) {
        console.error('Erreur lors de l\'ouverture du PDF:', error);
        Alert.alert(
          'Erreur', 
          'Impossible d\'ouvrir le bulletin de paie. Assurez-vous d\'avoir une application PDF installée.',
          [{ text: 'OK', onPress: () => router.back() }]
        );
      } finally {
        setLoading(false);
      }
    };

    if (pdfUrl) {
      downloadAndOpenPdf();
    }
  }, [pdfUrl]);

  // Fonction pour partager le PDF manuellement
  const sharePdf = async () => {
    if (localPdfUri) {
      try {
        await Sharing.shareAsync(localPdfUri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Partager le bulletin de paie'
        });
      } catch (error) {
        console.error('Erreur lors du partage:', error);
        Alert.alert('Erreur', 'Impossible de partager le fichier');
      }
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator 
          size="large" 
          color={COLORS.TURQUOISE} 
        />
        <Text style={styles.loadingText}>
          Chargement du bulletin...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => router.back()} 
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.WHITE} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {payslipTitle || 'Bulletin de paie'}
        </Text>
        <View style={{ width: 24 }} />
      </View>
      
      <View style={styles.content}>
        <View style={styles.messageContainer}>
          <Ionicons name="checkmark-circle" size={64} color={COLORS.TURQUOISE} />
          <Text style={styles.successTitle}>Bulletin ouvert</Text>
          <Text style={styles.successMessage}>
            Le bulletin de paie a été ouvert dans votre application PDF par défaut.
          </Text>
          
          {localPdfUri && (
            <TouchableOpacity 
              style={styles.shareButton}
              onPress={sharePdf}
            >
              <Ionicons name="share-outline" size={20} color={COLORS.WHITE} />
              <Text style={styles.shareButtonText}>Partager</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.TURQUOISE,
    paddingTop: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 0,
    backgroundColor: COLORS.TURQUOISE,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.WHITE,
    flex: 1,
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.WHITE,
  },
  backButton: {
    padding: 5,
  },
  content: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingTop: 20,
  },
  messageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.DARK_GRAY,
    marginTop: 20,
    textAlign: 'center',
  },
  successMessage: {
    fontSize: 16,
    color: COLORS.DARK_GRAY,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 24,
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.TURQUOISE,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 30,
  },
  shareButtonText: {
    color: COLORS.WHITE,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  loadingText: {
    marginTop: 10,
    color: COLORS.TURQUOISE,
  },
});