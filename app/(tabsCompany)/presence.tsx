import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import Feather from '@expo/vector-icons/Feather';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from 'react-native';
import { COLORS } from '../constants/colors';
import { notificationApi, pointageService } from '../services/api';

const PresenceScreen = () => {
  const router = useRouter(); // ✅ Ajout du router pour la navigation
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  // Charger les données depuis l'API
  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await pointageService.getPointagesByDate(selectedDate);
      
      // Vérifier la structure de données retournée par l'API
      if (result && Array.isArray(result)) {
        setAttendanceData(result);
      } else {
        setError("Erreur lors du chargement des données");
        Alert.alert('Erreur', 'Format de données incorrect');
      }
    } catch (error) {
      console.error('Erreur:', error);
      setError("Erreur de connexion au serveur");
      Alert.alert('Erreur', 'Problème de connexion au serveur');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Charger les données à l'initialisation et quand la date change
  useEffect(() => {
    loadData();
  }, [selectedDate]);

  const filteredEmployees = attendanceData.filter(employee => {
    if (!searchQuery) return true;
    return (
      employee.name_emp.toLowerCase().includes(searchQuery.toLowerCase()) 
    );
  });

  // Rafraîchir les données
  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  // Récupérer le nombre de notifications non lues
  const fetchUnreadNotifications = async () => {
    try {
      const response = await notificationApi.getUnreadCountCom();
      setUnreadNotifications(response.data.unread_count);
    } catch (error) {
      console.error('Erreur lors de la récupération des notifications:', error);
    }
  };

  // Charger les notifications une fois que les données utilisateur sont disponibles
  useEffect(() => {
    if (loadData) {
      fetchUnreadNotifications();
    }
  }, [loadData]);

  // Fonction pour changer la date sélectionnée
  const changeDate = (days) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(selectedDate.getDate() + days);
    setSelectedDate(newDate);
  };

  // Formatage des dates et heures
  const formatDateTime = (dateTimeString) => {
    if (!dateTimeString) return "Non enregistré";
    const date = new Date(dateTimeString);
    return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (date) => {
    const options = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    return date.toLocaleDateString('fr-FR', options);
  };

  // Vérifier si un employé est présent (au moins une heure d'arrivée)
  const isEmployeePresent = (employee) => {
    return employee.attendance && 
           employee.attendance.length > 0 && 
           employee.attendance[0] !== null;
  };

  // Ouvrir le modal avec les informations de l'employé
  const openEmployeeModal = (employee) => {
    setSelectedEmployee(employee);
    setModalVisible(true);
  };

  // Enregistrer un nouveau pointage
  const handleCreatePointage = async (employeeId) => {
    try {
      setLoading(true);
      const result = await pointageService.createPointage(employeeId);
      
      if (result.success) {
        Alert.alert('Succès', 'Pointage enregistré avec succès');
        // Recharger les données pour afficher le nouveau pointage
        loadData();
      } else {
        Alert.alert('Erreur', result.message || 'Erreur lors de l\'enregistrement du pointage');
      }
    } catch (error) {
      console.error('Erreur:', error);
      Alert.alert('Erreur', 'Problème de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour calculer les totaux de présence/absence
  const calculateSummary = (data) => {
    if (!data || !Array.isArray(data)) return { present: 0, absent: 0, total: 0 };
    
    const presentCount = data.filter(emp => isEmployeePresent(emp)).length;
    return {
      present: presentCount,
      absent: data.length - presentCount,
      total: data.length
    };
  };

  const summary = calculateSummary(filteredEmployees);

  // Composant pour afficher le résumé
  const PresenceSummary = () => (
    <View style={styles.summaryContainer}>
      <View style={styles.summaryItem}>
        <Text style={styles.summaryNumber}>{summary.present}</Text>
        <Text style={styles.summaryLabel}>Présents</Text>
      </View>
      <View style={styles.summaryItem}>
        <Text style={styles.summaryNumber}>{summary.absent}</Text>
        <Text style={styles.summaryLabel}>Absents</Text>
      </View>
      <View style={styles.summaryItem}>
        <Text style={styles.summaryNumber}>{summary.total}</Text>
        <Text style={styles.summaryLabel}>Total</Text>
      </View>
    </View>
  );

  // Fonction pour afficher l'état de présence
  const renderPresenceStatus = (isPresent) => (
    <View style={[
      styles.presenceBadge,
      { backgroundColor: isPresent ? '#4CAF50' : '#F44336' }
    ]}>
      <Text style={styles.presenceText}>
        {isPresent ? 'Présent' : 'Absent'}
      </Text>
    </View>
  );

  // Rendu d'un élément de la liste
  const renderItem = ({ item }) => (
    <TouchableOpacity 
      onPress={() => openEmployeeModal(item)}
    >
      <View style={styles.cardContainer}>
        <View style={styles.employeeHeader}>
          <Text style={styles.employeeName}>{item.name_emp}</Text>
        </View>
        <View style={styles.cardContent}>
          <View style={styles.statusSection}>
            <View 
              style={[
                styles.statusBadge,
                isEmployeePresent(item) ? styles.statusPresent : styles.statusAbsent
              ]}
            >
              <Feather 
                name={isEmployeePresent(item) ? "user-check" : "user-x"} 
                size={20} 
                color="white" 
              />
              <Text style={styles.statusText}>
                {isEmployeePresent(item) ? 'Présent' : 'Absent'}
              </Text>
            </View>
          </View>
          <TouchableOpacity 
            style={styles.pointageButton}
            onPress={() => handleCreatePointage(item.id)}
          >
            <Text style={styles.pointageButtonText}>Pointage</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  // Rendu de l'entête de la liste
  const renderHeader = () => (
    <View>
      <Text style={styles.currentDate}>{formatDate(selectedDate)}</Text>
      <View style={styles.dateNavigator}>
        <TouchableOpacity 
          style={styles.navButton} 
          onPress={() => changeDate(-1)}
        >
          <MaterialIcons name="arrow-back" size={16} color="#ffffff" />
          <Text style={styles.navButtonText}>Jour précédent</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.navButton} 
          onPress={() => changeDate(1)}
        >
          <Text style={styles.navButtonText}>Jour suivant</Text>
          <MaterialIcons name="arrow-forward" size={16} color="#ffffff" />
        </TouchableOpacity>
      </View>
    </View>
  );

  // Rendu du modal des détails de présence
  const renderEmployeeModal = () => (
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
                  <Text style={styles.modalTitle}>{selectedEmployee.name_emp}</Text>
                  
                  <View style={styles.attendanceInfoContainer}>
                    <View style={styles.attendanceRow}>
                      <Text style={styles.attendanceLabel}>Heure d'arrivée:</Text>
                      <Text style={styles.attendanceValue}>
                        {formatDateTime(selectedEmployee.attendance[0])}
                      </Text>
                    </View>
                    
                    <View style={styles.attendanceRow}>
                      <Text style={styles.attendanceLabel}>Heure de départ:</Text>
                      <Text style={styles.attendanceValue}>
                        {formatDateTime(selectedEmployee.attendance[1])}
                      </Text>
                    </View>
                    
                    <View style={styles.attendanceRow}>
                      <Text style={styles.attendanceLabel}>Statut:</Text>
                      <Text 
                        style={[
                          styles.attendanceValue, 
                          isEmployeePresent(selectedEmployee) ? styles.presentText : styles.absentText
                        ]}
                      >
                        {isEmployeePresent(selectedEmployee) ? 'Présent' : 'Absent'}
                      </Text>
                    </View>
                  </View>
                  
                  <TouchableOpacity 
                    style={styles.pointageButton}
                    onPress={() => {
                      setModalVisible(false);
                      handleCreatePointage(selectedEmployee.id);
                    }}
                  >
                    <Text style={styles.closeButtonText}>Enregistrer un pointage</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={styles.closeButton}
                    onPress={() => setModalVisible(false)}
                  >
                    <Text style={styles.closeButtonText}>Fermer</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>        
        <View style={styles.titleContainer}>
          <Text style={styles.headerTitle}>Listing Présence</Text>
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
      <View style={styles.content}>  
        {/* Barre de recherche */}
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
        <PresenceSummary />
        {renderHeader()}
        
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#0066cc" />
            <Text style={styles.loadingText}>Chargement des données...</Text>
          </View>
        ) : (
          <FlatList
            data={filteredEmployees}
            renderItem={renderItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.listContentContainer}
            refreshing={refreshing}
            onRefresh={handleRefresh}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>
                  {error ? 'Erreur de chargement des données' : 'Aucun pointage trouvé pour cette date'}
                </Text>
              </View>
            }
          />
        )}
      </View>
      {renderEmployeeModal()}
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
    padding: 16,
    backgroundColor: COLORS.WHITE,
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
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerContainer: {
    padding: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    elevation: 2,
  },
  currentDate: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: '#333',
    textTransform: 'capitalize',
  },
  dateNavigator: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    backgroundColor: COLORS.DARK_GRAY,
    borderRadius: 4,
  },
  navButtonText: {
    color: '#ffffff',
    fontWeight: '500',
    marginHorizontal: 4,
  },
  listContentContainer: {
    padding: 8,
  },
  itemContainer: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 10,
    elevation: 1,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.ACCENT,
    alignItems: 'center',
  },
  nameContainer: {
    flex: 1,
  },
  nameText: {
    fontSize: 16,
    fontWeight: '500',
  },
  statusContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  statusButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 4,
    marginRight: 8,
  },
  actionButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 4,
    backgroundColor: COLORS.TURQUOISE,
  },
  actionButtonText: {
    color: '#ffffff',
    fontWeight: '500',
    fontSize: 14,
  },
  presentButton: {
    backgroundColor: '#4CAF50',
  },
  absentButton: {
    backgroundColor: '#F44336',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#555555',
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f2f5',
    borderRadius: 10,
    margin: 16,
    marginBottom: 8,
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
  emptyText: {
    fontSize: 16,
    color: '#555555',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 20,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  attendanceInfoContainer: {
    marginBottom: 20,
  },
  attendanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  attendanceLabel: {
    fontSize: 15,
    color: '#555555',
  },
  attendanceValue: {
    fontSize: 15,
    fontWeight: '500',
  },
  presentText: {
    color: '#4CAF50',
  },
  absentText: {
    color: '#F44336',
  },
  closeButton: {
    backgroundColor: COLORS.RED,
    padding: 12,
    borderRadius: 4,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#ffffff',
    fontWeight: '500',
    fontSize: 16,
  },
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    margin: 15,
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    elevation: 2,
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.BLEU_SOFT,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  presenceBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  presenceText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 12,
  },
  cardContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginVertical: 8,
    marginHorizontal: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  employeeHeader: {
    backgroundColor: COLORS.BLEU_SOFT,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    padding: 16,
  },
  employeeName: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  cardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  statusSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  statusPresent: {
    backgroundColor: '#4CAF50',
  },
  statusAbsent: {
    backgroundColor: '#F44336',
  },
  statusText: {
    color: 'white',
    marginLeft: 6,
    fontSize: 14,
    fontWeight: '500',
  },
  pointageButton: {
    backgroundColor: COLORS.BLEU_SOFT,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
    marginBottom: 10,
    borderRadius: 4,
  },
  pointageButtonText: {
    color: 'white',
    fontWeight: '600',
  },
});

export default PresenceScreen;