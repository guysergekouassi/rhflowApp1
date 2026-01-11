import { MaterialIcons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { COLORS } from '../../constants/colors';
import { companyApi } from '../../services/api';

const ProfileEdit = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [profileImage, setProfileImage] = useState(null);  
  const [uploadedImageName, setUploadedImageName] = useState(null);
  const [dataCompany, setDataCompany] = useState(null);
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    num_cc: '',
    num_rccm: '',
  });

  // Charger les données de l'entreprise
  useEffect(() => {
    const loadCompanyData = async () => {
      setLoading(true);
      try {
        const response = await companyApi.getByIdCompany();
        const companyData = response.data;
        console.log(companyData);
        setDataCompany(companyData);
        
        setProfile({
          name: companyData.company.name || '',
          email: companyData.company.email || '',
          phone: companyData.data.telephone || '',
          address: companyData.data.adresse || '',
          num_cc: companyData.data.numeroCC || '',  
          num_rccm: companyData.data.rccm || ''
        });

        // Initialiser les logos s'ils existent
        if (companyData.data.logoDark) {
          setUploadedImageName(`https://dc-knowing.com/GRH_TEST/storage/uploads/logo/${companyData.data.logoDark}`);
        }        
      } catch (error) {
        console.error('Erreur lors du chargement des données de l\'entreprise:', error);
        Alert.alert('Erreur', 'Impossible de charger les informations de l\'entreprise');
      } finally {
        setLoading(false);
      }
    };

    loadCompanyData();
  }, []);

  // Modifier la gestion des changements de champs
  const handleInputChange = (field, value) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const imageToBase64 = async (uri) => {
    try {
      // Vérifier si l'image existe
      const fileInfo = await FileSystem.getInfoAsync(uri);
      if (!fileInfo.exists) {
        throw new Error('Le fichier image n\'existe pas');
      }
      
      // Lire le fichier en base64
      const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      
      // Déterminer le type MIME de l'image
      const fileExtension = uri.split('.').pop().toLowerCase();
      let mimeType;
      
      switch (fileExtension) {
        case 'jpg':
        case 'jpeg':
          mimeType = 'image/jpeg';
          break;
        case 'png':
          mimeType = 'image/png';
          break;
        case 'gif':
          mimeType = 'image/gif';
          break;
        default:
          mimeType = 'image/jpeg'; // Par défaut
      }
      
      return {
        base64Data: base64,
        mimeType: mimeType,
        filename: uri.split('/').pop()
      };
    } catch (error) {
      console.error('Erreur lors de la conversion en base64:', error);
      throw error;
    }
  };

  // La fonction handleUpdate modifiée
  const handleUpdate = async () => {
    setIsLoading(true);
    try {
      // Préparer les données à envoyer
      let updateData = {
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
        address: profile.address,
        num_cc: profile.num_cc,
        num_rccm: profile.num_rccm,
      };

      // Si une nouvelle image est sélectionnée
      if (profileImage && !profileImage.startsWith('https://')) {
        try {
          const imageData = await imageToBase64(profileImage);
          
          // Ajouter l'image en base64 aux données
          updateData.logoBase64 = {
            data: imageData.base64Data,
            mimeType: imageData.mimeType,
            filename: imageData.filename
          };
        } catch (error) {
          console.error('Erreur lors de la conversion de l\'image:', error);
          Alert.alert('Erreur', 'Impossible de traiter l\'image sélectionnée');
          setIsLoading(false);
          return;
        }
      }

      // Appel à l'API pour mettre à jour les données de l'entreprise
      const response = await companyApi.updateCompany(dataCompany.company.id, updateData);
      
      Alert.alert('Succès', 'Profil d\'entreprise mis à jour', [
        { text: 'OK', onPress: () => router.push('/screens/ScreensCompany/profil')},
      ]);
      
    } catch (error) {
      console.error('Erreur de mise à jour :', error);
      Alert.alert(
        'Erreur', 
        error.response?.data?.message || error.message || 'Échec de la mise à jour'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const LogoSection = () => (
    <View style={styles.avatarContainer}>
      <Text style={styles.sectionTitle}>Logo principal</Text>
        <TouchableOpacity 
            style={styles.profileImageContainer} 
            onPress={openProfileImageOptions}
          >
            {profileImage ? (
              <Image 
                source={{ uri: profileImage }} 
                style={styles.profileImage} 
              />
            ) : (
              <View style={styles.placeholderContainer}>
                <MaterialIcons 
                  name="person" 
                  size={50} 
                  color={COLORS.GRAY} 
                />
                <Text style={styles.placeholderText}>
                  Ajouter une photo
                </Text>
              </View>
            )}
            <View style={styles.editIconContainer}>
              <MaterialIcons 
                name="edit" 
                size={20} 
                color={COLORS.WHITE} 
              />
            </View>
        </TouchableOpacity>
      <Text style={styles.avatarText}>
        Touchez pour changer le logo
      </Text>
    </View>
  );

  const requestPermission = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
    
    if (status !== 'granted' || cameraStatus !== 'granted') {
      Alert.alert(
        'Permissions insuffisantes', 
        'Désolé, nous avons besoin des permissions pour accéder à la caméra et à la bibliothèque de photos.'
      );
      return false;
    }
    return true;
  };
  
  const pickProfileImage = async (fromCamera = false) => {
    if (!(await requestPermission())) return;
  
    let result;
    if (fromCamera) {
      result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });
    } else {
      result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });
    }
  
    if (!result.canceled) {
      const selectedImage = result.assets[0].uri;
      setProfileImage(selectedImage);
    }
  };
  
  const openProfileImageOptions = () => {
    Alert.alert(
      'Choisir une photo de profil',
      'Sélectionnez une source pour votre photo',
      [
        {
          text: 'Galerie',
          onPress: () => pickProfileImage(false),
          icon: 'photo-library',
          style: 'default'
        },
        {
          text: 'Caméra',
          onPress: () => pickProfileImage(true),
          icon: 'camera-alt',
          style: 'default'
        },
        {
          text: 'Annuler',
          style: 'cancel'
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#009688" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push('/screens/ScreensCompany/profil')}>
          <MaterialIcons name="arrow-back" size={24} color={COLORS.WHITE} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Modifier le profil entreprise</Text>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardAvoidingView}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView
            style={styles.content}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {isLoading ? (
              <ActivityIndicator size="large" color={COLORS.TURQUOISE} style={styles.loader} />
            ) : (
              <>
                <LogoSection/>
                <View style={styles.formContainer}>
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Nom de l'entreprise</Text>
                    <TextInput
                      style={styles.input}
                      value={profile.name}
                      onChangeText={(value) => handleInputChange('name', value)}
                      placeholder="Nom de l'entreprise"
                    />
                  </View>
                  
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Email</Text>
                    <TextInput
                      style={styles.input}
                      value={profile.email}
                      onChangeText={(value) => handleInputChange('email', value)}
                      placeholder="Email"
                      keyboardType="email-address"
                    />
                  </View>
                  
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Téléphone</Text>
                    <TextInput
                      style={styles.input}
                      value={profile.phone}
                      onChangeText={(value) => handleInputChange('phone', value)}
                      placeholder="Téléphone"
                      keyboardType="phone-pad"
                    />
                  </View>
                  
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Adresse</Text>
                    <TextInput
                      style={styles.input}
                      value={profile.address}
                      onChangeText={(value) => handleInputChange('address', value)}
                      placeholder="Adresse"
                    />
                  </View>
                  
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Numéro CC</Text>
                    <TextInput
                      style={styles.input}
                      value={profile.num_cc}
                      onChangeText={(value) => handleInputChange('num_cc', value)}
                      placeholder="Numéro CC"
                    />
                  </View>
                  
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Numéro RCCM</Text>
                    <TextInput
                      style={styles.input}
                      value={profile.num_rccm}
                      onChangeText={(value) => handleInputChange('num_rccm', value)}
                      placeholder="Numéro RCCM"
                    />
                  </View>

                  <TouchableOpacity
                    style={styles.updateButton}
                    onPress={handleUpdate}
                    disabled={isLoading}
                  >
                    <Text style={styles.updateButtonText}>Mettre à jour</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  keyboardAvoidingView: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.BLEU_SOFT,
    paddingTop: 40, // Ajout d'un padding pour éviter le notch/status bar
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 0, // On retire le padding top ici pour éviter un double espace
    backgroundColor: COLORS.BLEU_SOFT,
  },
  titleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.WHITE,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.DARK_GRAY,
    marginBottom: 10,
  },
  footerText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: COLORS.WHITE,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerSousTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.WHITE,
  },
  notificationButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: COLORS.WHITE,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    backgroundColor: COLORS.WHITE,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  scrollContent: {
    padding: 20,
    flexGrow: 1,
  },
  formContainer: {
    flex: 1,
    paddingBottom: 20,
  },
  loader: {
    marginTop: 50,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.DARK_GRAY,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: COLORS.DARK_GRAY,
    backgroundColor: '#F5F5F5',
  },
  updateButton: {
    backgroundColor: '#FF5252',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
  },
  updateButtonText: {
    color: COLORS.WHITE,
    fontSize: 16,
    fontWeight: '600',
  },
  avatarContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F5F5F5',
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  avatarText: {
    marginTop: 8,
    fontSize: 14,
    color: COLORS.DARK_GRAY,
  },
  profileImageContainer: {
    position: 'relative',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: COLORS.GRAY,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  profileImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    marginTop: 10,
    color: COLORS.GRAY,
  },
  editIconContainer: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: COLORS.BLEU_SOFT,
    borderRadius: 20,
    padding: 5,
    margin: 10,
  },
});

export default ProfileEdit;