import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, FlatList, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../constants/colors';
import { leaveApi, timesheetApi } from '../../services/api';


const DemandesScreen = () => {
  const router = useRouter();
  const [demandes, setDemandes] = useState([]);
  const [timesheetRequests, setTimesheetRequests] = useState([]);
  const [activeTab, setActiveTab] = useState('pret'); // 'pret', 'absence', 'autre'
  const [isLoading, setIsLoading] = useState(true);
  const [approvedCount, setApprovedCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [rejectedCount, setRejectedCount] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDemande, setSelectedDemande] = useState(null);

  useEffect(() => {
    fetchDemandesRequests();
    fetchTimesheetCounts();
  }, [activeTab]);

  const fetchDemandesRequests = async () => {
    setIsLoading(true);
    try {
      const responseDemandes = await leaveApi.getDemandesRequests();
      // Ici, il faut récupérer le tableau qui est dans la propriété "data" de la réponse
      setDemandes(responseDemandes.data.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des demandes:', error);
      Alert.alert('Erreur', 'Impossible de charger les demandes');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTimesheetCounts = async () => {
    setIsLoading(true);
    try {
      const approvedResponse = await timesheetApi.getCountTimesheetApprv();
      const pendingResponse = await timesheetApi.getCountTimesheetPend();
      const rejectedResponse = await timesheetApi.getCountTimesheetRejc();

      setApprovedCount(approvedResponse.data);
      setPendingCount(pendingResponse.data);
      setRejectedCount(rejectedResponse.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des comptes de feuilles de temps:', error);
      Alert.alert('Erreur', 'Impossible de charger les comptes de feuilles de temps');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredDemandes = () => {
    const demandesArray = Array.isArray(demandes) ? demandes : [];

    if (demandesArray.length === 0) return [];
    
    // Filtrer les demandes selon la catégorie active
    if (activeTab === 'pret') return demandesArray.filter(item => item.categorie_id === 'pret');
    if (activeTab === 'absence') return demandesArray.filter(item => item.categorie_id === 'absence');
    if (activeTab === 'autre') return demandesArray.filter(item => item.categorie_id === 'autre');
    return [];
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'APPROVED': return COLORS.SUCCESS;
      case 'PENDING': return COLORS.ACCENT;
      case 'REJECTED': return COLORS.DANGER;
      case 'Approuvé': return COLORS.SUCCESS;
      case 'Pending': return COLORS.ACCENT;
      case 'Réjété': return COLORS.DANGER;
      case 'Terminé': return COLORS.TURQUOISE;
      default: return COLORS.GRAY;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR');
  };

  const getCategoryTitle = (categorie_id) => {
    switch (categorie_id) {
      case 'pret': return "Prêt";
      case 'absence': return "Absence";
      case 'autre': return "Autre";
      default: return "Demande";
    }
  };

  const getDemandesTypeTitle = (demande_type_id) =>{
    switch (demande_type_id) {
      case 'maladie': return "Maladie";
      case 'rdv_medical': return "Rendez-vous médical";
      case 'urgence_familiale': return "Urgence familiale";
      case 'formation': return "Formation";
      case 'pret_person': return "Prêt personnel";
      case 'avance_salaire': return "Avance sur salaire";
      case 'pret_immobilier': return "Prêt immobilier";
      case 'materiel': return "Matériel de travail";
      case 'formation_demande': return "Demande de formation";
      case 'amenagement_horaire': return "Aménagement horaire";
      case 'autre': return "Autre";
      default: return "Demande Type";
    }
  }

  const renderDemandeItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.requestCard}
      onPress={() => {
        setSelectedDemande(item);
        setModalVisible(true);
      }}
    >
      <View style={styles.requestHeader}>
        <Text style={styles.requestType}>
          {/* Afficher le type de demande selon demande_type_id ou un titre générique */}
          {item.title || getCategoryTitle(item.categorie_id)}
        </Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>
            {item.status === 'Approuvé' ? 'Approuvé' : 
             item.status === 'Pending' ? 'En attente':
             item.status === 'Réjété' ? 'Rejeté' : 'Terminé'}
          </Text>
        </View>
      </View>
      
      <View style={styles.dateContainer}>
        <Text style={styles.dateLabel}>Du:</Text>
        <Text style={styles.dateValue}>{formatDate(item.start_date)}</Text>
        
        <Text style={styles.dateLabel}>Au:</Text>
        <Text style={styles.dateValue}>{formatDate(item.end_date)}</Text>
      </View>
      
      <View style={styles.detailRow}>
        {item.categorie_id === 'pret' && (
          <Text style={styles.daysCount}>Montant: {item.montant.toLocaleString()} FCFA</Text>
        )}
        {item.categorie_id !== 'pret' && (
          <Text style={styles.daysCount}>
            {/* Calcul des jours entre les dates */}
            {Math.ceil((new Date(item.end_date) - new Date(item.start_date)) / (1000 * 60 * 60 * 24) + 1)} jour(s)
          </Text>
        )}
        <Ionicons name="chevron-forward" size={20} color={COLORS.GRAY} />
      </View>
    </TouchableOpacity>
  );

  const renderDetailModal = () => {
    if (!selectedDemande) return null;
   
    return (
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {`Détails de la demande de ${getCategoryTitle(selectedDemande.categorie_id).toLowerCase()}`}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalBody}>
              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>Type de demande</Text>
                <Text style={styles.detailValue}>
                  {getDemandesTypeTitle(selectedDemande.demande_type_id)}
                </Text>
              </View>
              
              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>Statut</Text>
                <View style={[styles.statusChip, { backgroundColor: getStatusColor(selectedDemande.status) }]}>
                  <Text style={styles.statusChipText}>
                    {selectedDemande.status === 'Approuvé' || selectedDemande.status === 'APPROVED' ? 'Approuvé' : 
                     selectedDemande.status === 'Pending' || selectedDemande.status === 'PENDING' ? 'En attente' :
                     selectedDemande.status === 'Réjété' || selectedDemande.status === 'REJECTED' ? 'Rejeté' : 'Terminé'}
                  </Text>
                </View>
              </View>
              
              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>Période</Text>
                <Text style={styles.detailValue}>
                  Du {formatDate(selectedDemande.start_date)} au {formatDate(selectedDemande.end_date)}
                </Text>
              </View>
              
              {selectedDemande.categorie_id === 'pret' ? (
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Montant demandé</Text>
                  <Text style={styles.detailValue}>{selectedDemande.montant.toLocaleString()} FCFA</Text>
                </View>
              ) : (
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Jours demandés</Text>
                  <Text style={styles.detailValue}>
                    {Math.ceil((new Date(selectedDemande.end_date) - new Date(selectedDemande.start_date)) / (1000 * 60 * 60 * 24) + 1)} jour(s)
                  </Text>
                </View>
              )}
              
              {selectedDemande.demande_reason && (
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Motif</Text>
                  <Text style={styles.detailValue}>{selectedDemande.demande_reason}</Text>
                </View>
              )}
            </ScrollView>
            
            <View style={styles.modalFooter}>
              <TouchableOpacity 
                style={styles.modalButton} 
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalButtonText}>Fermer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.WHITE} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mes Demandes</Text>
        <TouchableOpacity onPress={() => router.push('/screens/ScreensEmployee/CreatesRequests')}>
          <Ionicons name="add-circle-outline" size={24} color={COLORS.WHITE} />
        </TouchableOpacity>
      </View>
      
      <View style={styles.content}>
        <View style={styles.tabsContainer}>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'pret' && styles.activeTab]} 
            onPress={() => setActiveTab('pret')}
          >
            <Text style={[styles.tabText, activeTab === 'pret' && styles.activeTabText]}>Prêt</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'absence' && styles.activeTab]} 
            onPress={() => setActiveTab('absence')}
          >
            <Text style={[styles.tabText, activeTab === 'absence' && styles.activeTabText]}>Absence</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'autre' && styles.activeTab]} 
            onPress={() => setActiveTab('autre')}
          >
            <Text style={[styles.tabText, activeTab === 'autre' && styles.activeTabText]}>Autre</Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'absence' && (
          <View style={styles.statsContainer}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{approvedCount}</Text>
              <Text style={styles.statLabel}>Approuvées</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{pendingCount}</Text>
              <Text style={styles.statLabel}>En attente</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{rejectedCount}</Text>
              <Text style={styles.statLabel}>Refusées</Text>
            </View>
          </View>
        )}

        <FlatList
          data={filteredDemandes()}
          renderItem={renderDemandeItem}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="document-text-outline" size={50} color={COLORS.GRAY} />
              <Text style={styles.emptyText}>
                {`Aucune demande de ${activeTab}`}
              </Text>
            </View>
          }
          refreshing={isLoading}
          onRefresh={fetchDemandesRequests}
        />

        {renderDetailModal()}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.TURQUOISE,
    paddingTop: 40, // Ajout d'un padding pour éviter le notch/status bar
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 0, // On retire le padding top ici pour éviter un double espace
    backgroundColor: COLORS.TURQUOISE,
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
    backgroundColor: '#F5F5F5',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingTop: 20,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.WHITE,
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 20,
    borderRadius: 10,
    padding: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: '#0096885e',
  },
  tabText: {
    color: '#888',
    fontWeight: '500',
    fontSize: 12,
  },
  activeTabText: {
    color: '#009688',
    fontWeight: 'bold',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
    paddingHorizontal: 15,
  },
  statBox: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    minWidth: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#009688',
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.GRAY,
    marginTop: 5,
  },
  listContainer: {
    padding: 15,
    paddingBottom: 30,
  },
  requestCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  requestType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 5,
  },
  statusText: {
    color: COLORS.WHITE,
    fontSize: 12,
    fontWeight: '500',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  dateLabel: {
    color: COLORS.GRAY,
    marginRight: 5,
  },
  dateValue: {
    fontWeight: '500',
    marginRight: 15,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  daysCount: {
    fontWeight: '500',
    color: '#009688',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 50,
  },
  emptyText: {
    marginTop: 10,
    color: COLORS.GRAY,
    fontSize: 16,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 15,
    width: '90%',
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#009688',
  },
  modalBody: {
    padding: 15,
    maxHeight: 400,
  },
  detailSection: {
    marginBottom: 20,
  },
  detailLabel: {
    fontSize: 14,
    color: COLORS.GRAY,
    marginBottom: 5,
  },
  detailValue: {
    fontSize: 16,
    color: '#333',
    lineHeight: 22,
  },
  statusChip: {
    alignSelf: 'flex-start',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 20,
    marginTop: 5,
  },
  statusChipText: {
    color: COLORS.WHITE,
    fontWeight: '500',
    fontSize: 14,
  },
  modalFooter: {
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
    alignItems: 'center',
  },
  modalButton: {
    backgroundColor: COLORS.ORANGE,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    width: '100%',
    alignItems: 'center',
  },
  modalButtonText: {
    color: COLORS.WHITE,
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default DemandesScreen;