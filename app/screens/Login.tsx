// app/screens/LoginAdmin.tsx
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS } from '../constants/colors';
import { userDataApi } from '../services/api';
import { AuthService } from '../services/auth';

const LoginScreen = () => {
  const router = useRouter();
  const [company, setCompany] = useState([]);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    // Validation des entrées avec Zod
    const validation = validateInput(loginSchema, { username: identifier, password });
    if (!validation.success) {
      setError(validation.errors?.join('\n') || 'Erreur de validation');
      return;
    }

    // Vérification du rate limiting
    const rateLimitCheck = checkRateLimit(loginRateLimiter, identifier);
    if (!rateLimitCheck.allowed) {
      setError(rateLimitCheck.message || 'Trop de tentatives. Veuillez réessayer plus tard.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
        // Première étape : connexion
        await AuthService.login(identifier, password);

        // Deuxième étape : récupération des données
        const userData = await userDataApi.getUserInfo();

        if (!userData || !userData.data) {
          throw new Error('Impossible de récupérer les informations utilisateur');
        }

        // Vérification directe sur userData.data sans passer par l'état
        if (userData.data.type === 'company') {
          // On met à jour l'état company APRÈS la vérification
          setCompany(userData.data);
          router.replace('/(tabsCompany)');
        } else {
          throw new Error('Cet utilisateur n\'est pas autorisé à se connecter en tant qu\'entreprise.');
        }
    } catch (error: any) {
      // Gestion spécifique des erreurs de session expirée
      if (error.message === 'SESSION_EXPIRED') {
        setError('Votre session a expiré. Veuillez vous reconnecter.');
        router.replace('./RoleSelection');
        return;
      }

      setError(error.message || 'Une erreur est survenue lors de la connexion');
      Alert.alert(
        'Erreur de connexion',
        error.message || 'Impossible de se connecter. Veuillez vérifier vos identifiants.'
      );
    } finally {
      setIsLoading(false);
    }
};

  const MyHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity 
        onPress={() => router.replace('./RoleSelection')} 
        style={styles.backButton}
      >
        <MaterialIcons name="arrow-back" size={24} color="#000" />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <MyHeader />

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.content}>
          <Image
            source= {require('../../assets/images/logo rh flwo.png')}
            style={styles.logo}
            resizeMode="contain"
          />

          <Text style={styles.title}>Connexion Entreprise</Text>
          
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Username"
              placeholderTextColor="#666"
              value={identifier}
              onChangeText={setIdentifier}
              autoCapitalize="none"
              editable={!isLoading}
            />
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              style={[styles.input, { flex: 1, borderWidth: 0 }]} // flex: 1 pour prendre l'espace, borderWidth: 0 pour éviter double bordure
              placeholder="Mot de passe"
              placeholderTextColor="#666"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
              editable={!isLoading}
            />
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute',
                right: 15,
                height: '100%',
                justifyContent: 'center',
                alignItems: 'center',
                padding: 5,
              }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <MaterialIcons
                name={showPassword ? "visibility" : "visibility-off"}
                size={24}
                color="gray"
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity 
            style={styles.forgotPassword}
            onPress={() => router.push('./forgot-password')}
          >
            <Text style={styles.forgotPasswordText}>Mot de passe oublié ?</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={COLORS.WHITE} />
            ) : (
              <Text style={styles.loginButtonText}>Se connecter</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.WHITE,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#fff',
    marginTop: 30, // Ajout d'un espace en haut pour descendre le header
  },
  backButton: {
    padding: 16, // Augmente la zone touchable
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  logo: {
    width: 100,
    height: 100,
    marginBottom: 20,
    borderRadius: 10, 
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.DARK_GRAY,
    marginBottom: 20,
  },
  inputContainer: {
    width: '100%',
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    position: 'relative',
  },
  input: {
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    padding: 15,
    width: '100%',
    fontSize: 16,
    color: COLORS.DARK_GRAY,
    flex: 1,
    borderWidth: 0,
    paddingRight: 40, // <-- pour l’icône œil
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 30,
  },
  forgotPasswordText: {
    color: COLORS.TURQUOISE,
    fontSize: 14,
  },
  loginButton: {
    backgroundColor: COLORS.ORANGE,
    borderRadius: 10,
    padding: 15,
    width: '100%',
    alignItems: 'center',
  },
  loginButtonDisabled: {
    opacity: 0.7,
  },
  loginButtonText: {
    color: COLORS.WHITE,
    fontSize: 16,
    fontWeight: '600',
  },
  errorText: {
    color: 'red',
    marginBottom: 15,
    textAlign: 'center',
  },
});

export default LoginScreen;