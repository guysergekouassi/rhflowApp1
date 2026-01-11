import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../constants/colors';
import { userDataApi } from '../services/api';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const handleForgotPassword = async () => {
    if (!email) {
      Alert.alert('Erreur', 'Veuillez saisir votre email.');
      return;
    }
    setLoading(true);
    try {
      await userDataApi.forgotPassword(email);
      Alert.alert('Succès', 'Un email de réinitialisation a été envoyé.');
    } catch (e) {
      Alert.alert('Erreur', "Impossible d'envoyer l'email.");
    }
    setLoading(false);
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
    <View style={styles.container}>
      <MyHeader />
      <Text style={styles.title}>Mot de passe oublié</Text>
      <TextInput
        style={styles.input}
        placeholder="Votre email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TouchableOpacity style={styles.button} onPress={handleForgotPassword} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? 'Envoi...' : 'Envoyer'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20 },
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
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 20 },
  button: { backgroundColor: COLORS.TURQUOISE, padding: 15, borderRadius: 8 },
  buttonText: { color: '#fff', textAlign: 'center', fontWeight: 'bold' },
});