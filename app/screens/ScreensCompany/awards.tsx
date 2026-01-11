import { FontAwesome5, Ionicons, MaterialIcons } from '@expo/vector-icons';
import { NavigationProp } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from 'react-native';
import { COLORS } from '../../constants/colors';
import { companyApi } from '../../services/api';

// Type pour les données des employés
interface Employee {
  id: string;
  name: string;
  designation_name: string;
  department_name: string;
  award_type_name: string;
  avatar: string;
  isStarPerformer: string;
}

// Type pour les types de récompenses
interface AwardType {
  id: string;
  name: string;
}

interface RewardsScreenProps {
  navigation: NavigationProp<any>;
}

const RewardsScreen = ({ navigation }: RewardsScreenProps) => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [typeAward, setTypeAward] = useState<AwardType[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [employeesinfo, setEmployeesInfo] = useState<Employee[]>([]);
  const [activeTab, setActiveTab] = useState('all');
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [selectedAwardType, setSelectedAwardType] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchEmployeeData = async () => {
    setLoading(true);
    try {
      const response = await companyApi.getEmployeesInfo();
      setEmployeesInfo(response.data.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des données:', error);
      setError('Impossible de charger les données des employés. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour récupérer les types de récompenses
  const fetchTypeRewards = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await companyApi.getTypeRewars();
      setTypeAward(response.data.data || []);
    } catch (error) {
      console.error('Erreur lors de la récupération des types de récompenses:', error);
      setError('Impossible de charger les types de récompenses. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour récupérer les données des employés récompensés
  const fetchEmployeeRewards = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await companyApi.getEmployeeRewards();
      setEmployees(response.data.data || []);
    } catch (error) {
      console.error('Erreur lors de la récupération des récompenses:', error);
      setError('Impossible de charger les données des récompenses. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour rafraîchir toutes les données
  const refreshAllData = async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        fetchEmployeeRewards(),
        fetchTypeRewards(),
        fetchEmployeeData()
      ]);
    } catch (error) {
      console.error('Erreur lors du rafraîchissement des données:', error);
    } finally {
      setRefreshing(false);
    }
  };

  // Utiliser useEffect pour appeler les fonctions au chargement du composant
  useEffect(() => {
    fetchEmployeeRewards();
    fetchTypeRewards();
    fetchEmployeeData();
  }, []);

  // Filtrer d'abord par onglet actif
  const filteredByTab = activeTab === 'stars'
    ? employees.filter(emp => emp.isStarPerformer)
    : employeesinfo;

  // Puis filtrer par recherche si nécessaire
  const filteredEmployees = searchQuery 
    ? filteredByTab.filter(employee => (
        employee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (employee.designation_name && 
        employee.designation_name.toLowerCase().includes(searchQuery.toLowerCase()))
      ))
    : filteredByTab;

  // Fonction pour attribuer une récompense à un employé
  const handleCreateAward = async (employeeId, awardTypeId) => {
    try {
      setLoading(true);
      
      // Make sure you're sending the authentication token with your request
      const result = await companyApi.rewardEmployee(employeeId, awardTypeId);
      
      if (result.data && result.data.success) {
        await fetchEmployeeRewards(); // Refresh data after successful reward
        Alert.alert('Succès', `Récompense attribuée avec succès à ${selectedEmployee?.name} !`);
        setModalVisible(false); // Close modal after attribution
        setSelectedAwardType(null); // Reset award type
      } else {
        Alert.alert('Erreur', result.data?.message || 'Erreur lors de l\'enregistrement de la récompense');
      }
    } catch (error) {
      console.error('Erreur lors de l\'attribution de la récompense:', error);
      
      // More detailed error logging
      if (error.response) {
        console.error('Réponse d\'erreur:', error.response.data);
        console.error('Status code:', error.response.status);
      }
      
      Alert.alert('Erreur', 'Impossible d\'attribuer la récompense. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  // Gérer l'appui sur le bouton récompense
  const handleRewardButtonPress = (employee: Employee) => {
    if (employee.award_type_name) {
      Alert.alert('Information', `${employee.name} a déjà une récompense: ${employee.award_type_name}`);
    } else {
      setSelectedEmployee(employee);
      setModalVisible(true);
    }
  };

  // Gestion des états d'erreur et de chargement
  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={COLORS.WHITE} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Récompenses</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={[styles.content, styles.center]}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={refreshAllData}>
            <Text style={styles.retryButtonText}>Réessayer</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={COLORS.WHITE} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Récompenses</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={[styles.content, styles.loadingContainer]}>
          <ActivityIndicator size="large" color={COLORS.BLEU_SOFT} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.WHITE} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Récompenses</Text>
        <View style={{ width: 24 }} />
      </View>
      <View style={styles.content}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher un employé..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#999"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearButton}>
              <Ionicons name="close-circle" size={20} color="#666" />
            </TouchableOpacity>
          )}
        </View>
        {/* Carte résumé */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryContent}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{employeesinfo.length}</Text>
              <Text style={styles.summaryLabel}>Employés</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{employees.filter(e => e.isStarPerformer).length}</Text>
              <Text style={styles.summaryLabel}>Stars</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{typeAward.length}</Text>
              <Text style={styles.summaryLabel}>Trophées</Text>
            </View>
          </View>
        </View>

        {/* Onglets de filtrage */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'all' && styles.activeTab]}
            onPress={() => setActiveTab('all')}
          >
            <Text style={[styles.tabText, activeTab === 'all' && styles.activeTabText]}>Tous</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'stars' && styles.activeTab]}
            onPress={() => setActiveTab('stars')}
          >
            <Text style={[styles.tabText, activeTab === 'stars' && styles.activeTabText]}>
              Lauréat <FontAwesome5 name="star" size={12} color={activeTab === 'stars' ? COLORS.BLEU_SOFT : '#9E9E9E'} />
            </Text>
          </TouchableOpacity>
        </View>

        {/* Liste des employés */}
        <FlatList
          data={filteredEmployees}
          keyExtractor={(item) => item.id.toString()}
          removeClippedSubviews={true}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refreshAllData}
              colors={[COLORS.BLEU_SOFT]}
            />
          }
          renderItem={({ item }) => (
            <View style={styles.employeeCard}>
              <View style={styles.employeeInfo}>
                <Image 
                  source={
                    item?.avatar 
                      ? { uri: `https://dc-knowing.com/RHFLOW/storage/uploads/avatar/${item.avatar}` }
                      : { uri: 'https://dc-knowing.com/RHFLOW/storage/uploads/avatar/avatar.png' }
                  }
                  style={styles.avatar} 
                />
                <View style={styles.employeeDetails}>
                  <View style={styles.nameRow}>
                    <Text style={styles.employeeName}>{item.name}</Text>
                    {item.isStarPerformer && (
                      <FontAwesome5 name="star" size={12} color="#FFD700" solid style={styles.starIcon} />
                    )}
                  </View>
                  <Text style={styles.employeePosition}>{item.designation_name}</Text>
                  <Text style={styles.employeeDepartment}>{item.department_name}</Text>
                  {item?.isStarPerformer && item.award_type_name && (
                    <Text style={[styles.employeeName, { color: COLORS.SUCCESS }]}>
                      <MaterialIcons name="emoji-events" size={20} color={COLORS.YELLOW_DCK} />
                      {' ' + item.award_type_name}
                    </Text>
                  )}
                </View>
              </View>
              <TouchableOpacity
                style={styles.rewardButton}
                onPress={() => handleRewardButtonPress(item)}
              >
                <LinearGradient
                  colors={[COLORS.BLEU_SOFT, COLORS.BLEU_CALIRE]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.rewardButtonGradient}
                >
                  <FontAwesome5 name="trophy" size={16} color="#fff" />
                  <Text style={styles.rewardButtonText}>Récompenser</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )}
          contentContainerStyle={styles.employeeListContent}
          style={styles.employeeList}
        />
        
        {/* Modal pour sélectionner le type de récompense */}
        <Modal
          animationType="fade"
          transparent={true}
          visible={modalVisible}
          onRequestClose={() => setModalVisible(false)}
        >
          <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
            <View style={styles.modalOverlay}>
              <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
                <View style={styles.modalContent}>
                  {selectedEmployee && (
                    <>
                      <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Attribuer une récompense</Text>
                        <Text style={styles.modalSubtitle}>
                          Choisissez un type de récompense pour {selectedEmployee.name}
                        </Text>
                      </View>
                      
                      <View style={styles.awardTypeContainer}>
                        {typeAward.length > 0 ? (
                          <FlatList
                            data={typeAward}
                            keyExtractor={(item) => item.id.toString()}
                            renderItem={({ item }) => (
                              <TouchableOpacity
                                style={[
                                  styles.awardTypeButton,
                                  selectedAwardType === item.id && styles.selectedAwardTypeButton
                                ]}
                                onPress={() => setSelectedAwardType(item.id)}
                              >
                                <MaterialIcons 
                                  name="emoji-events" 
                                  size={20} 
                                  color={selectedAwardType === item.id ? '#fff' : COLORS.SUCCESS} 
                                />
                                <Text 
                                  style={[
                                    styles.awardTypeText,
                                    selectedAwardType === item.id && styles.selectedAwardTypeText
                                  ]}
                                >
                                  {item.name}
                                </Text>
                              </TouchableOpacity>
                            )}
                            numColumns={2}
                            contentContainerStyle={styles.awardTypeList}
                          />
                        ) : (
                          <Text style={styles.noAwardsText}>
                            Aucun type de récompense disponible
                          </Text>
                        )}
                      </View>
                      
                      <View style={styles.modalActions}>
                        <TouchableOpacity 
                          style={[styles.modalButton, styles.cancelButton]}
                          onPress={() => setModalVisible(false)}
                        >
                          <Text style={styles.cancelButtonText}>Annuler</Text>
                        </TouchableOpacity>
                        
                        <TouchableOpacity 
                          style={[
                            styles.modalButton, 
                            styles.confirmButton,
                            !selectedAwardType && styles.disabledButton
                          ]}
                          disabled={!selectedAwardType}
                          onPress={() => handleCreateAward(selectedEmployee.id, selectedAwardType)}
                        >
                          <Text style={styles.confirmButtonText}>Confirmer</Text>
                        </TouchableOpacity>
                      </View>
                    </>
                  )}
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </Modal>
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
  summaryCard: {
    marginHorizontal: 20,
    marginTop: 20,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  summaryContent: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.BLEU_SOFT,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#9E9E9E',
    marginTop: 4,
  },
  divider: {
    height: 40,
    width: 1,
    backgroundColor: '#E0E0E0',
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 10,
    backgroundColor: '#F0F0F0',
    borderRadius: 25,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 25,
  },
  activeTab: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#9E9E9E',
  },
  activeTabText: {
    color: COLORS.BLEU_SOFT,
    fontWeight: '600',
  },
  employeeListContent: {
    padding: 16,
    paddingBottom: 32, 
  },
  employeeList: {
    flex: 1,
    width: '100%',
  },
  employeeCard: {
    backgroundColor: COLORS.BORDER,
    borderRadius: 16,
    marginTop: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  employeeInfo: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 12,
  },
  employeeDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  employeeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 6,
  },
  starIcon: {
    marginTop: 2,
  },
  employeePosition: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  employeeDepartment: {
    fontSize: 13,
    color: '#888',
    marginTop: 2,
  },
  pointsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  errorText: {
    fontSize: 16,
    color: '#FF6B6B',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: COLORS.BLEU_SOFT,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  pointsText: {
    marginLeft: 4,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.BLEU_SOFT,
  },
  rewardButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  rewardButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  rewardButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
    marginLeft: 8,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f2f5',
    borderRadius: 10,
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 12,
    height: 44,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 8,
    color: COLORS.GRAY,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    color: COLORS.DARK_GRAY,
    fontFamily: 'regular',
    fontSize: 15,
  },
  clearButton: {
    padding: 4,
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  modalHeader: {
    marginBottom: 16,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
    color: COLORS.BLEU_SOFT,
  },
  modalSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    color: '#666',
    marginBottom: 8,
  },
  awardTypeContainer: {
    maxHeight: 300,
  },
  awardTypeList: {
    paddingVertical: 8,
  },
  awardTypeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginHorizontal: 6,
    marginVertical: 6,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    flex: 1,
  },
  selectedAwardTypeButton: {
    backgroundColor: COLORS.BLEU_SOFT,
    borderColor: COLORS.BLEU_SOFT,
  },
  awardTypeText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginLeft: 8,
  },
  selectedAwardTypeText: {
    color: '#fff',
  },
  noAwardsText: {
    textAlign: 'center',
    fontSize: 14,
    color: '#888',
    padding: 20,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 10,
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '500',
    fontSize: 16,
  },
  confirmButton: {
    backgroundColor: COLORS.BLEU_SOFT,
  },
  confirmButtonText: {
    color: '#fff',
    fontWeight: '500',
    fontSize: 16,
  },
  disabledButton: {
    backgroundColor: '#CCCCCC',
    opacity: 0.7,
  },
  pointageButton: {
    backgroundColor: '#4CAF50',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  pointageButtonText: {
    color: '#ffffff',
    fontWeight: '500',
    fontSize: 16,
  },
});

export default RewardsScreen;