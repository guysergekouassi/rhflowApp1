import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Dimensions, ImageBackground, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import 'react-native-gesture-handler';
import { COLORS } from '../constants/colors';
import { companyApi, notificationApi, userDataApi } from '../services/api';

const { width } = Dimensions.get('window');

const DashboardScreen = () => {
  const router = useRouter(); // ✅ Ajout du router pour la navigation
  const [salaryData, setSalaryData] = useState(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [monthData, setMonthData] = useState(null);
  const [contractData, setContractData] = useState(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [loading, setLoading] = useState(true);
  const scrollX = useRef(new Animated.Value(0)).current;
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollViewRef = useRef(null);
  
  const fetchUserData = async () => {
    setLoading(true);
    try {
      const response = await userDataApi.getUserInfo();
      setUserData(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des données:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSalaryData = async () => {
    setLoading(true);
    try {
        const responseSalary = await companyApi.getNetSalarys();
        const monthDonnees = await companyApi.getMonthTraitCompany();
        setMonthData(monthDonnees.data.salary_month);
        // Vérifier si la réponse contient bien la structure attendue
        if (responseSalary.data && responseSalary.data.status === true) {  
            // Récupérer les données depuis la propriété data de la réponse
            setSalaryData(responseSalary.data.data);
            setContractData(responseSalary.data.contracts);
        } else {
            console.error('Structure de données incorrecte:', responseSalary);
        }
    } catch (error) {
        console.error('Erreur lors de la récupération des données:', error);
    } finally {
        setLoading(false);
    }
  }

  useEffect(() => {
    fetchUserData();
    fetchSalaryData();
  }, []);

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
    if (userData) {
      fetchUnreadNotifications();
    }
  }, [userData]);

  const handleExpiringContractsPress = () => {
    // Naviguer vers l'écran de liste des contrats expirants
    router.push({
      pathname: '/screens/ScreensCompany/expiringContracts',
      params: {
        expiringContractsCount: contractData?.contractsEnd || 0
      }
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

  const ContractsCard = () => (
    <View style={styles.contractsCard}>
      <Text style={styles.contractsTitle}>Suivi des Contrats</Text>
      <View style={styles.contractsGrid}>
        <View style={styles.contractItem}>
          <Text style={styles.contractCount}>{contractData?.total}</Text>
          <Text style={styles.contractLabel}>Total</Text>
        </View>
        <View style={styles.contractItem}>
          <Text style={styles.contractCount}>{contractData?.cdi}</Text>
          <Text style={styles.contractLabel}>CDI</Text>
        </View>
        <View style={styles.contractItem}>
          <Text style={styles.contractCount}>{contractData?.cdd}</Text>
          <Text style={styles.contractLabel}>CDD</Text>
        </View>
        <View style={styles.contractItem}>
          <Text style={styles.contractCount}>{contractData?.stages}</Text>
          <Text style={styles.contractLabel}>Stage</Text>
        </View>
        <View style={styles.contractItem}>
          <Text style={styles.contractCount}>{contractData?.autres}</Text>
          <Text style={styles.contractLabel}>Autre</Text>
        </View>
      </View>
      {/* Nouveau TouchableOpacity pour les contrats expirants */}
      <TouchableOpacity 
        style={styles.expiringContractsButton}
        onPress={handleExpiringContractsPress}
      >
        <Text style={styles.expiringContractsText}>
          Contrats finissant ce mois : {contractData?.contractsEnd ? contractData?.contractsEnd  : 0}
        </Text>
      </TouchableOpacity>
    </View>
  );

  // Données pour les cartes
  const cards = [
    {
      id: '1',
      title: 'Impôt sur salaire',
      amount: salaryData?.netEmpCharges?.toLocaleString('fr-FR') || '0',
      icon: 'cash-outline',
    },
    {
      id: '2',
      title: 'Salaire Net',
      amount: salaryData?.netMassSalary?.toLocaleString('fr-FR') || '0',
      icon: 'people-outline',
    },
    {
      id: '3',
      title: 'CNPS (employeur + employés)',
      amount: salaryData?.cnps_total?.toLocaleString('fr-FR') || '0',
      icon:'cash-outline',
    },
    {
      id: '4',
      title: 'CMU (employeur + employés)',
      amount: salaryData?.cmu_total?.toLocaleString('fr-FR') || '0',
      icon: 'business-outline',
    }
  ];

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    { useNativeDriver: false }
  );

  const handleScrollEnd = (event) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const cardWidth = width * 0.9 + 16; // Largeur de la carte + marge
    const index = Math.round(offsetX / cardWidth);
    setCurrentIndex(index);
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

  if (loading) {
    return (
        <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.BLEU_SOFT} />
        </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerApp}>  
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Text style={styles.headerTitle}>RHFLOW</Text>
            <Text style={styles.headerSousTitle}>Bonjour {userData?.name}</Text>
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
        <View style={styles.carouselContainer}>
          <Animated.ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={Animated.event(
              [{ nativeEvent: { contentOffset: { x: scrollX } } }],
              { useNativeDriver: false }
            )}
            onMomentumScrollEnd={handleScrollEnd}
            scrollEventThrottle={16}
            ref={scrollViewRef}
            contentContainerStyle={styles.scrollViewContent}
            snapToInterval={width * 0.9 + 16} // Largeur de la carte + marge
            snapToAlignment="start"
            decelerationRate="fast"
          >
            {cards.map((card) => (
              <TouchableOpacity
                key={card.id}
                style={[styles.card, { backgroundColor: COLORS.DARK}]}
                activeOpacity={0.8}
              >
                <ImageBackground
                    source={require('../../assets/images/bulb-light.png')}
                    style={styles.imageBackground}
                    imageStyle={styles.backgroundImageStyle}
                  >
                  <View style={styles.cardContent}>
                    <View style={styles.summaryHeader}>
                      <Text style={styles.summaryTitle}>Total employés : {salaryData?.employeesCount}</Text>
                      <Text style={styles.currentMonth}>
                        {summaryData.currentMonth.charAt(0).toUpperCase() + summaryData.currentMonth.slice(1)}
                      </Text>
                    </View>
                    <View style={styles.cardHeader}>
                      <Ionicons name={card.icon} size={24} color="white" />
                      <Text style={styles.cardTitle}>{card.title}</Text>
                    </View>
                    <Text style={styles.cardAmount}>{card.amount} XOF</Text>
                  </View>
                </ImageBackground>
              </TouchableOpacity>  
            ))}
          </Animated.ScrollView>
          <View style={styles.pagination}>
            {cards.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.paginationDot,
                  i === currentIndex && styles.paginationDotActive,
                ]}
              />
            ))}
          </View>
        </View>
      </View>
      
      <ScrollView style={styles.content}>
        <View style={styles.mainGrid}>
          <TouchableOpacity 
            style={styles.mainCard}
            onPress={() => router.push('/screens/ScreensCompany/gestionEmployee')}
          >
            <View style={[styles.iconContainer, { backgroundColor: '#E3E8FF' }]}>
              <Text style={styles.iconText}>👥</Text>
            </View>
            <Text style={styles.cardTitleTab}>Listing Employés</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.mainCard}
            onPress={() => router.push('/screens/ScreensCompany/paylist')}
          >
            <View style={[styles.iconContainer, { backgroundColor: '#E3E8FF' }]}>
              <Text style={styles.iconText}>📊</Text>
            </View>
            <Text style={styles.cardTitleTab}>Données de paie</Text>
          </TouchableOpacity>
        </View>

        <ContractsCard />

        <View style={styles.optionsContainer}>
          <AccountOption
            icon="list"
            title="État des cotisations"
            color={COLORS.TURQUOISE}
            onPress={() => router.push('/screens/ScreensCompany/document')}
          />
          
          <AccountOption
            icon="volume-up"
            title="Annonces"
            color={COLORS.ORANGE}
            onPress={() => router.push('/screens/ScreensCompany/notices')}
          />

          <AccountOption
            icon="emoji-events"
            title="Récompenses"
            color={COLORS.BLEU_CALIRE}
            onPress={() => router.push('/screens/ScreensCompany/awards')}
          />
        </View>
        <Text></Text>
        <Text></Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BLEU_SOFT, 
    paddingTop: 20, // Ajout d'un padding pour éviter le notch/status bar
  },
  headerApp: {
    paddingBottom: 20, // On retire le padding top ici pour éviter un double espace
    backgroundColor: COLORS.BLEU_SOFT,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 40,
  },
  titleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.WHITE,
  },
  carouselContainer: {
    marginTop: 0,
    marginBottom: 20,
    height: 200,
  },
  scrollViewContent: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },  
  card: {
    width: width * 0.9,
    height: 180,
    borderRadius: 16,
    marginRight: 16,
    padding: 20,
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  cardContent: {
    justifyContent: 'center',
    color:'#fff',
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    bottom: -10,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E5E7EB',
    marginHorizontal: 4,
  },
  paginationDotActive: {
    width: 24,
    backgroundColor: COLORS.RED, // Utilisez votre couleur de thème
    transition: 'width 300ms ease-in-out',
  },
  cardCount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: 'white',
    marginVertical: 8,
  },
  imageBackground: {
    width: '100%',
    height: '100%',
  },
  backgroundImageStyle: {
    opacity: 0.55,
    position: 'absolute',
    left: 190,
    bottom: 20,
    top: 60,
    width: 100,
    height: 100,
    resizeMode: 'contain',
    transform: [{ rotate: '-20deg' }],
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
    backgroundColor: '#F5F6FA',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20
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
    marginBottom: 16
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff'
  },
  summaryContent: {
    gap: 12
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  currentMonth: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '500'
  },
  salaryInfo: {
    marginVertical: 8
  },
  salaryLabel: {
    fontSize: 14,
    color: '#7F8C8D'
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
  expiringContractsButton: {
    backgroundColor: COLORS.DANGER,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  expiringContractsText: {
    color: COLORS.WHITE,
    fontSize: 14,
    fontWeight: '600',
  },
  mainGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20
  },
  mainCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4
  },
  iconText: {
    fontSize: 24
  },
  cardTitleTab: {
    flex:1,
    fontSize: 14,
    fontWeight: '500',
    color: '#2C3E50',
    marginLeft:10,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 16,
    color: 'white',
    marginLeft: 8,
    fontWeight: '500',
  },
  cardAmount: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 8,
  },
  contractsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4
  },
  contractsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 16
  },
  contractsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between'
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
  contractItem: {
    width: '18%',
    alignItems: 'center',
    marginBottom: 8
  },
  contractCount: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2C3E50'
  },
  contractLabel: {
    fontSize: 12,
    color: '#7F8C8D',
    marginTop: 4
  },
  secondaryCards: {
    marginTop: 20
  }
});

export default DashboardScreen;