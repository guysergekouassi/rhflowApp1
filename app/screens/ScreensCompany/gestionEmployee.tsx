import { FontAwesome5, Ionicons, MaterialCommunityIcons, MaterialIcons, } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../constants/colors';
import { companyApi } from '../../services/api';

interface Employee {
  id: string;
  name: string;
  salary_type: number;
  branch: string;
  branch_name: string;
  service: string;
  department_name: string;
  designation_name: string;
  end_date?: string;
  position: string;
  contractEnd: string;
}

interface CategoryButtonProps {
  title: string;
  value: string;
}

const EmployeeManagement = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEmployeeData();
  }, []);

  const fetchEmployeeData = async () => {
    setLoading(true);
    try {
      const response = await companyApi.getEmployeesInfo();
      setEmployees(response.data.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des données:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour formater les dates
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
  };

  const getSalaryTypeLabel = (salaryType: number) => {
    return salaryType === 1 ? 'Mensuel' : 'Journalier';
  };

  const CategoryButton = ({ title, value }: CategoryButtonProps) => (
    <TouchableOpacity
      style={[
        styles.categoryButton,
        selectedCategory === value && styles.categoryButtonSelected
      ]}
      onPress={() => setSelectedCategory(value)}
    >
      <Text style={[
        styles.categoryButtonText,
        selectedCategory === value && styles.categoryButtonTextSelected
      ]}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  const filteredEmployees = employees.filter(employee => {
    // Filtre par recherche
    const matchesSearch = !searchQuery || 
      employee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (employee.branch && employee.branch.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (employee.service && employee.service.toLowerCase().includes(searchQuery.toLowerCase()));
  
    // Filtre par catégorie
    const matchesCategory = 
      selectedCategory === 'all' ||
      (selectedCategory === 'mensuel' && employee.salary_type === 1) ||
      (selectedCategory === 'journalier' && employee.salary_type === 2);
  
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.BLEU_SOFT} />
        <Text style={{ marginTop: 10, color: COLORS.GRAY }}>Chargement des employés...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color={COLORS.WHITE} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Listing Employés</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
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
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesContainer}
        >
          <CategoryButton title="Tous" value="all" />
          <CategoryButton title="Mensuels" value="mensuel" />
          <CategoryButton title="Journaliers" value="journalier" />
        </ScrollView>

        <View style={styles.employeesList}>
          {filteredEmployees.length === 0 ? (
            <View style={{ alignItems: 'center', marginTop: 40 }}>
              <Text style={{ color: '#999', fontSize: 16 }}>
                Aucun employé {selectedCategory === 'mensuel'
              ? 'mensuel'
              : selectedCategory === 'journalier'
              ? 'journalier'
              : ''} trouvé.
              </Text>
            </View>
            ) : (
              filteredEmployees.map((employee) => (
                <TouchableOpacity
                  key={employee.id}
                  style={styles.employeeCard}
                  onPress={() => setSelectedEmployee(employee)}
                >
                  <View style={styles.employeeHeader}>
                    <Text style={styles.employeeName}>{employee.name}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <View style={[
                      styles.statusBadge,
                      employee.salary_type === 1 ? styles.statusMensuel : styles.statusJournalier
                    ]}>
                      <Text style={styles.statusText}>{getSalaryTypeLabel(employee.salary_type)}</Text>
                    </View>
                  </View>

                  <View style={styles.employeeDetails}>
                    <View style={styles.detailRow}>
                      <FontAwesome5 name="building" size={16} color="#666" />
                      <Text style={styles.detailText}>
                        {employee.branch_name || employee.branch || 'Non spécifié'}
                      </Text>
                    </View>

                    <View style={styles.detailRow}>
                      <MaterialCommunityIcons name="briefcase" size={16} color="#666" />
                      <Text style={[styles.detailText, { flexWrap: 'wrap' }]}>
                        {employee.department_name} - {employee.designation_name}
                      </Text>
                    </View>

                    <View style={styles.detailRow}>
                      <MaterialCommunityIcons name="calendar" size={16} color="#666" />
                      <Text style={styles.detailText}>
                        {employee.end_date ? `Fin contrat: ${formatDate(employee.end_date)}` : 'CDI'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.cardFooter}>
                    <MaterialIcons name="chevron-right" size={20} color="#999" />
                  </View>
                </TouchableOpacity>
              ))
            )}
        </View>
      </ScrollView>

      <Modal
        visible={selectedEmployee !== null}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setSelectedEmployee(null)}
      >
        {selectedEmployee && (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.4)' }}>
            <View style={[styles.modalContent, { width: '90%', borderRadius: 16, padding: 24 }]}>
              <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Détails de l'employé</Text>
              <TouchableOpacity
                onPress={() => setSelectedEmployee(null)}
                style={styles.closeButton}
              >
                <MaterialIcons name="close" size={24} color="#666" />
              </TouchableOpacity>
              </View>

              <View style={styles.modalBody}>
              <Text style={styles.modalName}>{selectedEmployee.name}</Text>
              <View style={[
                styles.statusBadge,
                selectedEmployee.salary_type === 1 ? styles.statusMensuel : styles.statusJournalier,
                { alignSelf: 'flex-start', marginTop: 8 }
              ]}>
                <Text style={styles.statusText}>{getSalaryTypeLabel(selectedEmployee.salary_type)}</Text>
              </View>

              <View style={styles.modalSection}>
                <Text style={styles.sectionTitle}>Informations professionnelles</Text>
                <View style={styles.detailRow}>
                <FontAwesome5 name="building" size={24} color="black" />
                <Text style={styles.modalDetailText}>{selectedEmployee.branch_name}</Text>
                </View>
                <View style={styles.detailRow}>
                <MaterialCommunityIcons name="briefcase" size={24} color="black" />
                <Text style={styles.modalDetailText}>
                  {selectedEmployee.service} - {selectedEmployee.designation_name}
                </Text>
                </View>
                <View style={styles.detailRow}>
                 <MaterialCommunityIcons name="calendar" size={24} color="black" />
                <Text style={styles.modalDetailText}>
                  Fin de contrat: {selectedEmployee.end_date ? formatDate(selectedEmployee.end_date) : 'CDI'}
                </Text>
                </View>
              </View>
              </View>
            </View>
            </View>
        )}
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
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  categoriesContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.WHITE,
    marginHorizontal: 15,
    marginTop: 20,
    borderRadius: 10,
    padding: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  categoryButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#fff',
    marginRight: 12,
  },
  categoryButtonSelected: {
    backgroundColor: COLORS.BLEU_SOFT,
  },
  categoryButtonText: {
    color: '#666',
    fontSize: 14,
    padding: 5,
    fontWeight: '500',
  },
  categoryButtonTextSelected: {
    color: '#fff',
  },
  employeesList: {
    padding: 16,
  },
  employeeCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  employeeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  employeeName: {
    fontSize: 14,
    flexWrap: 'wrap',
    fontWeight: '600',
    color: '#333',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusMensuel: {
    backgroundColor: '#e6f4ea',
  },
  statusJournalier: {
    backgroundColor: '#fff3e0',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  employeeDetails: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  detailText: {
    color: '#666',
    fontSize: 12,
  },
  cardFooter: {
    marginTop: 12,
    alignItems: 'flex-end',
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
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  closeButton: {
    padding: 4,
  },
  modalBody: {
    paddingBottom: 20,
  },
  modalName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
  },
  modalSection: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  modalDetailText: {
    fontSize: 16,
    color: '#666',
  },
});

export default EmployeeManagement;