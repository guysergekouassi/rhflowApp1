// onboarding.tsx (version corrigée)
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Dimensions, Image, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ProgressDots } from './components/ProgressDots';

// Premier écran - Organisation d'équipe
export const TeamOrganizationScreen: React.FC = () => {
  const router = useRouter();
  
  const goToNextScreen = () => {
    router.push('/TrackWork');
  };
  
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.content}>
        <Image
          source={require('../assets/slide1.jpg')}
          style={styles.illustration}
        />
        <Text style={styles.title}>Restez organisé avec votre équipe</Text>
        <Text style={styles.description}>
          Accédez à votre dossier personnel et gérez vos documents administratifs en toute simplicité
        </Text>
        
        <ProgressDots currentStep={0} totalSteps={3} />
        
        <TouchableOpacity 
          style={styles.button}
          onPress={goToNextScreen}
        >
          <Text style={styles.buttonText}>Suivant</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

// Deuxième écran - Suivi du travail
export const TrackWorkScreen: React.FC = () => {
  const router = useRouter();
  
  const goToNextScreen = () => {
    router.push('/WorkLifeBalance');
  };
  
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.content}>
        <Image
          source={require('../assets/slide2.jpg')}
          style={styles.illustration}
        />
        <Text style={styles.title}>Suivez votre travail et vos résultats</Text>
        <Text style={styles.description}>
          Pointez facilement avec le scanner QR code et consultez vos informations de paie
        </Text>
        
        <ProgressDots currentStep={1} totalSteps={3} />
        
        <TouchableOpacity 
          style={styles.button}
          onPress={goToNextScreen}
        >
          <Text style={styles.buttonText}>Suivant</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

// Troisième écran - Équilibre travail-vie
export const WorkLifeBalanceScreen: React.FC = () => {
  const router = useRouter();
  
  const finishOnboarding = async () => {
    try {
      await AsyncStorage.setItem('hasSeenOnboarding', 'true');
      router.replace('/screens/RoleSelection');
    } catch (error) {
      console.error('Erreur lors de la sauvegarde de l\'onboarding:', error);
    }
  };
  
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.content}>
        <Image
          source={require('../assets/slide3.jpg')}
          style={styles.illustration}
        />
        <Text style={styles.title}>Gardez un équilibre travail-vie sain</Text>
        <Text style={styles.description}>
          Gérez vos demandes de permissions et organisez votre temps de travail
        </Text>
        
        <ProgressDots currentStep={2} totalSteps={3} />
        
        <TouchableOpacity 
          style={styles.button}
          onPress={finishOnboarding}
        >
          <Text style={styles.buttonText}>Commencer</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const { width, height } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  illustration: {
    width: width * 0.8,
    height: width * 0.8,
    resizeMode: 'contain',
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212121',
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: '#212121',
    textAlign: 'center',
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  button: {
    backgroundColor: '#FF5722',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 25,
    position: 'absolute',
    bottom: 50,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});