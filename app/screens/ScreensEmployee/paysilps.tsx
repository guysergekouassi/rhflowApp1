//paysilps.tsx
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import AntDesign from '@expo/vector-icons/AntDesign';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../constants/colors';
import { payslipApi, userDataApi } from '../../services/api';

import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';



interface Payslip {
  id: string;
  employee_id: string;
  salary_month: string; // au format "2025-01"
  salary_brut: number;
  total_retenue: number;
  net_payble: number;
}

interface YearGroup {
  year: string;
  payslips: Payslip[];
}

// Fonction pour convertir le format de mois (2025-01 → Janvier)
const formatMonth = (monthDate: string) => {
  const [year, month] = monthDate.split('-');
  const date = new Date(parseInt(year), parseInt(month) - 1, 1);
  
  // Formater le mois en français
  const monthNames = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];
  
  return monthNames[date.getMonth()];
};

// Fonction pour extraire l'année du format salary_month (2025-01 → 2025)
const extractYear = (monthDate: string) => {
  return monthDate.split('-')[0];
};

// Fonction pour formater les montants en FCFA
const formatAmount = (amount: number) => {
  return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + "  XOF";
};

const Payslips = () => {
  const [payslips, setPayslips] = useState<Payslip[]>([]);
  const [loading, setLoading] = useState(true);
  const [employee, setEmployee] = useState(null);
  const [expandedYears, setExpandedYears] = useState<string[]>([]);
  const router = useRouter();  
  const [viewLoading, setViewLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [pdfUrl, setPdfUrl] = useState('');
  const [currentPayslip, setCurrentPayslip] = useState<Payslip | null>(null);
  
  const loadCompteData = async () => {
    setLoading(true);
    try {
      const userResponse = await userDataApi.getEmpInfo();
      setEmployee(userResponse.data);
      
      // Après avoir obtenu emp, chargez les bulletins
      fetchPayslips(userResponse.data.empid);
    } catch (error) {
      console.error('Erreur lors du chargement du compte:', error);
      Alert.alert('Erreur', 'Impossible de charger vos informations');
    }
  };

  useEffect(() => {
    loadCompteData();
  }, []);
  
  const fetchPayslips = async (empId) => {
    try {
      const response = await payslipApi.getPayslips(empId);
      setPayslips(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des fiches de paie:', error);
    } finally {
      setLoading(false);
    }
  };

const handleView = async (id: string) => {
  setViewLoading(true);
  try {
    // Trouver les détails du bulletin de paie
    const payslip = payslips.find(p => p.id === id);
    if (!payslip) {
      Alert.alert('Erreur', 'Bulletin de paie introuvable');
      return;
    }

    // Vérifier que l'URL est valide
    if (!payslip.employee_id || !payslip.salary_month) {
      Alert.alert('Erreur', 'Données du bulletin de paie incomplètes');
      return;
    }

    // Construire l'URL du PDF
    const pdfUrl = `https://dc-knowing.com/RHFLOW/public/payslip/pdf/${payslip.employee_id}/${payslip.salary_month}`;

    // Naviguer vers l'écran de visualisation du PDF
    router.push({
      pathname: '/screens/ScreensEmployee/payslip-view',
      params: {
        pdfUrl: pdfUrl,
        payslipTitle: `Bulletin - ${formatMonth(payslip.salary_month)} ${extractYear(payslip.salary_month)}`,
        employeeId: payslip.employee_id,
        salaryMonth: payslip.salary_month
      }
    });

  } catch (error) {
    console.error('Erreur lors de l\'affichage du bulletin:', error);
    Alert.alert(
      'Erreur', 
      'Impossible de charger le bulletin de paie. Vérifiez votre connexion internet.'
    );
  } finally {
    setViewLoading(false);
  }
};

// Fonction handleDownload améliorée
const handleDownload = async (id: string) => {
  try {
    const payslip = payslips.find(p => p.id === id);
    if (!payslip) {
      Alert.alert('Erreur', 'Bulletin de paie introuvable');
      return;
    }

    Alert.alert('Téléchargement', 'Le téléchargement du bulletin a commencé...');

    // Construire l'URL de téléchargement
    const downloadUrl = `https://dc-knowing.com/RHFLOW/public/payslip/pdf/${payslip.employee_id}/${payslip.salary_month}`;
    
    // Nom du fichier
    const fileName = `Bulletin_${payslip.salary_month}.pdf`;
    const fileUri = FileSystem.documentDirectory + fileName;

    // Télécharger le fichier
    const downloadResult = await FileSystem.downloadAsync(downloadUrl, fileUri);

    if (downloadResult.status === 200) {
      // Partager le fichier téléchargé
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(downloadResult.uri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Enregistrer le bulletin de paie'
        });
      } else {
        Alert.alert('Succès', 'Le bulletin de paie a été téléchargé avec succès');
      }
    } else {
      throw new Error('Échec du téléchargement');
    }
  } catch (error) {
    console.error('Erreur lors du téléchargement du bulletin:', error);
    Alert.alert('Erreur', 'Impossible de télécharger le bulletin de paie. Vérifiez votre connexion internet.');
  }
};
  
  // Bonus : Fonction pour partager directement le PDF si nécessaire
  const sharePdf = async (uri: string) => {
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri);
    } else {
      Alert.alert('Partage non disponible', 'Impossible de partager le fichier sur cet appareil.');
    }
  };
  // Groupe les bulletins de paie par année
  const groupPayslipsByYear = (): YearGroup[] => {
    const yearGroups: { [key: string]: Payslip[] } = {};
    
    payslips.forEach(payslip => {
      const year = extractYear(payslip.salary_month);
      if (!yearGroups[year]) {
        yearGroups[year] = [];
      }
      yearGroups[year].push(payslip);
    });
    
    // Convertir l'objet en tableau pour FlatList et trier par année (plus récent d'abord)
    return Object.keys(yearGroups)
      .sort((a, b) => parseInt(b) - parseInt(a))
      .map(year => ({
        year,
        payslips: yearGroups[year].sort((a, b) => 
          // Trier les bulletins par mois au sein de chaque année (plus récent d'abord)
          new Date(b.salary_month).getTime() - new Date(a.salary_month).getTime()
        )
      }));
  };

  const toggleYearExpansion = (year: string) => {
    setExpandedYears(prev => 
      prev.includes(year)
        ? prev.filter(y => y !== year)
        : [...prev, year]
    );
  };

  const NoPayslipsContent = () => (
    <View style={styles.noPayslipsContainer}>
      <MaterialIcons name="info-outline" size={64} color="#009688" />
      <Text style={styles.noPayslipsTitle}>Bulletins de paie</Text>
      <Text style={styles.noPayslipsSubtitle}>
        Aucun bulletin de paie disponible
      </Text>
    </View>
  );

  const renderYearGroup = ({ item }: { item: YearGroup }) => {
    const isExpanded = expandedYears.includes(item.year);
    
    return (
      <View style={styles.yearContainer}>
        <TouchableOpacity 
          style={[styles.yearHeader, isExpanded && styles.expandedYearHeader]}
          onPress={() => toggleYearExpansion(item.year)}
        >
          <Text style={styles.yearTitle}>{item.year}</Text>
          <View style={[styles.expandIcon, isExpanded && styles.expandedIcon]}>
            <Ionicons 
              name={isExpanded ? 'chevron-up' : 'chevron-down'} 
              size={20} 
              color={COLORS.WHITE} 
            />
          </View>
        </TouchableOpacity>

        {isExpanded && (
          <View style={styles.payslipsContainer}>
            {item.payslips.map((payslip) => (
              <View key={payslip.id} style={styles.payslipCard}>
                <View style={styles.payslipHeader}>
                  <View style={styles.dateContainer}>
                    <Text style={styles.month}>{formatMonth(payslip.salary_month)}</Text>
                    <Text style={styles.year}>{item.year}</Text>
                  </View>
                  <View style={styles.buttonContainer}>
                     {/* Nouveau bouton Voir */}
                     <TouchableOpacity 
                      style={styles.showButton}
                      onPress={() => handleView(payslip.id)}
                      disabled={viewLoading}
                    >
                      {viewLoading ? (
                        <ActivityIndicator size="small" color={COLORS.TURQUOISE} />
                      ) : (
                        <AntDesign name="eyeo" size={16} color="black" />
                      )}
                    </TouchableOpacity>

                    {/* Bouton Télécharger */}
                    <TouchableOpacity 
                      style={styles.downloadButton}
                      onPress={() => handleDownload(payslip.id)}
                    >
                      <AntDesign name="download" size={16} color="black" />
                    </TouchableOpacity>
                  </View>
                </View>
                <View style={styles.divider} />
                <View style={styles.payslipDetails}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Salaire brut</Text>
                    <Text style={styles.detailValue}>{formatAmount(payslip.salary_brut)}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Retenues</Text>
                    <Text style={styles.detailValue}>{formatAmount(payslip.total_retenue)}</Text>
                  </View>
                  <View style={[styles.detailRow, styles.netSalaryRow]}>
                    <Text style={styles.netSalaryLabel}>Salaire net</Text>
                    <Text style={styles.netSalaryValue}>{formatAmount(payslip.net_payble)}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <MaterialIcons name="arrow-back" size={24} color={COLORS.WHITE} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Bulletins de paie</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.TURQUOISE} />
          <Text style={{ marginTop: 10, color: COLORS.DARK_GRAY }}>Chargement des bulletins de paie...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const yearGroups = groupPayslipsByYear();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color={COLORS.WHITE} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Bulletins de paie</Text>
        <View style={{ width: 24 }} />
      </View>
      
      <View style={styles.content}>
        {payslips.length > 0 ? (
          <FlatList
            data={yearGroups}
            keyExtractor={(item) => item.year}
            renderItem={renderYearGroup}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <NoPayslipsContent />
        )}
      </View>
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
  content: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingTop: 20,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 30,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.WHITE,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  noPayslipsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  noPayslipsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    textAlign: 'center',
  },
  noPayslipsSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  yearContainer: {
    marginBottom: 16,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  yearHeader: {
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.TURQUOISE,
    borderRadius: 12,
  },
  expandedYearHeader: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  yearTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.WHITE,
  },
  expandIcon: {
    padding: 4,
  },
  expandedIcon: {
    transform: [{ rotate: '0deg' }],
  },
  payslipsContainer: {
    padding: 12,
    backgroundColor: 'white',
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: '#E0E0E0',
  },
  payslipCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    marginBottom: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  payslipHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateContainer: {
    flexDirection: 'column',
  },
  month: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.DARK_GRAY,
  },
  year: {
    fontSize: 14,
    color: COLORS.DARK_GRAY,
    opacity: 0.8,
  },
  downloadButton: {
    flexDirection: 'row',
    backgroundColor: '#F9D923',
    padding: 8,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  showButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.ACCENT,
    padding: 8,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  downloadButtonText: {
    color: "#333",
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 8, // Espace entre les boutons
  },
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 12,
  },
  payslipDetails: {
    marginTop: 4,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: COLORS.DARK_GRAY,
  },
  detailValue: {
    fontSize: 14,
    color: COLORS.DARK_GRAY,
    fontWeight: '500',
  },
  netSalaryRow: {
    marginTop: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  netSalaryLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.DARK_GRAY,
  },
  netSalaryValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.TURQUOISE,
  },
   // Styles pour la modal
   modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '90%',
    height: '80%',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15
  },
  webView: {
    width: '100%',
    height: '85%',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
  },
  webViewLoading: {
    position: 'absolute',
    top: 0, 
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
  loadingText: {
    marginTop: 10,
    color: COLORS.DARK_GRAY,
  },
  closeButton: {
    backgroundColor: COLORS.TURQUOISE,
    borderRadius: 20,
    padding: 10,
    elevation: 2,
    marginTop: 15,
    width: '50%',
  },
  closeButtonText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

export default Payslips;