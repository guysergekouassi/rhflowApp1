import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  Linking,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS } from '../../constants/colors';

const HelpSupport = () => {
  const router = useRouter();

  const HelpCard = ({ icon, title, description, onPress }) => (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.cardIcon}>
        <MaterialIcons name={icon} size={24} color={COLORS.BLEU_SOFT} />
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardDescription}>{description}</Text>
      </View>
      <MaterialIcons name="chevron-right" size={24} color="#666" />
    </TouchableOpacity>
  );

  const handlePhoneCall = () => {
    Linking.openURL('tel:+2250767131993');
  };

  const handlePhoneFixCall = () => {
    Linking.openURL('tel:+2252722421443');
  };

  const handleEmailSupport = () => {
    Linking.openURL('mailto:support@dc-knowing.com');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push('/(tabsCompany)/compte')}>
          <MaterialIcons name="arrow-back" size={24} color={COLORS.WHITE} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Aide et support</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.welcomeSection}>
          <MaterialIcons name="support-agent" size={48} color={COLORS.BLEU_SOFT} />
          <Text style={styles.welcomeTitle}>Comment pouvons-nous vous aider ?</Text>
          <Text style={styles.welcomeDescription}>
            Choisissez une option ci-dessous pour obtenir l'aide dont vous avez besoin
          </Text>
        </View>

        <HelpCard
          icon="help-outline"
          title="FAQ"
          description="Consultez les questions fréquemment posées et leurs réponses"
          onPress={() => router.push('/screens/ScreensCompany/faq')}
        />


        <HelpCard
          icon="email"
          title="Nous contacter"
          description="Envoyez-nous un email, nous vous répondrons sous 24h"
          onPress={handleEmailSupport}
        />

        <HelpCard
          icon="phone"
          title="Support téléphonique"
          description="Appelez-nous du lundi au vendredi de 8h à 18h"
          onPress={handlePhoneFixCall}
        />

        <View style={styles.emergencySection}>
          <Text style={styles.emergencyTitle}>Besoin d'aide urgente ?</Text>
          <TouchableOpacity 
            style={styles.emergencyButton}
            onPress={handlePhoneCall}
          >
            <MaterialIcons name="phone" size={20} color={COLORS.WHITE} />
            <Text style={styles.emergencyButtonText}>Appeler le support urgent</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.emergencyTitle}></Text>
      </ScrollView>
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
  content: {
    flex: 1,
    backgroundColor: COLORS.WHITE,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 20,
  },
  welcomeSection: {
    alignItems: 'center',
    padding: 20,
    marginBottom: 20,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.DARK_GRAY,
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  welcomeDescription: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  cardIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.BLEU_SOFT + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.DARK_GRAY,
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 14,
    color: '#666',
  },
  emergencySection: {
    marginTop: 20,
    padding: 20,
    backgroundColor: '#FFF8E1',
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
  },
  emergencyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FF9800',
    marginBottom: 12,
  },
  emergencyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF9800',
    padding: 12,
    borderRadius: 8,
  },
  emergencyButtonText: {
    color: COLORS.WHITE,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default HelpSupport;