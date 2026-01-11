import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../constants/colors';
import { payslipCompanyApi } from '../../services/api';

const CotisationsScreen = () => {
  const [cotisations, setCotisations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastMonth, setlastMonth] = useState(null);
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [summary, setSummary] = useState({
    totalImpotBrut: 0,
    totalReductionRICF: 0,
    totalITS: 0,
    totalContribEmployeur: 0,
    totalContribExpatrie: 0,
    totalContribEmployeurITS: 0,
    totalTaxeFPC: 0,
    totalTaxeApprentissage: 0,
    totalFDFP: 0,
    totalIMPOT: 0,
    totalCNPS: 0,
    totalCMU: 0,
    totalGeneral: 0,
    effectifsH: 0,
    effectifsF: 0
  });
  const router = useRouter();

  useEffect(() => {
    fetchLastMonth();
  }, []); // Only fetch once when component mounts
  
  useEffect(() => {
    if (date) {
      fetchCotisations();
    }
  }, [date]); // Fetch cotisations when date updates

  const fetchLastMonth = async () => {
    setLoading(true);
    try {
      const response = await payslipCompanyApi.getlastPayslipsCompany();
      setlastMonth(response.data);
      setDate(new Date(response.data.salary_month)); // Initialiser la date avec le dernier 
    } catch (error) {
      console.error('Erreur lors de la récupération des données:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCotisations = async () => {
    try {
      setLoading(true);
      // Formatage de la date au format YYYY-MM
      const formattedDate = format(date, 'yyyy-MM'); 
      
      // Appel API
      const data = await payslipCompanyApi.getCotisationCompany(formattedDate);
      //console.log("Données récupérées:", data);  
      
      // Correction: vérifier si data est un tableau vide
      if (!data || !Array.isArray(data) || data.length === 0) {  
        setError('Aucune donnée disponible pour cette période');
        setCotisations([]);
        setSummary({
          totalImpotBrut: 0,
          totalReductionRICF: 0,
          totalITS: 0,
          totalContribEmployeur: 0,
          totalContribExpatrie: 0,
          totalContribEmployeurITS: 0,
          totalTaxeFPC: 0,
          totalTaxeApprentissage: 0,
          totalFDFP: 0,
          totalIMPOT: 0,
          totalCNPS: 0,
          totalCMU: 0,
          totalGeneral: 0,
          effectifsH: 0,
          effectifsF: 0
        });
      } else {
        // Traitement des données pour le format du tableau
        processCotisationData(data);
        setError(null);
      }
    } catch (err) {
      console.error('Erreur lors du chargement des cotisations:', err);
      setError('Impossible de charger les données. Veuillez réessayer.');
      setCotisations([]);
    } finally {
      setLoading(false);
    }
  };

  const processCotisationData = (employeesData) => {
    // Initialiser les totaux
    let impotBrut = 0;
    let reductionRICF = 0;
    let contribEmployeur = 0;
    let contribExpatrie = 0;
    let taxeFPC = 0;
    let taxeApprentissage = 0;
    let cnpsSal = 0;
    let cnpsEmp = 0;
    let cmuSal = 0;
    let cmuEmp = 0;
    let accTrav = 0;
    let pfEmp = 0;
    
    // Calculer les totaux à partir des données des employés
    employeesData.forEach(emp => {
      impotBrut += parseFloat(emp.Imp_brut || 0);
      if(parseFloat(emp.Imp_brut || 0) < parseFloat(emp.ricf || 0)){
        reductionRICF += parseFloat(emp.Imp_brut || 0);
      }else{
        reductionRICF += parseFloat(emp.ricf || 0);
      }
           
      if (emp.charge_expat === "expat") {
        contribExpatrie += parseFloat(emp.ce_exp_emp || 0);
        contribEmployeur += parseFloat(emp.ce_emp || 0);
      } else {
        contribEmployeur += parseFloat(emp.ce_emp || 0);
      }
      
      taxeFPC += parseFloat(emp.taxe_fpc || 0);
      taxeApprentissage += parseFloat(emp.taxe_appr || 0);
      cnpsSal += parseFloat(emp.cnps_sal || 0);
      cnpsEmp += parseFloat(emp.cnps_emp || 0);
      cmuSal += parseFloat(emp.cmu_sal || 0);
      cmuEmp += parseFloat(emp.cmu_emp || 0);
      accTrav += parseFloat(emp.acc_trav || 0);
      pfEmp += parseFloat(emp.pf_emp || 0);
    });
    
    // Calculer les totaux par catégorie
    const totalITS = impotBrut - reductionRICF;
    const totalContribEmployeurITS = contribEmployeur + contribExpatrie;
    const totalFDFP = taxeFPC + taxeApprentissage;
    const totalIMPOTSal = totalITS;
    const totalIMPOTEmp = totalContribEmployeurITS;
    const totalIMPOT = totalITS + totalContribEmployeurITS + totalFDFP;
    const totalCNPS = cnpsSal + cnpsEmp + accTrav + pfEmp;
    const totalCMU = cmuSal + cmuEmp;
    const totalGeneral = totalITS + totalContribEmployeurITS + totalFDFP + cnpsEmp + accTrav + pfEmp + cmuEmp;
    
    // Calculer les effectifs
    const effectifsH = employeesData.filter(emp => emp.sexe === 'Male').length;
    const effectifsF = employeesData.filter(emp => emp.sexe === 'Female').length;

    // Version simplifiée pour mobile - uniquement avec les informations essentielles
    const cotisationsData = [
      { 
        rubrique: 'ITS - Part salariale',
        montantSalarial: totalITS.toFixed(0), 
        montantPatronal: '0', 
        montantGlobal: totalITS.toFixed(0),
        isHeader: true 
      },
      { 
        rubrique: 'ITS - Part patronale',
        montantSalarial: '0', 
        montantPatronal: totalContribEmployeurITS.toFixed(0), 
        montantGlobal: totalContribEmployeurITS.toFixed(0),
        isHeader: true
      },
      { 
        rubrique: 'FDFP',
        montantSalarial: '0', 
        montantPatronal: totalFDFP.toFixed(0), 
        montantGlobal: totalFDFP.toFixed(0),
        isHeader: true
      },
      { 
        rubrique: 'Total IMPOT',
        montantSalarial: totalIMPOTSal.toFixed(0), 
        montantPatronal: (totalIMPOTEmp+totalFDFP).toFixed(0), 
        montantGlobal: totalIMPOT.toFixed(0),
        isTotalImpot: true
      },
      { 
        rubrique: 'Total CNPS',
        montantSalarial: cnpsSal.toFixed(0), 
        montantPatronal: (cnpsEmp + accTrav + pfEmp).toFixed(0), 
        montantGlobal: totalCNPS.toFixed(0),
        isTotalCnps: true
      },
      { 
        rubrique: 'Total CMU',
        montantSalarial: cmuSal.toFixed(0), 
        montantPatronal: cmuEmp.toFixed(0), 
        montantGlobal: totalCMU.toFixed(0),
        isTotalCmu: true
      },
      { 
        rubrique: 'Total Général',
        montantSalarial: (totalITS + cnpsSal + cmuSal).toFixed(0), 
        montantPatronal: (totalContribEmployeurITS + totalFDFP + cnpsEmp + accTrav + pfEmp + cmuEmp).toFixed(0), 
        montantGlobal: totalGeneral.toFixed(0),
        isTotal: true
      },
    ];
    
    // Mettre à jour le state
    setCotisations(cotisationsData);
    
    // Mettre à jour le résumé
    setSummary({
      totalImpotBrut: impotBrut,
      totalReductionRICF: reductionRICF,
      totalITS: totalITS,
      totalContribEmployeur: contribEmployeur,
      totalContribExpatrie: contribExpatrie,
      totalContribEmployeurITS: totalContribEmployeurITS,
      totalTaxeFPC: taxeFPC,
      totalTaxeApprentissage: taxeApprentissage,
      totalFDFP: totalFDFP,
      totalCNPS: totalCNPS,
      totalCMU: totalCMU,
      totalGeneral: totalGeneral,
      effectifsH: effectifsH,
      effectifsF: effectifsF
    });
  };

  const onChangeDate = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const formatCurrency = (value) => {
    // S'assurer que value est un nombre
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    return isNaN(numValue) ? '0' : Math.round(numValue).toLocaleString('fr-FR');
  };

  const renderTableHeader = () => (
    <View style={styles.tableHeader}>
      <Text style={[
        styles.headerCell, 
        { flex: 2.5 }
      ]}>Rubrique</Text>
      <Text style={[
        styles.headerCell, 
        { flex: 1 }
      ]}>Mont. Sal.</Text>
      <Text style={[
        styles.headerCell, 
        { flex: 1 }
      ]}>Mont. Pat.</Text>
      <Text style={[
        styles.headerCell, 
        { flex: 1 },
        styles.lastCell
      ]}>Total</Text>
    </View>
  );
  
  const renderTableRow = (item, index) => (
    <View key={index} style={[
      styles.tableRow, 
      item.isHeader && styles.headerRow,
      item.isTotalImpot && styles.totalRowImpot,
      item.isTotalCnps && styles.totalRowCnps,
      item.isTotalCmu && styles.totalRowCmu,
      item.isTotal && styles.totalRow,
    ]}>
      <Text style={[
        styles.cell, 
        { flex: 2.5 }, 
        item.isHeader && styles.contentCell,
        item.isTotalImpot && styles.totalRowImpot,
        item.isTotalCnps && styles.totalRowCnps,
        item.isTotalCmu && styles.totalRowCmu,
        item.isTotal && styles.totalCell
      ]}>
        {item.rubrique}
      </Text>
      <Text style={[
        styles.cell, 
        { flex: 1, textAlign: 'right' }, 
        item.isHeader && styles.contentCell,
        item.isTotalImpot && styles.totalRowImpot,
        item.isTotalCnps && styles.totalRowCnps,
        item.isTotalCmu && styles.totalRowCmu,
        item.isTotal && styles.totalCell
      ]}>
        {formatCurrency(item.montantSalarial)}
      </Text>
      <Text style={[
        styles.cell, 
        { flex: 1, textAlign: 'right' }, 
        item.isHeader && styles.contentCell,
        item.isTotalImpot && styles.totalRowImpot,
        item.isTotalCnps && styles.totalRowCnps,
        item.isTotalCmu && styles.totalRowCmu,
        item.isTotal && styles.totalCell
      ]}>
        {formatCurrency(item.montantPatronal)}
      </Text>
      <Text style={[
        styles.cell, 
        { flex: 1, textAlign: 'right' }, 
        item.isHeader && styles.contentCell,
        item.isTotalImpot && styles.totalRowImpot,
        item.isTotalCnps && styles.totalRowCnps,
        item.isTotalCmu && styles.totalRowCmu,
        item.isTotal && styles.totalCell,
        styles.lastCell
      ]}>
        {formatCurrency(item.montantGlobal)}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={COLORS.WHITE} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Cotisations</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.BLEU_SOFT} />
          <Text style={{ marginTop: 10, color: COLORS.WHITE }}>Chargement des cotisations...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.WHITE} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tableau des cotisations</Text>
        <TouchableOpacity onPress={fetchCotisations}>
          <Ionicons name="refresh" size={24} color={COLORS.WHITE} />
        </TouchableOpacity>
      </View>
      
      <View style={styles.content}>
        {/* Sélecteur de mois */}
        <View style={styles.dateSelector}>
          <Text style={styles.dateLabel}>Period:</Text>
          <TouchableOpacity 
            style={styles.dateButton} 
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={styles.dateButtonText}>
              {date ? format(date, 'MMMM yyyy', { locale: fr }) : 'Loading...'}
            </Text>
            <Ionicons name="calendar" size={20} color={COLORS.BLEU_SOFT} />
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={date || new Date()} // Ensure date is always valid
              mode="date"
              display="default"
              onChange={onChangeDate}
            />
          )}
        </View>
        
        {error ? (
          <View style={styles.center}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity 
              style={styles.retryButton} 
              onPress={fetchCotisations}
            >
              <Text style={styles.retryButtonText}>Réessayer</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.summaryContainer}>
            <View style={styles.effectifsCard}>
              <View style={styles.effectifsItem}>
                <Ionicons name="man" size={24} color={COLORS.BLEU_SOFT} />
                <Text style={styles.effectifsCount}>{summary.effectifsH || 0}</Text>
              </View>
              <View style={styles.effectifsItem}>
                <Ionicons name="woman" size={24} color={COLORS.ORANGE} />
                <Text style={styles.effectifsCount}>{summary.effectifsF || 0}</Text>
              </View>
            </View>
            
            <View style={styles.tableContainer}>
              {renderTableHeader()}
              
              {cotisations.length > 0 ? (
                cotisations.map((item, index) => renderTableRow(item, index))
              ) : (
                <View style={styles.noDataContainer}>
                  <Text style={styles.noDataText}>Aucune donnée disponible pour cette période</Text>
                </View>
              )}
            </View>
            
            {cotisations.length > 0 && (
              <View style={styles.totalCard}>
                <Text style={styles.totalLabel}>Total à payer</Text>
                <Text style={styles.totalValue}>{formatCurrency(summary.totalGeneral)} XOF</Text>
              </View>
            )}
          </View>
        )}
      </View>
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
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  dateLabel: {
    fontSize: 16,
    marginRight: 10,
    color: COLORS.DARK_GRAY,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  dateButtonText: {
    fontSize: 16,
    marginRight: 8,
    color: '#000',
    textTransform: 'capitalize',
  },
  summaryContainer: {
    flex: 1,
  },
  effectifsCard: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    padding: 10,
    marginBottom: 16,
    elevation: 2,
  },
  effectifsItem: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  effectifsCount: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 5,
    color: COLORS.DARK_GRAY,
  },
  tableContainer: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    marginBottom: 10,
    overflow: 'hidden',
    elevation: 2,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: COLORS.BLEU_SOFT,
    padding: 12,
  },
  contentCell: {
    fontWeight: 'bold',
    fontSize: 12,
    color: '#000',
  },
  headerRow: {
    backgroundColor: '#f5f9ff',
  },
  totalRow: {
    backgroundColor: '#e6f0ff',
  },
  totalRowImpot: {
    backgroundColor:'rgb(255, 230, 230)',
  },
  totalRowCnps: {
    backgroundColor:'rgb(234, 255, 230)',
  },
  totalRowCmu: {
    backgroundColor:'rgb(255, 254, 230)',
  },
  totalCell: {
    fontWeight: 'bold',
    color: COLORS.DARK_GRAY,
  },
  tableRow: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  cell: {
    fontSize: 12,
    color: '#444',
    borderRightWidth: 1,
    borderColor: '#ddd',
    padding: 8, // Ajoute un peu de padding
  },
  headerCell: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    borderRightWidth: 1,
    borderColor: '#ddd',
    padding: 8,
    textAlign: 'center',
  },
  lastCell: {
    borderRightWidth: 0,
  },
  retryButton: {
    backgroundColor: COLORS.BLEU_SOFT,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    marginTop: 15,
  },
  retryButtonText: {
    color: COLORS.WHITE,
    fontSize: 16,
  },
  noDataContainer: {
    padding: 20,
    alignItems: 'center',
  },
  noDataText: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
  },
  errorText: {
    color: 'red',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 15,
  },
  totalCard: {
    backgroundColor: COLORS.SUCCESS,
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    elevation: 3,
  },
  totalLabel: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 5,
  },
  totalValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.WHITE,
  },
});

export default CotisationsScreen;