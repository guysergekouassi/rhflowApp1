import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Image, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../constants/colors';

const EmployeeDetails = () => {
  // Récupérer les paramètres de navigation
  const { employee } = useLocalSearchParams();
  const employeeData = JSON.parse(employee);
  const router = useRouter(); // Utiliser le hook useRouter

  return (
    <SafeAreaView style={styles.container}>
      {/* En-tête avec flèche de retour */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.WHITE} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Détails de l'employé</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        {/* Informations de l'employé */}
        <View style={styles.detailsContainer}>
          <View style={styles.employeeInfo}>
            <Image source={
              employeeData?.avatar 
                ? { uri: `https://dc-knowing.com/GRH_TEST/storage/uploads/avatar/${employeeData.avatar}` }
                : { uri: 'https://dc-knowing.com/GRH_TEST/storage/uploads/avatar/avatar.png' }
              }
              style={styles.avatar} 
            />
          </View>
          <Text style={styles.employeeName}>{employeeData.name}</Text>

          {/* Liste des détails */}
          <View style={styles.detailsList}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Salaire brut</Text>
              <Text style={styles.detailValue}>{employeeData.salary_brut ? employeeData.salary_brut.toLocaleString('fr-FR').replace(/\u00A0/g, ' ') : 'N/A'} XOF</Text>
            </View>
            <View style={styles.divider} />

            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Total retenue</Text>
              <Text style={styles.detailValue}>{employeeData.total_retenue.toLocaleString('fr-FR') || 'N/A'} XOF</Text>
            </View>
            <View style={styles.divider} />

            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>CNPS employé</Text>
              <Text style={styles.detailValue}>{employeeData.cnps_emp.toLocaleString('fr-FR') || 'N/A'} XOF</Text>
            </View>
            <View style={styles.divider} />

            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>CMU employé</Text>
              <Text style={styles.detailValue}>{employeeData.cmu_emp.toLocaleString('fr-FR') || 'N/A'} XOF</Text>
            </View>
            <View style={styles.divider} />

            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Net payable</Text>
              <Text style={styles.detailValue}>{employeeData.net_payble.toLocaleString('fr-FR') || 'N/A'} XOF</Text>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

// Styles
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
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    padding: 16,
    backgroundColor: COLORS.WHITE,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  employeeInfo: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 30,
  },
  detailsContainer: {
    padding: 16,
  },
  employeeName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  detailsList: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  detailLabel: {
    fontSize: 16,
    color: '#666666',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 16,
    color: '#333333',
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#EEEEEE',
    marginVertical: 8,
  },
});

export default EmployeeDetails;