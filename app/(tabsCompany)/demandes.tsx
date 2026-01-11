import { Ionicons, MaterialIcons } from '@expo/vector-icons';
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
import { COLORS } from '../constants/colors';
import { companyApi, leaveApi, notificationApi } from '../services/api';

import { useRouter } from 'expo-router';



const LeaveRequestScreen = () => {
  const [requests, setRequests] = useState([]);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const [updating, setUpdating] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [activeTab, setActiveTab] = useState('all');

  // Fonction pour charger les demandes
  const loadRequests = async () => {
    setLoading(true);
    try {
      const response = await leaveApi.getRequestCompany();
      setRequests(response.data.data);
      filterRequests('all', response.data.data);
    } catch (error) {
      console.error('Erreur lors du chargement des demandes:', error);
      Alert.alert('Erreur', 'Impossible de charger les demandes');
    } finally {
      setLoading(false);
    }
  };

  // Charger les demandes au montage du composant
  useEffect(() => {
    loadRequests();
  }, []);

  // Récupérer le nombre de notifications non lues
  const fetchUnreadNotifications = async () => {
    try {
      const response = await notificationApi.getUnreadCountCom();
      setUnreadNotifications(response.data.unread_count);
    } catch (error) {
      console.error('Erreur lors de la récupération des notifications:', error);
    }
  };

  // Charger les notifications une fois que les données utilisateur sont disponibles
  useEffect(() => {
    if (loadRequests) {
      fetchUnreadNotifications();
    }
  }, [loadRequests]);

  // Fonction pour filtrer les demandes par catégorie
  const filterRequests = (category, data = requests) => {
    setActiveTab(category);
    if (category === 'all') {
      setFilteredRequests(data);
    } else {
      const filtered = data.filter(request => request.categorie_id === category);
      setFilteredRequests(filtered);
    }
  };

  // Fonction pour ouvrir les détails d'une demande
  const openRequestDetails = (request) => {
    setSelectedRequest(request);
    setModalVisible(true);
  };

  // Fonction pour fermer le modal
  const closeModal = () => {
    setModalVisible(false);
    setSelectedRequest(null);
  };

  // Fonction pour mettre à jour le statut d'une demande
  const updateRequestStatus = async (requestId, newStatus) => {
    // Ne rien faire si le statut est déjà celui demandé
    if (selectedRequest.status === newStatus) return;
    
    setUpdating(true);
    try {
      // Implémenter l'appel API pour mettre à jour le statut
      const responseStatut = await companyApi.updateRequestStatus(requestId, { status: newStatus });
      
      // Vérifiez la réponse de l'API si nécessaire
      if (responseStatut.data.status) {
        // Mettre à jour la liste localement
        setRequests(requests.map(req => 
          req.id === requestId ? { ...req, status: newStatus } : req
        ));
        
        // Mettre à jour la demande sélectionnée
        setSelectedRequest(prev => ({ ...prev, status: newStatus }));
        
        // Message personnalisé en fonction du nouveau statut
        let statusMsg = newStatus === 'Approved' ? 'approuvée' : 
                        newStatus === 'Rejected' ? 'refusée' : 'mise en attente';
        Alert.alert('Succès', `La demande a été ${statusMsg}`);
        setModalVisible(false);
        setSelectedRequest(null);
        loadRequests();
      } else {
        throw new Error('Échec de la mise à jour');
      }
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut:', error);
      Alert.alert('Erreur', 'Impossible de mettre à jour le statut');
    } finally {
      setUpdating(false);
    }
  };

  // Fonction pour obtenir le nom de la catégorie
  const getCategoryName = (categoryId) => {
    switch (categoryId) {
      case 'absence':
        return 'Absence';
      case 'pret':
        return 'Prêt';
      case 'autre':
        return 'Autre';
      default:
        return categoryId;
    }
  };

  // Fonction pour obtenir le nom du type de demande
  const getRequestTypeName = (typeId) => {
    switch (typeId) {
      case 'maladie': return "Maladie";
      case 'rdv_medical': return "Rendez-vous médical";
      case 'urgence_familiale': return "Urgence familiale";
      case 'formation': return "Formation";
      case 'pret_person': return "Prêt personnel";
      case 'avance_sala': return "Avance sur salaire";
      case 'avance_salaire': return "Avance sur salaire";
      case 'pret_immobilier': return "Prêt immobilier";
      case 'urgence_fam': return "Urgence familiale";
      case 'materiel': return "Matériel de travail";
      case 'formation_demande': return "Demande de formation";
      case 'amenagement_horaire': return "Aménagement horaire";
      case 'autre': return "Autre";
      default:
        return typeId;
    }
  };

  // Fonction pour formater le montant
  const formatAmount = (amount) => {
    return new Intl.NumberFormat('fr-FR', { 
      style: 'currency', 
      currency: 'XOF'
    }).format(amount);
  };

  // Obtenir la couleur en fonction du statut
  const getStatusColor = (status) => {
    switch (status) {
      case 'APPROVED': return COLORS.SUCCESS;
      case 'PENDING': return COLORS.ACCENT;
      case 'REJECTED': return COLORS.DANGER;
      case 'Approved': return COLORS.SUCCESS;
      case 'Pending': return COLORS.ACCENT;
      case 'Rejected': return COLORS.DANGER;
      case 'Terminé': return COLORS.TURQUOISE;
      default: return COLORS.GRAY;
    }
  };

  // Obtenir la couleur en fonction du statut
  const getLabelColor = (categoryId) => {
    switch (categoryId) {
      case 'absence': return COLORS.TURQUOISE;
      case 'pret': return COLORS.DANGER;
      case 'autre': return COLORS.BLEU_CALIRE;
      default: return COLORS.TURQUOISE;
    }
  };

  // Fonction pour obtenir le style en fonction du label
  const getLabelStyle = (categoryId) => {
    const backgroundColor = getLabelColor(categoryId);
    return { backgroundColor };
  };

  // Fonction pour obtenir le style en fonction du statut
  const getStatusStyle = (status) => {
    const backgroundColor = getStatusColor(status);
    return { backgroundColor };
  };

  // Fonction pour rendre chaque élément de la liste
  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.requestItem} 
      onPress={() => openRequestDetails(item)}
    >
      <View style={styles.requestHeader}>
        <View style={[styles.categoryBadge, getLabelStyle(item.categorie_id)]}>
          <Text style={styles.categoryText}>{getCategoryName(item.categorie_id)}</Text>
        </View>
        <View style={[styles.statusBadge, getStatusStyle(item.status)]}>
          <Text style={styles.statusText}>
            {item.status === 'Approved' ? 'Approuvé' : 
             item.status === 'Pending' ? 'En attente':
             item.status === 'Rejected' ? 'Rejeté' : 'Terminé'}
          </Text>
        </View>
      </View>
      
      <Text style={styles.requestType}>{getRequestTypeName(item.demande_type_id)}</Text>
      
      <View style={styles.requestDetails}>
        <View style={styles.detailItem}>
          <MaterialIcons name="person" size={16} color="#666" />
          <Text style={styles.detailText}>Employé {item.employee_name}</Text>
        </View>
        
        <View style={styles.detailItem}>
          <MaterialIcons name="date-range" size={16} color="#666" />
          <Text style={styles.detailText}>
            {formatDate(item.start_date)}
            {item.start_date !== item.end_date ? ` - ${formatDate(item.end_date)}` : ''}
          </Text>
        </View>
        
        {parseFloat(item.montant) > 0 && (
          <View style={styles.detailItem}>
            <MaterialIcons name="account-balance-wallet" size={16} color="#666" />
            <Text style={styles.detailText}>{formatAmount(item.montant)}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  // Fonction pour formater les dates
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
  };

  // Fonction pour formater la date et l'heure
  const formatDateTime = (dateTimeString) => {
    if (!dateTimeString) return '';
    const date = new Date(dateTimeString);
    return date.toLocaleString('fr-FR');
  };

  // Fonction pour traduire le statut
  const translateStatus = (status) => {
    switch (status) {
      case 'Approved': return 'Approuvé';
      case 'Pending': return 'En attente';
      case 'Rejected': return 'Rejeté';
      default: return status;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.headerTitle}>Listing Demandes</Text>
        </View>
        <TouchableOpacity 
          onPress={() => router.push('/screens/ScreensCompany/notification')}
          style={styles.notificationButton}
        >
          <Ionicons name="notifications-outline" size={24} color="#000" />
          {unreadNotifications > 0 && (
            <View style={styles.badgeContainer}>
              <Text style={styles.badgeText}>
                {unreadNotifications > 99 ? '99+' : unreadNotifications}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
       {/* Nouveaux onglets de catégorie */}
       <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[
            styles.tab, 
            activeTab === 'all' ? styles.activeTab : null
          ]}
          onPress={() => filterRequests('all')}
        >
          <Text style={[
            styles.tabText, 
            activeTab === 'all' ? styles.activeTabText : null
          ]}>Toutes</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[
            styles.tab, 
            activeTab === 'absence' ? styles.activeTab : null
          ]}
          onPress={() => filterRequests('absence')}
        >
          <Text style={[
            styles.tabText, 
            activeTab === 'absence' ? styles.activeTabText : null
          ]}>Absence</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[
            styles.tab, 
            activeTab === 'pret' ? styles.activeTab : null
          ]}
          onPress={() => filterRequests('pret')}
        >
          <Text style={[
            styles.tabText, 
            activeTab === 'pret' ? styles.activeTabText : null
          ]}>Prêt</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[
            styles.tab, 
            activeTab === 'autre' ? styles.activeTab : null
          ]}
          onPress={() => filterRequests('autre')}
        >
          <Text style={[
            styles.tabText, 
            activeTab === 'autre' ? styles.activeTabText : null
          ]}>Autre</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.BLEU_SOFT} />
            <Text style={styles.loadingText}>Chargement des demandes...</Text>
          </View>
        ) : (
          <FlatList
            data={filteredRequests}
            renderItem={renderItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.listContainer}
            ListEmptyComponent={
              <Text style={styles.emptyText}>Aucune demande trouvée</Text>
            }
            refreshing={loading}
            onRefresh={loadRequests}
          />
        )}
      </View>
      {/* Modal de détails */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}
      >
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
            {selectedRequest && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Détails de la demande</Text>
                  <TouchableOpacity onPress={closeModal} style={styles.closeButton}>
                    <MaterialIcons name="close" size={24} color={COLORS.DARK} />
                  </TouchableOpacity>
                </View>
                
                <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                  <View style={styles.modalContent}>
                    <View style={styles.statusSection}>
                      <View style={[styles.statusBadgeLarge, getStatusStyle(selectedRequest.status)]}>
                        <Text style={styles.statusTextLarge}>
                          {selectedRequest.status === 'Approved' ? 'Approuvé' : 
                           selectedRequest.status === 'Pending' ? 'En attente':
                           selectedRequest.status === 'Rejected' ? 'Rejeté' : 'Terminé'}
                        </Text>
                      </View>
                    </View>
                    
                    <View style={styles.sectionTitle}>
                      <MaterialIcons name="info-outline" size={20} color={COLORS.YELLOW_DCK} />
                      <Text style={styles.sectionTitleText}>Informations générales</Text>
                    </View>
                    
                    <View style={styles.infoCard}>
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Catégorie:</Text>
                        <Text style={styles.detailValue}>{getCategoryName(selectedRequest.categorie_id)}</Text>
                      </View>
                      
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Type:</Text>
                        <Text style={styles.detailValue}>{getRequestTypeName(selectedRequest.demande_type_id)}</Text>
                      </View>
                      
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Employé:</Text>
                        <Text style={styles.detailValue}>{selectedRequest.employee_name}</Text>
                      </View>
                      
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Période:</Text>
                        <Text style={styles.detailValue}>
                          {formatDate(selectedRequest.start_date)} 
                          {selectedRequest.start_date !== selectedRequest.end_date 
                            ? ` au ${formatDate(selectedRequest.end_date)}` 
                            : ''}
                        </Text>
                      </View>
                      
                      {parseFloat(selectedRequest.montant) > 0 && (
                        <View style={styles.detailRow}>
                          <Text style={styles.detailLabel}>Montant:</Text>
                          <Text style={styles.detailValue}>{formatAmount(selectedRequest.montant)}</Text>
                        </View>
                      )}
                    </View>
                    
                    <View style={styles.sectionTitle}>
                      <MaterialIcons name="description" size={20} color={COLORS.YELLOW_DCK} />
                      <Text style={styles.sectionTitleText}>Motif de la demande</Text>
                    </View>
                    
                    <View style={styles.reasonBox}>
                      <Text style={styles.reasonText}>{selectedRequest.demande_reason}</Text>
                    </View>
                    
                    {selectedRequest.file_path && (
                      <>
                        <View style={styles.sectionTitle}>
                          <MaterialIcons name="attach-file" size={20} color={COLORS.YELLOW_DCK} />
                          <Text style={styles.sectionTitleText}>Document joint</Text>
                        </View>
                        
                        <TouchableOpacity style={styles.fileButton}>
                          <MaterialIcons name="insert-drive-file" size={24} color={COLORS.YELLOW_DCK} />
                          <Text style={styles.fileButtonText}>Voir le document</Text>
                        </TouchableOpacity>
                      </>
                    )}
                    
                    <View style={styles.sectionTitle}>
                      <MaterialIcons name="history" size={20} color={COLORS.YELLOW_DCK} />
                      <Text style={styles.sectionTitleText}>Historique</Text>
                    </View>
                    
                    <View style={styles.infoCard}>
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Créée le:</Text>
                        <Text style={styles.detailValue}>{formatDateTime(selectedRequest.created_at)}</Text>
                      </View>
                      
                      <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Mise à jour:</Text>
                        <Text style={styles.detailValue}>{formatDateTime(selectedRequest.updated_at)}</Text>
                      </View>
                    </View>
                  </View>
                </ScrollView>
                
                {/* Boutons d'action fixes en bas du modal - Toujours visibles */}
                <View style={styles.modalFooter}>
                  <TouchableOpacity 
                    style={[
                      styles.actionButton, 
                      styles.approveButton,
                      selectedRequest.status === 'Approved' ? styles.activeStatusButton : null
                    ]}
                    onPress={() => updateRequestStatus(selectedRequest.id, 'Approved')}
                    disabled={updating || selectedRequest.status === 'Approved'}
                  >
                    {updating && selectedRequest.status !== 'Approved' ? (
                      <ActivityIndicator size="small" color={COLORS.WHITE} />
                    ) : (
                      <MaterialIcons name="check-circle" size={24} color={COLORS.WHITE} />
                    )}
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={[
                      styles.actionButton, 
                      styles.pendingButton,
                      selectedRequest.status === 'Pending' ? styles.activeStatusButton : null
                    ]}
                    onPress={() => updateRequestStatus(selectedRequest.id, 'Pending')}
                    disabled={updating || selectedRequest.status === 'Pending'}
                  >
                    {updating && selectedRequest.status !== 'Pending' ? (
                      <ActivityIndicator size="small" color={COLORS.WHITE} />
                    ) : (
                      <MaterialIcons name="hourglass-empty" size={24} color={COLORS.WHITE} />
                    )}
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={[
                      styles.actionButton, 
                      styles.rejectButton,
                      selectedRequest.status === 'Rejected' ? styles.activeStatusButton : null
                    ]}
                    onPress={() => updateRequestStatus(selectedRequest.id, 'Rejected')}
                    disabled={updating || selectedRequest.status === 'Rejected'}
                  >
                    {updating && selectedRequest.status !== 'Rejected' ? (
                      <ActivityIndicator size="small" color={COLORS.WHITE} />
                    ) : (
                      <MaterialIcons name="cancel" size={24} color={COLORS.WHITE} />
                    )}
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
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
  content: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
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
   // Nouveaux styles pour les onglets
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

export default LeaveRequestScreen;