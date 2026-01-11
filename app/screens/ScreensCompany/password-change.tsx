import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import { companyApi, userDataApi } from '../../services/api';


const PasswordChange = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    old_password: '',
    new_password: '',
    new_password_confirmation: '',
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  // Charger les données utilisateur
  useEffect(() => {
    const loadEmployeeData = async () => {
      setLoading(true);
      try {
        const userResponse = await userDataApi.getUserInfo();
        setEmployee(userResponse.data);
      } catch (error) {
        console.error('Erreur lors du chargement du compte:', error);
        Alert.alert('Erreur', 'Impossible de charger vos informations');
      } finally {
        setLoading(false);
      }
    };

    loadEmployeeData();
  }, []);

  // Références pour passer automatiquement d’un champ à l’autre
  const oldPasswordRef = useRef(null);
  const newPasswordRef = useRef(null);
  const confirmPasswordRef = useRef(null);

  const handleChangePassword = async () => {
    if (!formData.old_password || !formData.new_password || !formData.new_password_confirmation) {
      Alert.alert('Erreur', 'Tous les champs sont requis');
      return;
    }

    if (formData.new_password !== formData.new_password_confirmation) {
      Alert.alert('Erreur', 'Les nouveaux mots de passe ne correspondent pas');
      return;
    }

    if (formData.new_password.length < 8) {
      Alert.alert('Erreur', 'Le nouveau mot de passe doit contenir au moins 8 caractères');
      return;
    }

    setIsLoading(true);
    try {
      await companyApi.companyPassword(employee?.id, formData);
      Alert.alert('Succès', 'Mot de passe modifié avec succès', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert('Erreur', error.response?.data?.message || 'Impossible de modifier le mot de passe');
    } finally {
      setIsLoading(false);
    }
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
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={{ flex: 1 }}>
            <View style={styles.header}>
              <TouchableOpacity onPress={() => router.push('/(tabsCompany)/compte')}>
                <MaterialIcons name="arrow-back" size={24} color={COLORS.WHITE} />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Changer le mot de passe</Text>
              <View style={{ width: 24 }} />
            </View>

            <ScrollView style={styles.content} keyboardShouldPersistTaps="handled">
              {isLoading ? (
                <ActivityIndicator size="large" color={COLORS.TURQUOISE} style={styles.loader} />
              ) : (
                <>
                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Mot de passe actuel</Text>
                    <View style={styles.passwordContainer}>
                      <TextInput
                        ref={oldPasswordRef}
                        style={styles.passwordInput}
                        value={formData.old_password}
                        onChangeText={(text) => setFormData({ ...formData, old_password: text })}
                        placeholder="Entrez votre mot de passe actuel"
                        secureTextEntry={!showPasswords.current}
                        placeholderTextColor="#999"
                        returnKeyType="next"
                        onSubmitEditing={() => newPasswordRef.current?.focus()}
                        blurOnSubmit={false}
                      />
                      <TouchableOpacity
                        style={styles.eyeIcon}
                        onPress={() => setShowPasswords({ ...showPasswords, current: !showPasswords.current })}
                      >
                        <MaterialIcons
                          name={showPasswords.current ? 'visibility' : 'visibility-off'}
                          size={24}
                          color="#666"
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Nouveau mot de passe</Text>
                    <View style={styles.passwordContainer}>
                      <TextInput
                        ref={newPasswordRef}
                        style={styles.passwordInput}
                        value={formData.new_password}
                        onChangeText={(text) => setFormData({ ...formData, new_password: text })}
                        placeholder="Entrez votre nouveau mot de passe"
                        secureTextEntry={!showPasswords.new}
                        placeholderTextColor="#999"
                        returnKeyType="next"
                        onSubmitEditing={() => confirmPasswordRef.current?.focus()}
                        blurOnSubmit={false}
                      />
                      <TouchableOpacity
                        style={styles.eyeIcon}
                        onPress={() => setShowPasswords({ ...showPasswords, new: !showPasswords.new })}
                      >
                        <MaterialIcons
                          name={showPasswords.new ? 'visibility' : 'visibility-off'}
                          size={24}
                          color="#666"
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>Confirmer le nouveau mot de passe</Text>
                    <View style={styles.passwordContainer}>
                      <TextInput
                        ref={confirmPasswordRef}
                        style={styles.passwordInput}
                        value={formData.new_password_confirmation}
                        onChangeText={(text) => setFormData({ ...formData, new_password_confirmation: text })}
                        placeholder="Confirmez votre nouveau mot de passe"
                        secureTextEntry={!showPasswords.confirm}
                        placeholderTextColor="#999"
                        returnKeyType="done"
                        onSubmitEditing={handleChangePassword}
                      />
                      <TouchableOpacity
                        style={styles.eyeIcon}
                        onPress={() => setShowPasswords({ ...showPasswords, confirm: !showPasswords.confirm })}
                      >
                        <MaterialIcons
                          name={showPasswords.confirm ? 'visibility' : 'visibility-off'}
                          size={24}
                          color="#666"
                        />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <TouchableOpacity style={styles.updateButton} onPress={handleChangePassword} disabled={isLoading}>
                    <Text style={styles.updateButtonText}>Changer le mot de passe</Text>
                  </TouchableOpacity>
                </>
              )}
            </ScrollView>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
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
  content: {
    flex: 1,
    backgroundColor: COLORS.WHITE,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 20,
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
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
  },
  passwordInput: {
    flex: 1,
    padding: 12,
    fontSize: 16,
    color: COLORS.DARK_GRAY,
  },
  eyeIcon: {
    padding: 12,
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
});

export default PasswordChange;