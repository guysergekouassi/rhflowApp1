import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';

const INACTIVITY_TIMEOUT = 30 * 60 * 1000; // 30 minutes en millisecondes

export const useInactivityTimer = () => {
  const appState = useRef(AppState.currentState);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const resetTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      // Déconnexion et redirection vers l'écran de connexion
      AsyncStorage.removeItem('userToken');
      router.replace('/screens/RoleSelection');
    }, INACTIVITY_TIMEOUT);
  };

  const handleAppStateChange = (nextAppState: AppStateStatus) => {
    if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
      // L'application revient au premier plan, on réinitialise le timer
      resetTimer();
    }
    appState.current = nextAppState;
  };

  useEffect(() => {
    // Écouter les changements d'état de l'application
    const subscription = AppState.addEventListener('change', handleAppStateChange);
    
    // Démarrer le timer initial
    resetTimer();

    // Nettoyer lors du démontage
    return () => {
      if (subscription) {
        subscription.remove();
      }
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  // Fonction à appeler lors des interactions utilisateur
  const onUserInteraction = () => {
    resetTimer();
  };

  return { onUserInteraction };
};
