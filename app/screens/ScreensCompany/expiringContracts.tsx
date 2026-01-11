import { MaterialIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { COLORS } from '../../constants/colors';
import { companyApi } from '../../services/api';

const ExpiringContractsScreen = () => {
  const [contracts, setContracts] = useState([]);
  const [filteredContracts, setFilteredContracts] = useState([]);
  const [selectedContract, setSelectedContract] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { expiringContractsCount } = useLocalSearchParams();
  const [activeTab, setActiveTab] = useState('all');

    // Fonction pour charger les contrats expirants
    const loadExpiringContracts = async () => {
        setLoading(true);
        try {
          const responseSalary = await companyApi.getNetSalarys();
          
          // Log détaillé de la réponse
          console.log('API Response:', JSON.stringify(responseSalary, null, 2));
      
          if (responseSalary.data && responseSalary.data.status === true) {
            const fetchedContracts = responseSalary.data.contracts.contractsEndListe || [];
            
            // Log du nombre de contrats récupérés
            console.log(`Nombre de contrats récupérés : ${fetchedContracts.length}`);
            
            setContracts(fetchedContracts);
            setFilteredContracts(fetchedContracts);
          } else {
            console.error('Structure de données incorrecte ou aucun contrat:', responseSalary);
            // Afficher un message à l'utilisateur si possible
            Alert.alert(
              'Erreur de chargement',
              'Impossible de charger les contrats. Veuillez réessayer.'
            );
          }
        } catch (error) {
          console.error('Erreur lors de la récupération des données:', error);
          // Afficher un message d'erreur à l'utilisateur
          Alert.alert(
            'Erreur de connexion',
            'Vérifiez votre connexion internet et réessayez.'
          );
        } finally {
          setLoading(false);
        }
      };

    // Fonction pour filtrer les contrats par type
    const filterContracts = (category, data = contracts) => {
        setActiveTab(category);
        if (category === 'all') {
          setFilteredContracts(data);
        } else {
          const categoryMap = {
            'cdi': 3,
            'cdd': 4,
            'stage': 2
          };
          const filtered = data.filter(contract => contract.type === categoryMap[category]);
          setFilteredContracts(filtered);
        }
    };

    // Charger les contrats au montage du composant
    useEffect(() => {
        loadExpiringContracts();
    }, []);

    // Fonction pour ouvrir les détails d'un contrat
    const openContractDetails = (contract) => {
        setSelectedContract(contract);
        setModalVisible(true);
    };

    // Fonction pour fermer le modal
    const closeModal = () => {
        setModalVisible(false);
        setSelectedContract(null);
    };

    // Fonction pour formater les dates
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR');
    };

    const duration = (start_date, end_date) => {
        const start = new Date(start_date);
        const end = new Date(end_date);
        
        // Calculer la différence en millisecondes
        const diffTime = end - start;
    
        // Convertir la différence en mois
        const diffMonths = (diffTime / (1000 * 60 * 60 * 24 * 30)); // Approximativement 30 jours par mois
    
        return Math.round(diffMonths); // Arrondir à l'entier le plus proche
    };

    // Fonction pour obtenir la couleur du statut
    const getStatusColor = (status) => {
        switch (status) {
        case 'accept': return COLORS.SUCCESS;
        //case 'decline': return COLORS.ACCENT;
        case 'decline': return COLORS.DANGER;
        default: return COLORS.GRAY;
        }
    };

    // Fonction pour obtenir le libellé du type de contrat
    const getContractTypeLabel = (type) => {
        switch (type) {
        case 3: return 'CDI';
        case 4: return 'CDD';
        case 2: return 'Stage';
        default: return 'Autre type de contrat';
        }
    };

    // Rendu de chaque élément de la liste
    const renderItem = ({ item }) => (
        <TouchableOpacity 
        style={styles.contractItem} 
        onPress={() => openContractDetails(item)}
        >
        <View style={styles.contractHeader}>
            <View style={[
            styles.statusBadge, 
            { backgroundColor: getStatusColor(item.status) }
            ]}>
            <Text style={styles.statusText}>
                {item.status === 'accept' ? 'Actif' : 
                item.status === 'decline' ? 'En fin de contrat' : 'Expiré'}
            </Text>
            </View>
            <Text style={styles.contractTypeLabel}>
            {getContractTypeLabel(item.type)}
            </Text>
        </View>
        
        <View style={styles.contractDetails}>
            <View style={styles.detailItem}>
            <MaterialIcons name="person" size={16} color="#666" />
            <Text style={styles.detailText}>{item.employee_name}</Text>
            </View>
            
            <View style={styles.detailItem}>
            <MaterialIcons name="date-range" size={16} color="#666" />
            <Text style={styles.detailText}>
                Du {formatDate(item.start_date)} au {formatDate(item.end_date)}
            </Text>
            </View>
        </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
          <View style={styles.header}>
              <TouchableOpacity 
                onPress={() => router.back()} 
                style={styles.backButton}
                >
                <MaterialIcons name="arrow-back" size={24} color={COLORS.WHITE} />
              </TouchableOpacity>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={styles.titleContainer}>
                  <Text style={styles.headerTitle}>Contrats finissant ce mois</Text>
                  <Text style={styles.headerSubtitle}>
                    {expiringContractsCount} contrats
                  </Text>
                </View>
                </View>
          </View>

          {/* Onglets de filtrage */}
          <View style={styles.tabContainer}>
              <TouchableOpacity 
              style={[
                  styles.tab, 
                  activeTab === 'all' ? styles.activeTab : null
              ]}
              onPress={() => filterContracts('all')}
              >
              <Text style={[
                  styles.tabText, 
                  activeTab === 'all' ? styles.activeTabText : null
              ]}>Tous</Text>
              </TouchableOpacity>
              <TouchableOpacity 
              style={[
                  styles.tab, 
                  activeTab === 'cdi' ? styles.activeTab : null
              ]}
              onPress={() => filterContracts('cdi')}
              >
              <Text style={[
                  styles.tabText, 
                  activeTab === 'cdi' ? styles.activeTabText : null
              ]}>CDI</Text>
              </TouchableOpacity>
              <TouchableOpacity 
              style={[
                  styles.tab, 
                  activeTab === 'cdd' ? styles.activeTab : null
              ]}
              onPress={() => filterContracts('cdd')}
              >
              <Text style={[
                  styles.tabText, 
                  activeTab === 'cdd' ? styles.activeTabText : null
              ]}>CDD</Text>
              </TouchableOpacity>
              <TouchableOpacity 
              style={[
                  styles.tab, 
                  activeTab === 'stage' ? styles.activeTab : null
              ]}
              onPress={() => filterContracts('stage')}
              >
              <Text style={[
                  styles.tabText, 
                  activeTab === 'stage' ? styles.activeTabText : null
              ]}>Stage</Text>
              </TouchableOpacity>
          </View>

          <View style={styles.content}>
              {loading ? (
              <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color={COLORS.BLEU_SOFT} />
                  <Text style={styles.loadingText}>Chargement des contrats...</Text>
              </View>
              ) : (
              <FlatList
                  data={filteredContracts}
                  renderItem={renderItem}
                  keyExtractor={(item) => item.id.toString()}
                  contentContainerStyle={styles.listContainer}
                  ListEmptyComponent={
                  <Text style={styles.emptyText}>Aucun contrat trouvé</Text>
                  }
                  refreshing={loading}
                  onRefresh={loadExpiringContracts}
              />
              )}
          </View>

          {/* Modal de détails du contrat */}
          <Modal
              animationType="slide"
              transparent={true}
              visible={modalVisible}
              onRequestClose={closeModal}
          >
              <View style={styles.centeredView}>
              <View style={styles.modalView}>
                  {selectedContract && (
                  <>
                      <View style={styles.modalHeader}>
                      <Text style={styles.modalTitle}>Détails du contrat</Text>
                      <TouchableOpacity onPress={closeModal} style={styles.closeButton}>
                          <MaterialIcons name="close" size={24} color={COLORS.DARK} />
                      </TouchableOpacity>
                      </View>
                      
                      <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                      <View style={styles.modalContent}>
                          <View style={styles.statusSection}>
                          <View style={[
                              styles.statusBadgeLarge, 
                              { backgroundColor: getStatusColor(selectedContract.status) }
                          ]}>
                              <Text style={styles.statusTextLarge}>
                              {selectedContract.status === 'accept' ? 'Actif' : 
                              selectedContract.status === 'decline' ? 'En fin de contrat' : 'Expiré'}
                              </Text>
                          </View>
                          </View>
                          
                          <View style={styles.sectionTitle}>
                          <MaterialIcons name="info-outline" size={20} color={COLORS.YELLOW_DCK} />
                          <Text style={styles.sectionTitleText}>Informations du contrat</Text>
                          </View>
                          
                          <View style={styles.infoCard}>
                          <View style={styles.detailRow}>
                              <Text style={styles.detailLabel}>Type:</Text>
                              <Text style={styles.detailValue}>
                              {getContractTypeLabel(selectedContract.type)}
                              </Text>
                          </View>
                          
                          <View style={styles.detailRow}>
                              <Text style={styles.detailLabel}>Employé:</Text>
                              <Text style={styles.detailValue}>{selectedContract.employee_name}</Text>
                          </View>
                          
                          <View style={styles.detailRow}>
                              <Text style={styles.detailLabel}>Période:</Text>
                              <Text style={styles.detailValue}>
                              Du {formatDate(selectedContract.start_date)} au {formatDate(selectedContract.end_date)}
                              </Text>
                          </View>

                          <View style={styles.detailRow}>
                              <Text style={styles.detailLabel}>Durée:</Text>
                              <Text style={styles.detailValue}>
                              {duration(selectedContract.start_date, selectedContract.end_date) } Mois
                              </Text>
                          </View>
                          </View>
                      </View>
                      </ScrollView>
                  </>
                  )}
              </View>
              </View>
          </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
  // Styles similaires à ceux des écrans précédents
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
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.WHITE,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.WHITE,
    marginTop: 5,
  },
  content: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contractDetails: {
    gap: 6,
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
  screenTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    margin: 16,
    color: COLORS.BLEU_CALIRE,
  },
  listContainer: {
    padding: 16,
  },
  requestItem: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.WHITE,
  },
  requestType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.DARK_GRAY,
    marginBottom: 10,
  },
  requestDetails: {
    gap: 6,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#555',
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
    marginTop: 24,
  },
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalView: {
    width: '90%',
    maxHeight: '85%',
    backgroundColor: COLORS.WHITE,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: COLORS.WHITE,
    elevation: 1,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.DARK_GRAY,
  },
  closeButton: {
    padding: 4,
  },
  modalScroll: {
    maxHeight: '70%',  // Assurez-vous de laisser de l'espace pour les boutons
  },
  modalContent: {
    padding: 20,
    paddingBottom: 30,
  },
  statusSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  statusBadgeLarge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  statusTextLarge: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.WHITE,
  },
  sectionTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 12,
    gap: 8,
  },
  sectionTitleText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.BLEU_SOFT,
  },
  infoCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#eeeeee',
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  detailLabel: {
    width: '40%',
    fontSize: 15,
    color: '#666',
  },
  detailValue: {
    flex: 1,
    fontSize: 15,
    color: COLORS.DARK_GRAY,
    fontWeight: '500',
  },
  reasonBox: {
    backgroundColor: '#f9f9f9',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.BLEU_SOFT,
  },
  reasonText: {
    fontSize: 15,
    color: COLORS.DARK_GRAY,
    lineHeight: 22,
  },
  fileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#f0f0f0',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  fileButtonText: {
    color: COLORS.BLEU_SOFT,
    fontSize: 14,
    fontWeight: '500',
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#eeeeee',
    backgroundColor: COLORS.WHITE,
  },
  actionButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    marginHorizontal: 8,
  },
  approveButton: {
    backgroundColor: COLORS.SUCCESS,
  },
  rejectButton: {
    backgroundColor: COLORS.DANGER,
  },
  pendingButton: {
    backgroundColor: COLORS.ACCENT,
  },
  actionButtonText: {
    color: COLORS.WHITE,
    fontWeight: 'bold',
    fontSize: 15,
  },
  activeStatusButton: {
    opacity: 0.6,
    elevation: 0,
  },  
  // Styles spécifiques pour les contrats
  contractItem: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  contractHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.WHITE,
  },
  contractTypeLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.DARK_GRAY,
  },
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: COLORS.BLEU_SOFT,
    paddingVertical: 10,
  },
  tab: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  activeTab: {
    backgroundColor: COLORS.WHITE,
  },
  tabText: {
    color: COLORS.WHITE,
    fontWeight: '500',
  },
  activeTabText: {
    color: COLORS.BLEU_SOFT,
  },

});

export default ExpiringContractsScreen;