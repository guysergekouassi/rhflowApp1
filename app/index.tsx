import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { TeamOrganizationScreen } from './onboarding';

export default function Index() {
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  
  useEffect(() => {
    checkOnboardingStatus();
  }, []);

  const checkOnboardingStatus = async () => {
    try {
      const hasSeenOnboarding = await AsyncStorage.getItem('hasSeenOnboarding');
      if (hasSeenOnboarding === 'true') {
        // L'utilisateur a déjà vu l'onboarding, rediriger vers l'écran principal
        router.replace('/screens/RoleSelection');
      } else {
        // Afficher l'onboarding
        setShowOnboarding(true);
      }
    } catch (error) {
      console.error('Erreur lors de la vérification de l\'onboarding:', error);
      setShowOnboarding(true);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#FF5722" />
      </View>
    );
  }

  if (showOnboarding) {
    return <TeamOrganizationScreen />;
  }

  return null;
}