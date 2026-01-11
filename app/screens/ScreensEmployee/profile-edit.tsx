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
  View
} from 'react-native';
import { COLORS } from '../../constants/colors';
import { userDataApi } from '../../services/api';


// Define TypeScript interface for profile
interface ProfileData {
  name: string;
  email: string;
  phone: string;
  address: string;
  avatar?: string;
  employeeId: number;
}

// Nouvelle interface pour le token de synchronisation
interface SyncToken {
  token: string;
  expiresAt: number;
}

const ProfileEdit  = () => {
  
  const router = useRouter();
  // State management
  const [isLoading, setIsLoading] = useState(false);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [employee, setEmployee] = useState<any>(null);
  const [profileImage, setProfileImage] = useState(null);  
  const [uploadedImageName, setUploadedImageName] = useState(null);
  const [isProfileUpdated, setIsProfileUpdated] = useState(false);
  
  // Profile data state
  const [profile, setProfile] = useState<ProfileData>({
    name: '',
    email: '',
    phone: '',
    address: '',
    avatar: ''
  });

  // Load employee data on component mount
  useEffect(() => {
    loadEmployeeData();
  }, []);

  // Fetch employee information
  const loadEmployeeData = async () => {
    setIsDataLoading(true);
    try {
      const userResponse = await userDataApi.getEmpInfo();
      
      // Update employee state
      setEmployee(userResponse.data);
      
      // Populate profile with fetched data
      setProfile({
        name: userResponse.data.nom || '',
        email: userResponse.data.emailemp || '',
        phone: userResponse.data.telephone || '',
        address: userResponse.data.adresse || '',
        avatar: userResponse.data.avatar || '',
        employeeId: userResponse.data.empid || '',
      });
    } catch (error) {
      console.error('Error loading employee data:', error);
      Alert.alert('Erreur', 'Impossible de charger vos informations');
    } finally {
      setIsDataLoading(false);
    }
  };

  // Handle input changes
  const handleInputChange = (field: keyof ProfileData, value: string) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  // Handle profile update
  const handleUpdate = async () => {
    // Validation du formulaire
    if (!profile.name.trim() || !profile.email.trim()) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs obligatoires');
      return;
    }

    setIsLoading(true);
    try {
      const formData = new FormData();
      
      // Ajout des champs textuels
      formData.append('name', profile.name);
      formData.append('email', profile.email);
      formData.append('phone', profile.phone);
      formData.append('address', profile.address);

      // Si une nouvelle image est sélectionnée
      if (profileImage && !profileImage.startsWith('https://')) {
        try {
          const imageData = await imageToBase64(profileImage);
          
          // Correction: Ajouter les données d'image correctement au FormData
          formData.append('logoBase64[data]', imageData.base64Data);
          formData.append('logoBase64[mimeType]', imageData.mimeType);
          formData.append('logoBase64[filename]', imageData.filename);
        } catch (error) {
          console.error('Erreur lors de la conversion de l\'image:', error);
          Alert.alert('Erreur', 'Impossible de traiter l\'image sélectionnée');
          setIsLoading(false);
          return;
        }
      }
      
      // Configuration pour s'assurer que les données sont envoyées correctement
      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      };
      
      const response = await userDataApi.updateEmployee(employee?.empid, formData, config);
      
      // Mise à jour de l'état local pour refléter les changements
      if (response.data && response.data.data && response.data.data.user) {
        setEmployee(prev => ({
          ...prev,
          avatar: response.data.data.user.avatar
        }));
      }
      
      // Marquer le profil comme mis à jour
      setIsProfileUpdated(true);
        
      Alert.alert('Succès', 'Profil de l\'employé mis à jour', [
        { text: 'OK', onPress: () => router.push('/screens/ScreensEmployee/profil')},
      ]);
    } catch (error) {
      // Gérer l'erreur
      const errorMessage = error.response?.data?.error 
        || error.message 
        || 'Impossible de mettre à jour le profil';
      
      console.error('Erreur détaillée:', error);
      Alert.alert('Erreur', errorMessage);
    } finally {
      setIsLoading(false);
    }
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

  const AvatarSection = () => {
    // Générer un timestamp pour forcer le rechargement de l'image
    const timestamp = new Date().getTime();
    
    return (
      <View style={styles.avatarContainer}>
        <TouchableOpacity 
          style={styles.profileImageContainer} 
          onPress={openProfileImageOptions}
        >
          {employee?.avatar ? (
            <Image 
              // Ajouter un paramètre timestamp pour éviter la mise en cache
              source={{ 
                uri: `https://dc-knowing.com/GRH_TEST/storage/uploads/avatar/${employee.avatar}?t=${timestamp}` 
              }} 
              style={styles.avatar} 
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
  };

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
  
  // Loading state
  if (isDataLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.TURQUOISE} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push('/(tabsEmployee)/compte')}>
          <MaterialIcons name="arrow-back" size={24} color={COLORS.WHITE} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Modifier le profil</Text>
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
                <AvatarSection />

                <View style={styles.formContainer}>
                  {[
                    { 
                      key: 'name', 
                      label: 'Nom', 
                      placeholder: 'Votre nom', 
                      keyboardType: 'default',
                      required: true 
                    },
                    { 
                      key: 'email', 
                      label: 'Email', 
                      placeholder: 'Votre email', 
                      keyboardType: 'email-address',
                      required: true 
                    },
                    { 
                      key: 'phone', 
                      label: 'Téléphone', 
                      placeholder: 'Votre téléphone', 
                      keyboardType: 'phone-pad',
                      required: false 
                    },
                    { 
                      key: 'address', 
                      label: 'Adresse', 
                      placeholder: 'Votre adresse', 
                      keyboardType: 'default',
                      required: false 
                    },
                  ].map((field) => (
                    <View key={field.key} style={styles.inputContainer}>
                      <Text style={styles.inputLabel}>
                        {field.label} 
                        {field.required && <Text style={styles.requiredMarker}>*</Text>}
                      </Text>
                      <TextInput
                        style={styles.input}
                        value={profile[field.key as keyof ProfileData]}
                        onChangeText={(value) => {
                          handleInputChange(field.key as keyof ProfileData, value);
                          // Reset profile updated status when form changes
                          setIsProfileUpdated(false);
                        }}
                        placeholder={field.placeholder}
                        keyboardType={field.keyboardType as any}
                      />
                    </View>
                  ))}

                  <TouchableOpacity
                    style={styles.updateButton}
                    onPress={handleUpdate}
                    disabled={isLoading}
                  >
                    <Text style={styles.updateButtonText}>
                      {isLoading ? 'Mise à jour en cours...' : 'Mettre à jour'}
                    </Text>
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
  scrollContent: {
    padding: 20,
    flexGrow: 1,
  },
  formContainer: {
    flex: 1,
    paddingBottom: 20,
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
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.WHITE,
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
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
    borderRadius: 60,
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
    textAlign: 'center',
  },
  requiredMarker: {
    color: 'red',
    marginLeft: 4,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 20,
    padding: 20,
    width: '80%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: COLORS.DARK_GRAY,
  },
  modalAvatarContainer: {
    marginBottom: 20,
  },
  modalAvatar: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#F5F5F5',
  },
  modalAvatarPlaceholder: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  modalButton: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#E0E0E0',
  }, 
  confirmButton: {
    backgroundColor: COLORS.TURQUOISE,
  },
  modalButtonText: {
    color: COLORS.WHITE,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ProfileEdit;