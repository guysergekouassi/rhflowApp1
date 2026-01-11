// app/screens/RoleSelection.tsx
import { useRouter } from 'expo-router';
import React from 'react';
import {
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS } from '../constants/colors';

const RoleSelectionScreen = () => {

  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Image
          source={require('../../assets/images/logo rh flwo.png')}
          style={styles.logo}
          resizeMode="contain"
        />

        <View style={styles.avatarsContainer}>
          <Image
            source={require('../../assets/images/avatar1.png')}
            style={[styles.avatar, styles.avatar1]}
          />
          <Image
            source={require('../../assets/images/03_preview.png')}
            style={[styles.avatar, styles.avatar2]}
          />
          <Image
            source={require('../../assets/images/avatar2.png')}
            style={[styles.avatar, styles.avatar3]}
          />
        </View>

        <Text style={styles.title}>Sélection du rôle</Text>

        <TouchableOpacity
          style={styles.roleButton}
          onPress={() => router.replace('./Login')}
        >
          <View style={styles.roleContent}>
            <Image
             source={require('../../assets/images/boy-with-laptop-light.png')}
              style={styles.roleIcon}
            />
            <View style={styles.roleTextContainer}>
              <Text style={styles.roleTitle}>Entreprise</Text>
              <Text style={styles.roleDescription}>
                Connectez-vous en tant qu&apos;entreprise.
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.roleButton}
          onPress={() => router.replace('./LoginEmp')}
        >
          <View style={styles.roleContent}>
            <Image
            source={require('../../assets/images/boy-with-rocket-light.png')}
              style={styles.roleIcon}
            />
            <View style={styles.roleTextContainer}>
              <Text style={styles.roleTitle}>Employé</Text>
              <Text style={styles.roleDescription}>
                Connectez-vous en tant qu&apos;employé.
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.WHITE,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 40,
  },
  logo: {
    width: 100,
    height: 40,
    marginBottom: 30,
    borderRadius: 20,
    marginTop: 100,
  },
  avatarsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    height: 100,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F5F5F5',
  },
  avatar1: {
    transform: [{ translateX: 20 }],
  },
  avatar2: {
    transform: [{ translateX: 0 }],
    zIndex: 2,
  },
  avatar3: {
    transform: [{ translateX: -20 }],
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.DARK_GRAY,
    marginBottom: 30,
  },
  roleButton: {
    width: '100%',
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  roleContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  roleIcon: {
    width: 40,
    height: 40,
    marginRight: 15,
  },
  roleTextContainer: {
    flex: 1,
  },
  roleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.DARK_GRAY,
    marginBottom: 4,
  },
  roleDescription: {
    fontSize: 14,
    color: '#666666',
  },
});

export default RoleSelectionScreen;