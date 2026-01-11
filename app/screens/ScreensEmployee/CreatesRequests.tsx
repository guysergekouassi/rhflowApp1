import { MaterialIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { COLORS } from '../../constants/colors';
import { timesheetApi } from '../../services/api';

const DemandeForm = () => {
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [categoryDemande, setCategoryDemande] = useState('absence');
  const [typeDemande, setTypeDemande] = useState('maladie');
  const [showStartDate, setShowStartDate] = useState(false);
  const [showEndDate, setShowEndDate] = useState(false);
  const [raison, setRaison] = useState('');
  const [montant, setMontant] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  // Types de demandes selon la catégorie
  const demandeTypes = {
    absence: [
      { label: 'Maladie', value: 'maladie' },
      { label: 'Rendez-vous médical', value: 'rdv_medical' },
      { label: 'Urgence familiale', value: 'urgence_familiale' },
      { label: 'Formation', value: 'formation' },
      { label: 'Autre', value: 'autre' }
    ],
    pret: [
      { label: 'Prêt personnel', value: 'pret_personnel' },
      { label: 'Avance sur salaire', value: 'avance_salaire' },
      { label: 'Prêt immobilier', value: 'pret_immobilier' },
      { label: 'Autre', value: 'autre' }
    ],
    autre: [
      { label: 'Matériel de travail', value: 'materiel' },  
      { label: 'Demande de formation', value: 'formation_demande' },
      { label: 'Aménagement horaire', value: 'amenagement_horaire' },
      { label: 'Autre', value: 'autre' }
    ]
  };

  // Mise à jour du type de demande lors du changement de catégorie
  const handleCategoryChange = (category) => {
    setCategoryDemande(category);
    setTypeDemande(demandeTypes[category][0].value);
  };

  // Fonction pour convertir un fichier en base64
  const fileToBase64 = async (fileUri) => {
    try {
      const base64 = await FileSystem.readAsStringAsync(fileUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      return base64;
    } catch (error) {
      console.error('Erreur lors de la conversion en base64:', error);
      throw error;
    }
  };

  // Fonction pour sélectionner un fichier
  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'],
        copyToCacheDirectory: true,
      });

      if (result.canceled === false && result.assets.length > 0) {
        setSelectedFile(result.assets[0]);
      }
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de sélectionner le fichier');
    }
  };

  // Fonction modifiée pour la soumission du formulaire
  const handleSubmit = async () => {
    if (!typeDemande || !raison.trim()) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs requis');
      return;
    }

    if (categoryDemande === 'pret' && (!montant || isNaN(parseFloat(montant)) || parseFloat(montant) <= 0)) {
      Alert.alert('Erreur', 'Veuillez entrer un montant valide');
      return;
    }

    if (endDate < startDate) {
      Alert.alert('Erreur', 'La date de fin doit être postérieure à la date de début');
      return;
    }

    // Vérifier si un fichier est sélectionné
    if (!selectedFile) {
      Alert.alert('Erreur', 'Veuillez joindre un document justificatif');
      return;
    }

    setLoading(true);
    try {
      // Préparer les données de base du formulaire
      let requestData = {
        category_demande: categoryDemande,
        type_demande: typeDemande,
        date_debut: startDate.toISOString().split('T')[0],
        date_fin: endDate.toISOString().split('T')[0],
        motif: raison,
      };
      
      if (categoryDemande === 'pret') {
        requestData.montant = montant;
      }

      // Traiter le fichier
      if (selectedFile) {
        // Déterminer l'extension du fichier
        const fileExtension = selectedFile.name?.split('.').pop() || 
                            (selectedFile.mimeType ? selectedFile.mimeType.split('/')[1] : 'jpg');
        
        // Déterminer le type MIME
        const mimeType = selectedFile.mimeType || 
                        `${fileExtension === 'pdf' ? 'application/pdf' : `image/${fileExtension}`}`;
        
        try {
          // Convertir le fichier en base64
          const base64Data = await fileToBase64(selectedFile.uri);
          
          // Ajouter les informations du fichier
          requestData.document_data = base64Data;
          requestData.document_name = selectedFile.name || `document-${Date.now()}.${fileExtension}`;
          requestData.document_type = mimeType;
        } catch (error) {
          console.error('Erreur lors du traitement du fichier:', error);
          Alert.alert('Erreur', 'Impossible de traiter le fichier sélectionné');
          setLoading(false);
          return;
        }
      }

      console.log('Envoi des données (sans le fichier pour le log):', {
        ...requestData,
        document_data: requestData.document_data ? '[DONNÉES BASE64]' : null
      });
      
      // Envoyer les données au serveur
      const response = await timesheetApi.storeTimeSheetWithBase64(requestData);        
      console.log('Réponse du serveur:', response);
      
      if (response.status) {
        Alert.alert('Succès', 'Votre demande a été soumise avec succès', [
          { text: 'OK', onPress: () => router.push('/screens/ScreensEmployee/leaveRequests') },
        ]);
      } else {
        Alert.alert('Erreur', response.message || 'Une erreur est survenue');
      }
    } catch (error) {
      console.error('Erreur détaillée:', error.response?.data || error.message || error);
      
      // Afficher les erreurs de validation spécifiques si disponibles
      const validationErrors = error.response?.data?.errors;
      if (validationErrors) {
        const errorMessages = Object.values(validationErrors).flat().join('\n');
        Alert.alert('Erreur de validation', errorMessages);
      } else {
        Alert.alert('Erreur', 'Une erreur est survenue lors de la soumission. Vérifiez les champs du formulaire.');
      }
    } finally {
      setLoading(false);
    }
  };

  const onStartDateChange = (event, selectedDate) => {
    setShowStartDate(false);
    if (selectedDate) {
      setStartDate(selectedDate);
    }
  };
  
  const onEndDateChange = (event, selectedDate) => {
    setShowEndDate(false);
    if (selectedDate) {
      setEndDate(selectedDate);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()}>
              <MaterialIcons name="arrow-back" size={24} color={COLORS.WHITE} />
            </TouchableOpacity> 
            <Text style={styles.headerTitle}>Faire une demande</Text>
            <View style={{ width: 24 }} />
          </View>
          <View style={styles.content}>
            <View style={styles.formContainer}>
              {/* Sélection de la catégorie de demande */}
              <Text style={styles.label}>Catégorie de demande</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={categoryDemande}
                  onValueChange={handleCategoryChange}
                  style={styles.picker}
                >
                  <Picker.Item label="Absence" value="absence" />
                  <Picker.Item label="Prêt / Avance" value="pret" />
                  <Picker.Item label="Autre demande" value="autre" />
                </Picker>
              </View>

              {/* Type de demande basé sur la catégorie sélectionnée */}
              <Text style={styles.label}>Type de demande</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={typeDemande}
                  onValueChange={(itemValue) => setTypeDemande(itemValue)}
                  style={styles.picker}
                >
                  {demandeTypes[categoryDemande].map((item) => (
                    <Picker.Item key={item.value} label={item.label} value={item.value} />
                  ))}
                </Picker>
              </View>

              {/* Montant (visible uniquement pour les prêts) */}
              {categoryDemande === 'pret' && (
                <>
                  <Text style={styles.label}>Montant (en euros)</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Entrez le montant demandé"
                    value={montant}
                    onChangeText={setMontant}
                    keyboardType="numeric"
                  />
                </>
              )}

              {/* Dates (visible pour tous les types de demandes) */}
              <Text style={styles.label}>{categoryDemande === 'absence' ? 'Date de départ' : 'Date de début'}</Text>
              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShowStartDate(true)}
              >
                <Text>{startDate.toLocaleDateString()}</Text>
              </TouchableOpacity>
              {showStartDate && (
                <DateTimePicker
                  value={startDate}
                  mode="date"
                  onChange={onStartDateChange}
                />
              )}

              <Text style={styles.label}>{categoryDemande === 'absence' ? 'Date de reprise' : 'Date de fin/échéance'}</Text>
              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShowEndDate(true)}
              >
                <Text>{endDate.toLocaleDateString()}</Text>
              </TouchableOpacity>
              {showEndDate && (
                <DateTimePicker
                  value={endDate}
                  mode="date"
                  onChange={onEndDateChange}
                />
              )}

              {/* Document justificatif */}
              <Text style={styles.label}>Joindre un justificatif (PDF, JPG, PNG)</Text>
              <TouchableOpacity style={styles.fileButton} onPress={pickDocument}>
                <Text style={styles.fileButtonText}>
                  {selectedFile ? selectedFile.name : "Sélectionner un fichier"}
                </Text>
                <MaterialIcons name="attach-file" size={18} color="#666" />
              </TouchableOpacity>
              
              {/* Raison de la demande */}
              <Text style={styles.label}>Motif de la demande</Text>
              <TextInput
                style={[styles.textInput, styles.textAreaInput]}
                multiline
                numberOfLines={4}
                placeholder={`Veuillez expliquer le motif de votre ${categoryDemande === 'absence' ? 'absence' : 'demande'}...`}
                value={raison}
                onChangeText={setRaison}
                textAlignVertical="top"
              />
              
              {/* Bouton de soumission */}
              <TouchableOpacity 
                style={styles.submitButton} 
                onPress={handleSubmit} 
                disabled={loading}
              >
                <Text style={styles.submitText}>
                  {loading ? "Envoi en cours..." : "Soumettre la demande"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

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
    padding: 16,
    backgroundColor: COLORS.WHITE,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  formContainer: {
    padding: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
    color: '#333',
  },
  pickerContainer: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  picker: {
    height: 50,
  },
  submitButton: {
    backgroundColor: COLORS.ORANGE,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  submitText: {
    color: COLORS.WHITE,
    fontSize: 16,
    fontWeight: '600',
  },
  textInput: {
    backgroundColor: COLORS.WHITE,
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  textAreaInput: {
    minHeight: 100,
  },
  dateButton: {
    backgroundColor: COLORS.WHITE,
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fileButton: {
    backgroundColor: COLORS.WHITE,
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fileButtonText: {
    color: '#666',
  },
});

export default DemandeForm;