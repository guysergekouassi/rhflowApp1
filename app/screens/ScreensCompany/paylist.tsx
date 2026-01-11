import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import Feather from '@expo/vector-icons/Feather';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS } from '../../constants/colors';
import { payslipCompanyApi } from '../../services/api';

const EmployeePayslipScreen = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('monthly');
  const [selectedYear, setSelectedYear] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(null);
  const [currentScreen, setCurrentScreen] = useState('main'); // 'main', 'yearSelect', 'monthSelect', 'employeeList'
  const router = useRouter();

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        setLoading(true);
        const response = await payslipCompanyApi.getPayslipsCompany();
        setEmployees(response.data);
        setLoading(false);
      } catch (err) {
        setError('Erreur lors de la récupération des données');
        setLoading(false);
      }
    };

    fetchEmployees();
  }, []);

  // Grouper les employés par salary_type
  const monthlyEmployees = employees.filter((emp) => emp.salary_type === 1);
  const dailyEmployees = employees.filter((emp) => emp.salary_type === 2);

  // Compter les employés uniques
  const countUniqueEmployees = (employees) => {
    const uniqueEmployeeIds = new Set(employees.map((emp) => emp.employee_id)); // Assurez-vous que `employee_id` est le bon champ
    return uniqueEmployeeIds.size;
  };

  // Grouper les employés par année et par mois
  const groupEmployeesByYearAndMonth = (employees) => {
    const grouped = {};
    employees.forEach((emp) => {
      const date = new Date(emp.salary_month);
      const year = date.getFullYear();
      const month = date.getMonth() + 1; // Les mois sont indexés à partir de 0

      if (!grouped[year]) {
        grouped[year] = {};
      }
      if (!grouped[year][month]) {
        grouped[year][month] = [];
      }
      grouped[year][month].push(emp);
    });
    return grouped;
  };

  const groupedMonthlyEmployees = groupEmployeesByYearAndMonth(monthlyEmployees);
  const groupedDailyEmployees = groupEmployeesByYearAndMonth(dailyEmployees);
  const groupedEmployees = activeTab === 'monthly' ? groupedMonthlyEmployees : groupedDailyEmployees;

  // Noms des mois
  const monthNames = [
    'Janvier',
    'Février',
    'Mars',
    'Avril',
    'Mai',
    'Juin',
    'Juillet',
    'Août',
    'Septembre',
    'Octobre',
    'Novembre',
    'Décembre',
  ];

  // Gestion des clics
  const handleEmployeeClick = (employee) => {
    router.push({
      pathname: '/screens/ScreensCompany/employeeDetails',
      params: { employee: JSON.stringify(employee) },
    });
  };

  const handleYearSelect = (year) => {
    setSelectedYear(year);
    setCurrentScreen('monthSelect');
  };

  const handleMonthSelect = (month) => {
    setSelectedMonth(month);
    setCurrentScreen('employeeList');
  };

  const handleResetYear = () => {
    setSelectedYear(null);
    setCurrentScreen('yearSelect');
  };

  const handleResetMonth = () => {
    setSelectedMonth(null);
    setCurrentScreen('monthSelect');
  };

  const handleBack = () => {
    if (currentScreen === 'yearSelect') {
      setCurrentScreen('main');
    } else if (currentScreen === 'monthSelect') {
      setSelectedYear(null);
      setCurrentScreen('yearSelect');
    } else if (currentScreen === 'employeeList') {
      setSelectedMonth(null);
      setCurrentScreen('monthSelect');
    } else {
      router.back();
    }
  };

  // Écran principal avec les onglets
  const renderMainScreen = () => (
    <>
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'monthly' && styles.activeTabButton]}
          onPress={() => setActiveTab('monthly')}
        >
          <Text style={[styles.tabText, activeTab === 'monthly' && styles.activeTabText]}>
            Mensuel ({countUniqueEmployees(monthlyEmployees)})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'daily' && styles.activeTabButton]}
          onPress={() => setActiveTab('daily')}
        >
          <Text style={[styles.tabText, activeTab === 'daily' && styles.activeTabText]}>
            Journalier ({countUniqueEmployees(dailyEmployees)})
          </Text>
        </TouchableOpacity>
      </View>
      
      <TouchableOpacity 
        style={styles.actionButton} 
        onPress={() => setCurrentScreen('yearSelect')}
      >
        <Text style={styles.actionButtonText}>Voir les fiches de paie</Text>
        <MaterialIcons name="arrow-forward" size={24} color="#fff" />
      </TouchableOpacity>
    </>
  );

  // Écran de sélection d'année
  const renderYearSelectScreen = () => {
    const years = Object.keys(groupedEmployees).sort((a, b) => b - a);
    
    return (
      <>
        <Text style={styles.screenTitle}>Sélectionnez une année</Text>
        <FlatList
          data={years}
          keyExtractor={(item) => item}
          renderItem={({ item: year }) => (
            <TouchableOpacity
              style={styles.selectionItem}
              onPress={() => handleYearSelect(year)}
            >
              <Text style={styles.selectionItemText}>{year}</Text>
              <MaterialIcons name="chevron-right" size={24} color="#666" />
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.listContent}
        />
      </>
    );
  };

  // Écran de sélection de mois
  const renderMonthSelectScreen = () => {
    const months = Object.keys(groupedEmployees[selectedYear] || {}).sort((a, b) => b - a);
    
    return (
      <>
        <View style={styles.breadcrumb}>
          <Text style={styles.screenTitle}>
            {selectedYear}
          </Text>
          <TouchableOpacity onPress={handleResetYear} style={styles.changeButton}>
            <Text style={styles.changeButtonText}>Changer d'année</Text>
          </TouchableOpacity>
        </View>
        
        <FlatList
          data={months}
          keyExtractor={(item) => item}
          renderItem={({ item: month }) => (
            <TouchableOpacity
              style={styles.selectionItem}
              onPress={() => handleMonthSelect(month)}
            >
              <Text style={styles.selectionItemText}>{monthNames[month - 1]}</Text>
              <MaterialIcons name="chevron-right" size={24} color="#666" />
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Aucun mois disponible pour cette année.</Text>
          }
        />
      </>
    );
  };

  // Écran de liste des employés
  const renderEmployeeListScreen = () => {
    const employeesInMonth = groupedEmployees[selectedYear]?.[selectedMonth] || [];
    
    return (
      <>
        <View style={styles.breadcrumb}>
          <Text style={styles.screenTitle}>
            {monthNames[selectedMonth - 1]} {selectedYear}
          </Text>
          <TouchableOpacity onPress={handleResetMonth} style={styles.changeButton}>
            <Text style={styles.changeButtonText}>Changer</Text>
          </TouchableOpacity>
        </View>
        
        <FlatList
          data={employeesInMonth}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={styles.employeeCard} 
              onPress={() => handleEmployeeClick(item)}
            >
              <View style={[styles.iconContainer, { backgroundColor: '#4B6BFF20' }]}>
                <Text style={styles.iconText}><Feather name="user" size={24} color="black" /></Text>
              </View>
              <Text style={styles.cardTitle}>{item.name}</Text>
              <MaterialIcons name="chevron-right" size={24} color="#666" />
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Aucun employé trouvé pour cette période.</Text>
          }
        />
      </>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.BLEU_SOFT} />
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  // Fonction pour déterminer quel écran afficher
  const renderCurrentScreen = () => {
    if (currentScreen === 'main') return renderMainScreen();
    if (currentScreen === 'yearSelect') return renderYearSelectScreen();
    if (currentScreen === 'monthSelect') return renderMonthSelectScreen();
    if (currentScreen === 'employeeList') return renderEmployeeListScreen();
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.WHITE} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Données de paie</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Content */}
      <View style={styles.content}>
        {renderCurrentScreen()}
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
  screenTitle: {
    fontSize: 18,
    fontWeight: '600',
    paddingBottom: 5,
    color: '#333',
  },
  loadingText: {
    marginTop: 10,
    color: COLORS.BLEU_SOFT,
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  errorText: {
    color: '#FF4444',
    fontSize: 16,
  },
  emptyText: {
    textAlign: 'center',
    padding: 20,
    fontSize: 16,
    color: '#666',
  },
  tabContainer: {
    flexDirection: 'row',
    borderRadius: 12,
    backgroundColor: '#F5F5F5',
    marginBottom: 20,
    padding: 4,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  activeTabButton: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666666',
  },
  activeTabText: {
    color: COLORS.BLEU_SOFT,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.BLEU_SOFT,
    borderRadius: 10,
    padding: 16,
    marginTop: 20,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  selectionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.BORDER,
    borderRadius: 12,
    marginBottom: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  selectionItemText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  listContent: {
    paddingBottom: 20,
  },
  breadcrumb: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  changeButton: {
    backgroundColor: COLORS.BLEU_SOFT,
    borderRadius: 6,
    padding: 6,
    paddingHorizontal: 12,
  },
  changeButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  employeeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.BLEU_SOFT,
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
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconText: {
    fontSize: 20,
  },
  cardTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
});

export default EmployeePayslipScreen;