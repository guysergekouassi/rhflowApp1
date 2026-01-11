import { MaterialIcons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import { useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../constants/colors';
import { documentsApi } from '../../services/api';

interface Document {
  id: string;
  name: string;
  type: string;
  date: string;
  url: string;
}

const Documents = () => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    setLoading(true);
    try {
      const response = await documentsApi.getDocuments();
      setDocuments(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des documents:', error);
      Alert.alert('Erreur', 'Impossible de récupérer vos documents. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  const downloadDocument = async (document: Document) => {
    try {
      setDownloading(document.id);
      
      // Créer un nom de fichier basé sur le type et la date
      const fileName = `${document.type.replace(/\s/g, '_')}_${document.date.replace(/\//g, '-')}.pdf`;
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;
      
      // Télécharger le fichier
      const { uri } = await FileSystem.downloadAsync(document.url, fileUri);
      
      // Vérifier si le partage est disponible
      const isAvailable = await Sharing.isAvailableAsync();
      
      if (isAvailable) {
        await Sharing.shareAsync(uri);
      } else {
        Alert.alert('Info', `Document téléchargé à: ${uri}`);
      }
    } catch (error) {
      console.error('Erreur lors du téléchargement:', error);
      Alert.alert('Erreur', "Impossible de télécharger le document. Veuillez réessayer.");
    } finally {
      setDownloading(null);
    }
  };

  // Fonction pour obtenir l'icône en fonction du type de document
  const getDocumentIcon = (id) => {
    switch(id) {
      case 6 :
        return 'description';
      case 7 :
        return 'work';
      case 5 :
        return 'assignment';
      default:
        return 'insert-drive-file';
    }
  };
  
  // Fonction pour obtenir la couleur en fonction du type de document
  const getDocumentColor = (id) => {
    switch(id) {
      case 6 :
        return '#4CAF50'; // Vert
      case 7 :
        return '#2196F3'; // Bleu
      case 5 :
        return '#FF9800'; // Orange
      default:
        return COLORS.TURQUOISE;
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <MaterialIcons name="arrow-back" size={24} color={COLORS.WHITE} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Mes documents</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.TURQUOISE} />
          <Text style={styles.loadingText}>Chargement de vos documents...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color={COLORS.WHITE} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mes documents</Text>
        <TouchableOpacity onPress={() => router.push('/screens/ScreensEmployee/SendFiles')}>
          <MaterialIcons name="add" size={28} color={COLORS.WHITE} />
        </TouchableOpacity>
      </View>
      <ScrollView style={styles.content}>
        <View style={styles.documentsContainer}>
          <Text style={styles.documentsTitle}>Documents disponibles</Text>
          <Text style={styles.documentsSubtitle}>Téléversez vos documents officiels ici...</Text>
          
          {documents.length === 0 ? (
            <View style={styles.emptyContainer}>
              <MaterialIcons name="folder-open" size={64} color={COLORS.TURQUOISE} />
              <Text style={styles.emptyText}>Aucun document disponible</Text>
            </View>
          ) : (
            documents.map((document) => (
              <View 
                key={document.id} 
                style={[styles.documentItem, { borderLeftColor: getDocumentColor(document.id) }]}
              >
                <View style={styles.documentContent}>
                  <View style={styles.documentIcon}>
                    <MaterialIcons name={getDocumentIcon(document.id)} size={28} color={getDocumentColor(document.id)} />
                  </View>
                  <View style={styles.documentInfo}>
                    <Text style={styles.documentTitle}>{document.document_name}</Text>
                    <Text style={styles.documentDate}>Émis le {new Date(document.created_at).toLocaleDateString('fr-FR')}</Text>
                  </View>

                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.TURQUOISE,
    paddingTop: 40, // Ajout d'un padding pour éviter le notch/status bar
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 0, // On retire le padding top ici pour éviter un double espace
    backgroundColor: COLORS.TURQUOISE,
  },
  titleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.WHITE,
  },
  content: {
    flex: 1,
    backgroundColor: COLORS.WHITE,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.WHITE,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: COLORS.DARK_GRAY,
  },
  documentsContainer: {
    padding: 24,
  },
  documentsTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.DARK_GRAY,
    marginBottom: 8,
  },
  documentsSubtitle: {
    fontSize: 16,
    color: COLORS.DARK_GRAY,
    marginBottom: 24,
    opacity: 0.7,
  },
  documentItem: {
    marginBottom: 16,
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderLeftWidth: 5,
    borderLeftColor: COLORS.TURQUOISE,
  },
  documentContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  documentIcon: {
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 25,
    marginRight: 16,
  },
  documentInfo: {
    flex: 1,
  },
  documentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.DARK_GRAY,
    marginBottom: 4,
  },
  documentType: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.DARK_GRAY,
    opacity: 0.8,
    marginBottom: 2,
  },
  documentDate: {
    fontSize: 12,
    color: COLORS.DARK_GRAY,
    opacity: 0.6,
  },
  downloadButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.TURQUOISE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  downloadingButton: {
    backgroundColor: '#CCCCCC',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: COLORS.DARK_GRAY,
    textAlign: 'center',
  },
});

export default Documents;