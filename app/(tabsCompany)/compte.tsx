import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS } from '../constants/colors';
import { companyApi } from '../services/api';
import { AuthService } from '../services/auth';


const Compte = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [company, setCompany] = useState(null);
  const [dataCompany, setDataCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  // Charger les données utilisateur
  useEffect(() => {
    loadCompteData();
    fetchCompanyProfile();
  }, []);

  const loadCompteData = async () => {
    setLoading(true);
    try {
      const userResponse = await companyApi.getCompanyInfo();
      setCompany(userResponse.data);
    } catch (error) {
      console.error('Erreur lors du chargement du compte:', error);
      Alert.alert('Erreur', 'Impossible de charger vos informations');
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanyProfile = async () => {
    try {
        const profileResponse = await companyApi.getByIdCompany();
        // Mettre à jour userProfile avec les données reçues
        setDataCompany(profileResponse.data.data);
    } catch (error) {
        console.error('Erreur lors du chargement du profil:', error);
        Alert.alert('Erreur', 'Impossible de charger les information de la compagnie');
    } finally {   
        setLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      "Déconnexion",
      "Êtes-vous sûr de vouloir vous déconnecter ?",
      [
        {
          text: "Annuler",
          style: "cancel"
        },
        {
          text: "Déconnexion",
          onPress: async () => {
            setIsLoading(true);
            try {
              await AuthService.logout();
              router.replace('/screens/Login');
            } catch (error) {
              Alert.alert(
                "Erreur",
                "Une erreur est survenue lors de la déconnexion. Veuillez réessayer.",
                [{ text: "OK" }]
              );
            } finally {
              setIsLoading(false);
            }
          },
          style: 'destructive'
        }
      ]
    );
  };

  const AccountOption = ({ icon, title, onPress, color }: {
    icon: string;
    title: string;
    onPress: () => void;
    color: string;
  }) => (
    <TouchableOpacity 
      style={[styles.optionCard, { borderLeftColor: color }]}
      onPress={onPress}
    >
      <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
        <MaterialIcons name={icon} size={24} color={color} />
      </View>
      <Text style={styles.optionTitle}>{title}</Text>
      <MaterialIcons name="chevron-right" size={24} color="#666" />
    </TouchableOpacity>
  );

  const logoDark =  dataCompany?.logoDark || '';
  const logoLight =  dataCompany?.logoLight || '';

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.BLEU_SOFT} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>        
        <View style={styles.titleContainer}>
          <Text style={styles.headerTitle}>Mon Compte</Text>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.profileSection}>
            <View style={styles.avatarContainer}>
                <Image
                    source={
                      logoDark
                      ? { uri: `https://dc-knowing.com/RHFLOW/storage/uploads/logo/${logoDark}`}
                      : { uri: `https://dc-knowing.com/RHFLOW/storage/uploads/logo/${logoLight}`}
                      }
                    style={styles.profileImage}
                />
            </View>
            <View style={styles.profileInfo}>
                <Text style={styles.profileName}>{company?.name}</Text>
                <Text style={styles.profileEmail}>{company?.email}</Text>
            </View>
        </View>

        <View style={styles.optionsContainer}>
          <AccountOption
            icon="person-outline"
            title="Consulter le profil"
            color="#7C4DFF"
            onPress={() => router.push('/screens/ScreensCompany/profil')}
          />
          
          <AccountOption
            icon="lock-outline"
            title="Changer le mot de passe"
            color="#00BCD4"
            onPress={() => router.push('/screens/ScreensCompany/password-change')}
          />

          <AccountOption
            icon="help-outline"
            title="Aide et support"
            color="#4CAF50"
            onPress={() => router.push('/screens/ScreensCompany/help')}
          />
        </View>

        <TouchableOpacity 
          style={styles.logoutButton}
          onPress={handleLogout}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color={COLORS.WHITE} />
          ) : (
            <>
              <MaterialIcons name="logout" size={24} color={COLORS.WHITE} />
              <Text style={styles.logoutText}>Déconnexion</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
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
  badgeContainer: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: COLORS.TURQUOISE,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.WHITE,
  },
  badgeText: {
    color: COLORS.WHITE,
    fontSize: 10,
    fontWeight: 'bold',
    paddingHorizontal: 4,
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
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 15,
  },
  content: {
    flex: 1,
    padding: 16,
    backgroundColor: COLORS.WHITE,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
    padding: 16,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.DARK_GRAY,
  },
  profileEmail: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  optionsContainer: {
    marginTop: 20,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  optionTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.DARK_GRAY,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF5252',
    padding: 16,
    borderRadius: 12,
    marginTop: 'auto',
    marginBottom: 20,
  },
  logoutText: {
    color: COLORS.WHITE,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default Compte;