import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ImageBackground,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { COLORS } from '../constants/colors';
import { notificationApi, payslipApi, timesheetApi, userDataApi } from '../services/api';


interface UserData {
  id: string;
  name: string;
  // Ajoutez d'autres champs selon votre API
}


const DashboardEmployee = () => {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [salaryData, setSalaryData] = useState(null);
  const [monthData, setMonthData] = useState(null);
  const [pointages, setPointages] = useState<Mois[]>([]);
  const [daysCount, setDaysCount] = useState(null);
  const [hoursCount, setHoursCount] = useState(null);
  const [loansCount, setLoanCount] = useState(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [scanModalVisible, setScanModalVisible] = useState(false);
  const [lastScanType, setLastScanType] = useState<string | null>(null);

  // Fonction helper pour formater l'heure si nécessaire
  const formatHeure = (heure: string) => {
    return heure ? heure.substring(0, 5) : '--:--'; // Retourne '--:--' au lieu de '00:00'
  };
  
  const fetchUserData = async () => {
    setLoading(true);
    try {
      const response = await userDataApi.getUserInfo();
      setUserData(response.data);
      const monthSalary = await payslipApi.getMonthTrait();
      setMonthData(monthSalary.data.salary_month);
    } catch (error) {
      console.error('Erreur lors de la récupération des données:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSalaryData = async () => {
    setLoading(true);
    try {
        const responseSalary = await payslipApi.getPayslipsLive()
        // Vérifier si la réponse contient bien la structure attendue
        if (responseSalary.data) {
            // Récupérer les données depuis la propriété data de la réponse
            setSalaryData(responseSalary.data);
        } else {
            console.error('Structure de données incorrecte:', responseSalary);
        }
    } catch (error) {
        console.error('Erreur lors de la récupération des données:', error);
    } finally {
        setLoading(false);
    }
  }

  const fetchPointages = async () => {
    setLoading(true);
    try {
      const response = await timesheetApi.getPointageLive();
      const responseData = await timesheetApi.getCountAbsences();
      const responseLoan = await timesheetApi.getCountLoans();
      setDaysCount(responseData.data.total_days);
      setHoursCount(responseData.data.total_hours);
      setLoanCount(responseLoan.data);
      setPointages(response.data);
      
      // Vérifier le dernier type de pointage pour l'utilisateur
      if (response.data && response.data.type) {
        setLastScanType(response.data.type);
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des pointages:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserData();
    fetchSalaryData();
    fetchPointages();
  }, []);


  // Récupérer le nombre de notifications non lues
  const fetchUnreadNotifications = async () => {
    try {
      const response = await notificationApi.getUnreadCountEmp();
      setUnreadNotifications(response.data.unread_count);
    } catch (error) {
      console.error('Erreur lors de la récupération des notifications:', error);
    }
  };


  // Charger les notifications une fois que les données utilisateur sont disponibles
  useEffect(() => {
    if (userData) {
      fetchUnreadNotifications();
    }
  }, [userData]);

  // Gestion de la navigation vers l'écran de scan
  const handleScanPress = () => {
    setScanModalVisible(true);
  };

  // Gestion du choix du type de scan
  const handleScanTypeSelection = (type: string) => {
    setScanModalVisible(false);
    router.push({
      pathname: '/screens/ScreensEmployee/ScanScreen',
      params: { scanType: type }
    });
  };

  const LastDate = monthData ? monthData : '2025-01';//.salary_month;
  // Convertir la chaîne en date
  const [year, month] = LastDate.split('-').map(Number);
  const currentDate = new Date(year, month - 1); // Les mois commencent à 0 en JavaScript

  // Options de formatage
  const options = { month: 'long', year: 'numeric' }; // Options de formatage

  // Formatage en français
  const currentMonth = currentDate.toLocaleDateString('fr-FR', options);

  const summaryData = {
    currentMonth: currentMonth, // Remplacez par la bonne variable
  };

  const SummaryCard = () => (
    <View style={styles.summaryCard}>
      <View style={styles.summaryHeader}>
        <Text style={styles.summaryTitle}>Résumé</Text>
        <Text style={styles.currentMonth}>
          {summaryData.currentMonth.charAt(0).toUpperCase() + summaryData.currentMonth.slice(1)}
        </Text>
      </View>
      <View style={styles.salaryInfo}>
        <Text style={styles.salaryLabel}>Salaire Net : <Text style={styles.chargeAmount}>{salaryData} XOF</Text></Text>
      </View>
      <View style={styles.chargesContainer}>
        <View style={styles.chargeItem}>
          {/* Modification ici pour afficher "Présence" si pas d'heure enregistrée */}
          <Text style={styles.chargeLabel}>
            {formatHeure(pointages.auth_time) === '--:--' ? 'Présence' : (pointages.type === 'entree' ? 'Arrivée' : 'Départ')}
          </Text>
          <View style={styles.pointageItem}>
            <MaterialIcons 
              name={pointages.type === 'entree' ? 'login' : 'logout'} 
              size={20} 
              color={formatHeure(pointages.auth_time) === '--:--' ? COLORS.GRAY : (pointages.type === 'entree' ? COLORS.TURQUOISE : COLORS.DANGER)} 
            />
            <Text style={[
              styles.pointageHeure,
              { color: formatHeure(pointages.auth_time) === '--:--' ? COLORS.GRAY : (pointages.type === 'entree' ? COLORS.TURQUOISE : COLORS.DANGER) }
            ]}>
              {formatHeure(pointages.auth_time)}
            </Text>
          </View>
        </View>
        <View style={styles.chargeItem}>
          <Text style={styles.chargeLabel}>Absence</Text>
          <View style={styles.pointageItem}>   
              <Text style={styles.chargeAmount}>
                {daysCount > 0 ? `${daysCount} jours` : '0 Jour'}
                {daysCount > 0 && hoursCount > 0 ? ' et ' : ''}
                {hoursCount > 0 ? `${hoursCount} heure${hoursCount > 1 ? 's' : ''}` : ''}
              </Text>
          </View>
        </View>
        <View style={styles.chargeItem}>
          <Text style={styles.chargeLabel}>Prêt</Text>
          <View style={styles.pointageItem}>
            <Text style={styles.chargeAmount}>{loansCount ? loansCount : 0} en cours</Text>
          </View>
        </View>
      </View>
    </View>
  );

  const DashboardCard: React.FC<{ 
    icon: React.ReactNode; 
    title: string; 
    onPress: () => void; 
    color: string; 
  }> = ({ icon, title, onPress, color }) => (
    <TouchableOpacity 
      style={[styles.card, { borderLeftColor: color }]} 
      onPress={onPress}
    >
      <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
        {icon}
      </View>
      <Text style={styles.cardTitle}>{title}</Text>
      <MaterialIcons name="chevron-right" size={24} color="#666" />
    </TouchableOpacity>
  );

  const GridCard: React.FC<{ 
    icon: React.ReactNode; 
    title: string; 
    onPress: () => void; 
    color: string; 
  }> = ({ icon, title, onPress, color }) => (
    <TouchableOpacity 
      style={[styles.gridCard, { backgroundColor: color + '10' }]}
      onPress={onPress}
    >
      <View style={[styles.gridIconContainer, { backgroundColor: color + '20' }]}>
        {icon}
      </View>
      <Text style={styles.gridCardTitle}>{title}</Text>
    </TouchableOpacity>
  );

  const GridCardQr: React.FC<{ 
    icon: React.ReactNode; 
    title: string; 
    onPress: () => void; 
    color: string; 
  }> = ({ icon, title, onPress, color }) => (
    <TouchableOpacity 
    style={[styles.gridCardQr, { backgroundColor: COLORS.BLEU_SOFT }]}
    onPress={onPress}
    >
      <View style={styles.contentContainer}>
        <ImageBackground
          source={require('../../assets/images/logo_ampoule.png')}
          style={styles.imageBackground}
          imageStyle={styles.backgroundImageStyle}
        >
          <View style={styles.contentContainer}>
            <Image
              source={require('../../assets/images/qr-code.png')}
              style={styles.ampImage}
            />
          </View>
        </ImageBackground>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#009688" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.headerTitle}>RHFLOW</Text>
          <Text style={styles.headerSousTitle}>Bonjour {userData?.name}</Text>
        </View>
        <TouchableOpacity 
          onPress={() => router.push('/screens/ScreensEmployee/notifemp')}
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
      <ScrollView style={styles.content}>
        <SummaryCard />
        <View> 
          <GridCardQr
            icon={<MaterialIcons name="qr-code-scanner" size={30} color="#FFD600" />}
            title="Scanner QR Code"
            color='rgb(2, 58, 111)'
            onPress={handleScanPress}
          />
        </View>
        <View style={styles.grid}>
          <GridCard
            icon={<MaterialIcons name="person-outline" size={24} color="#7C4DFF" />}
            title="Mon Profil"
            color="#7C4DFF"
            onPress={() => router.push('/screens/ScreensEmployee/profil')}
          />
          <GridCard
            icon={<MaterialIcons name="receipt-long" size={24} color="#FF4081" />}
            title="Mes Fiches de paie"
            color="#FF4081"
            onPress={() => router.push('/screens/ScreensEmployee/paysilps')}
          />
          <GridCard
            icon={<MaterialIcons name="schedule" size={24} color="#00BCD4" />}
            title="Pointage"
            color="#00BCD4"
            onPress={() => router.push('/screens/ScreensEmployee/timesheet')}
          />
          <GridCard
            icon={<MaterialIcons name="folder-open" size={24} color="#4CAF50" />}
            title="Documents"
            color="#4CAF50"
            onPress={() => router.push('/screens/ScreensEmployee/documents')}
          />
        </View>

        <DashboardCard
          icon={<MaterialIcons name="event-note" size={24} color="#009688" />}
          title="Mes Demandes"
          color="#009688"
          onPress={() => router.push('/screens/ScreensEmployee/leaveRequests')}
        />

        <DashboardCard
          icon={<Ionicons name="megaphone-outline" size={24} color="#FF9800" />}
          title="Annonces et Événements"
          color="#FF9800"
          onPress={() => router.push('../screens/ScreensEmployee/announcements')}
        />

        <DashboardCard
          icon={<MaterialIcons name="event-available" size={24} color="#9C27B0" />}
          title="Jours fériés"
          color="#9C27B0"
          onPress={() => router.push('../screens/ScreensEmployee/holidays')}
        />
        <Text style={styles.footerText}>Copyright © 2025 DK-KNOWING</Text>
        <Text></Text>
      </ScrollView>

      {/* Modal pour le choix du type de scan */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={scanModalVisible}
        onRequestClose={() => setScanModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Choisir le type de pointage</Text>
            
            <TouchableOpacity 
              style={[
                styles.modalButton, 
                { backgroundColor: COLORS.TURQUOISE },
                lastScanType === 'entree' ? styles.disabledButton : {}
              ]}
              onPress={() => handleScanTypeSelection('entree')}
              disabled={lastScanType === 'entree'}
            >
              <MaterialIcons name="login" size={24} color="white" />
              <Text style={styles.modalButtonText}>Entrée</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[
                styles.modalButton, 
                { backgroundColor: COLORS.DANGER },
                lastScanType === 'sortie' ? styles.disabledButton : {}
              ]}
              onPress={() => handleScanTypeSelection('sortie')}
              disabled={lastScanType === 'sortie'}
            >
              <MaterialIcons name="logout" size={24} color="white" />
              <Text style={styles.modalButtonText}>Sortie</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.modalButton, { backgroundColor: '#666' }]}
              onPress={() => setScanModalVisible(false)}
            >
              <MaterialIcons name="close" size={24} color="white" />
              <Text style={styles.modalButtonText}>Annuler</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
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
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2C3E50'
  },
  summaryContent: {
    gap: 12
  },
  currentMonth: {
    fontSize: 16,
    color: '#7F8C8D',
    fontWeight: '500'
  },
  salaryInfo: {
    marginVertical: 8
  },
  salaryLabel: {
    fontSize: 14,
    color: '#7F8C8D'
  },
  pointagesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pointageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 6,
    gap: 4,
  },
  pointageHeure: {
    fontSize: 14,
    fontWeight: '500',
  },
  salaryAmount: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2C3E50'
  },
  chargesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8
  },
  chargeItem: {
    flex: 1
  },
  chargeLabel: {
    fontSize: 14,
    color: '#7F8C8D'
  },
  chargeAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C3E50'
  },
  badgeContainer: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: COLORS.BLEU_SOFT,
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  gridCard: {
    width: '48%',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  gridCardQr: {
    width: '100%',
    padding: 10,
    overflow: 'hidden',
    borderRadius: 12,
    marginBottom: 16,
  },
  gridIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  gridCardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.DARK_GRAY,
  },
  imageBackground: {
    width: '100%',
    height: '100%',
  },
  backgroundImageStyle: {
    //opacity: 0.15,
    position: 'absolute',
    right: -100,
    bottom: 10,
    width: 100,
    height: 100,
    resizeMode: 'contain',
    transform: [{ rotate: '60deg' }],
  },
  ampImage: {
    width: 150,
    height: 150,
  },
  contentContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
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
  cardTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.DARK_GRAY,
  },
  // Styles pour le modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    width: '80%',
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#2C3E50',
  },
  modalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  modalButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 10,
  },
  disabledButton: {
    opacity: 0.5,
  },
});

export default DashboardEmployee;