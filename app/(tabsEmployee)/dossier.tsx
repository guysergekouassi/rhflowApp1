import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Dimensions, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../constants/colors';
import { dossierApi, notificationApi, userDataApi } from '../services/api';





const COLEURS = {
  PRIMARY: '#009688',
  PRIMARY_LIGHT: '#E0F2F1',
  SECONDARY: '#FFC107',
  TEXT: '#424242',
  BACKGROUND: '#FFFFFF',
  BORDER: '#EEEEEE',
  ACCENT: '#00BCD4',
  DANGER: '#EF5350',
};

const screenWidth = Dimensions.get('window').width;

type Section = {
  title: string;
  icon: 'person-outline' | 'document-text-outline' | 'people-outline' | 'calendar-outline' | 'folder-outline' | 'cash-outline' | 'card-outline';
  details?: string[];
  component?: React.ReactNode;
};

type Document = {
  id: string;
  name: string;
  type: string;
  status?: string;
};

const TableHeader = ({ titles }: { titles: string[] }) => (
  <View style={styles.tableHeader}>
    {titles.map((title, index) => (
      <Text 
        key={index} 
        style={{ 
          flex: 1,
          fontWeight: '600',
          color: COLEURS.TEXT,
          fontSize: 12,
        }}
      >
        {title}
      </Text>
    ))}
  </View>
);

const TableRow = ({ data }: { data: { [key: string]: string } }) => (
  <View style={styles.tableRow}>
    {Object.entries(data).map(([key, value], index) => (
      <Text 
        key={index} 
        style={{ 
          flex: 1,
          color: COLEURS.TEXT,
          fontSize: 13,
        }}
      >
        {value}
      </Text>
    ))}
  </View>
);

const EmployeeDetails = () => {
  const router = useRouter();
  const { employeeId } = useLocalSearchParams<{ employeeId: string | string[] }>();
  const id = Array.isArray(employeeId) ? employeeId[0] : employeeId || '';
  const [loading, setLoading] = useState(true);
  const [employeeData, setEmployeeData] = useState<any | null>(null);
  const [employee, setEmployee] = useState(null);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  useEffect(() => {
    loadCompteData();
  }, []);
  
  const loadCompteData = async () => {
    setLoading(true);
    try {
      const userResponse = await userDataApi.getEmpInfo();
      if (userResponse && userResponse.data) {
        setEmployee(userResponse.data);
        
        // Après avoir obtenu emp, chargez le profil
        fetchData(userResponse.data.empid);
      } else {
        console.error('Réponse API utilisateur invalide:', userResponse);
        Alert.alert('Erreur', 'Données utilisateur invalides');
        setLoading(false);
      }
    } catch (error) {
      console.error('Erreur lors du chargement du compte:', error);
      Alert.alert('Erreur', 'Impossible de charger vos informations de l\'employé');
      setLoading(false);
    }
  };

  // Récupérer le nombre de notifications non lues
  const fetchUnreadNotifications = async () => {
    try {
      const response = await notificationApi.getUnreadCountEmp();
      setUnreadNotifications(response.data.unread_count);
    } catch (error) {
      console.error('Erreur lors de la récupération des notifications:', error);
    }
  };

  // Charger les notifications une fois que les données utilisateur sont disponibles
  useEffect(() => {
    if (loadCompteData) {
      fetchUnreadNotifications();
    }
  }, [loadCompteData]);

  const fetchData = async (id) => {
    setLoading(true);
    try {
      const dossierResponse = await dossierApi.getDossiersEmp(id);
      
      // Vérifier si les données sont valides
      if (dossierResponse && dossierResponse.data) {
        setEmployeeData(dossierResponse.data);
      } else {
        console.error('Réponse API dossier invalide:', dossierResponse);
        Alert.alert('Erreur', 'Format de données invalide reçu du serveur');
      }
    } catch (error) {
      console.error('Erreur de chargement des informations employé:', error);
      if (error.response) {
        console.error('Détails de l\'erreur:', error.response.data);
        console.error('Status code:', error.response.status);
      }
      Alert.alert('Erreur', 'Impossible de récupérer les données de l\'employé');
    } finally {
      setLoading(false);
    }
  }

  // Composant détails personnels
  const PersonalDetailsSection = () => {
    if (!employeeData || !employeeData.employee) return null;
    
    const emp = employeeData.employee;
    const maritalStatus = employeeData.maritalStatus?.name || 'Non spécifié';
    const branch = employeeData.branches?.name || 'Non spécifié';
    const department = employeeData.departments?.name || 'Non spécifié';
    
    return (
      <View style={styles.sectionContent}>
        <View style={styles.detailGroup}>
          <Text style={styles.detailLabel}>ID Employé:</Text>
          <Text style={styles.detailValue}>{employeeData.employeesId || 'N/A'}</Text>
        </View>
        <View style={styles.detailGroup}>
          <Text style={styles.detailLabel}>Nom complet:</Text>
          <Text style={styles.detailValue}>{`${emp.name || ''} ${emp.prenom || ''}`}</Text>
        </View>
        <View style={styles.detailGroup}>
          <Text style={styles.detailLabel}>Email:</Text>
          <Text style={styles.detailValue}>{emp.email || 'N/A'}</Text>
        </View>
        <View style={styles.detailGroup}>
          <Text style={styles.detailLabel}>Téléphone:</Text>
          <Text style={styles.detailValue}>{emp.phone || 'N/A'}</Text>
        </View>
        <View style={styles.detailGroup}>
          <Text style={styles.detailLabel}>Date de naissance:</Text>
          <Text style={styles.detailValue}>{emp.dob || 'N/A'}</Text>
        </View>
        <View style={styles.detailGroup}>
          <Text style={styles.detailLabel}>Adresse:</Text>
          <Text style={styles.detailValue}>{emp.address || 'N/A'}</Text>
        </View>
        <View style={styles.detailGroup}>
          <Text style={styles.detailLabel}>Statut marital:</Text>
          <Text style={styles.detailValue}>{maritalStatus}</Text>
        </View>
        <View style={styles.detailGroup}>
          <Text style={styles.detailLabel}>Département:</Text>
          <Text style={styles.detailValue}>{department}</Text>
        </View>
        <View style={styles.detailGroup}>
          <Text style={styles.detailLabel}>Filiale:</Text>
          <Text style={styles.detailValue}>{branch}</Text>
        </View>
      </View>
    );
  };

  // Composant détails contractuels
  const ContractDetailsSection = () => {
    if (!employeeData || !employeeData.contracts) return null;
    
    const contract = employeeData.contracts;
    const designation = employeeData.designations?.name || 'Non spécifié';
    const category = employeeData.categories?.name || 'Non spécifié';
    
    return (
      <View style={styles.sectionContent}>
        <View style={styles.detailGroup}>
          <Text style={styles.detailLabel}>Type de contrat:</Text>
          <Text style={styles.detailValue}>{contract.name || 'N/A'}</Text>
        </View>
        <View style={styles.detailGroup}>
          <Text style={styles.detailLabel}>Poste:</Text>
          <Text style={styles.detailValue}>{designation}</Text>
        </View>
        
        <View style={styles.detailGroup}>
          <Text style={styles.detailLabel}>Date de début:</Text>
          <Text style={styles.detailValue}>{contract.start_date || 'N/A'}</Text>
        </View>
        <View style={styles.detailGroup}>
          <Text style={styles.detailLabel}>Date de fin:</Text>
          <Text style={styles.detailValue}>{contract.end_date || 'Indéterminée'}</Text>
        </View>
        <View style={styles.detailGroup}>
          <Text style={styles.detailLabel}>Salaire:</Text>
          <Text style={styles.detailValue}>{contract.value ? `${contract.value} FCFA` : 'N/A'}</Text>
        </View>
        
        {Array.isArray(employeeData.avenant) && employeeData.avenant.length > 0 && (
          <>
            <Text style={styles.subSectionTitle}>Avenants</Text>
            {employeeData.avenant.map((item: { type_avenant: string; descrip: string; amount: number }, index: number) => (
              <View key={index} style={styles.avenantContainer}>
                <Text style={styles.avenantTitle}>Avenant {index + 1}: {item.type_avenant}</Text>
                <Text style={styles.avenantDetail}>Description: {item.descrip || 'N/A'}</Text>
                <Text style={styles.avenantDetail}>Montant: {item.amount ? `${item.amount} FCFA` : 'N/A'}</Text>
              </View>
            ))}
          </>
        )}
      </View>
    );
  };

  const FamilySection = () => {
    if (!employeeData || !employeeData.famille || employeeData.famille.length === 0) {
      return (
        <View style={styles.sectionContent}>
          <Text style={styles.noDataText}>Aucune information familiale trouvée</Text>
        </View>
      );
    }
  
    const conjoint = employeeData.famille.find(membre => membre.type_membre === 'Conjoint');
    const enfants = employeeData.famille.filter(membre => membre.type_membre === 'Enfant');
  
    return (
      <View style={styles.sectionContent}>
        {conjoint && (
          <View style={styles.familySubsection}>
            <Text style={styles.subSectionTitle}>Information sur le conjoint</Text>
            <View style={styles.detailGroup}>
              <Text style={styles.detailLabel}>Noms:</Text>
              <Text style={styles.detailValue}>{`${conjoint.nom || 'N/A'} ${conjoint.prenoms || ''}`}</Text>
            </View>
            <View style={styles.detailGroup}>
              <Text style={styles.detailLabel}>CMU:</Text>
              <Text style={styles.detailValue}>{conjoint.cmu ? 'Oui' : 'Non'}</Text>
            </View>
          </View>
        )}
  
        {enfants.length > 0 && (
          <View style={styles.familySubsection}>
            <Text style={styles.subSectionTitle}>Information sur les enfants</Text>
            {enfants.map((enfant, index) => (
              <View key={index} style={styles.childContainer}>
                <View style={styles.detailGroup}>
                  <Text style={styles.detailLabel}>Noms:</Text>
                  <Text style={styles.detailValue}>{`${enfant.nom || 'N/A'} ${enfant.prenoms || ''}`}</Text>
                </View>
                <View style={styles.detailGroup}>
                  <Text style={styles.detailLabel}>CMU:</Text>
                  <Text style={styles.detailValue}>{enfant.cmu ? 'Oui' : 'Non'}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    );
  };
  
  
  
  const EventsSection = () => {
    const events = [];
    
    if (employeeData?.terminations) {
      events.push(`Fin de contrat: ${employeeData.terminations.termination_date || 'Date non spécifiée'}`);
    } else {
      events.push('Pas de cessation de contrat en cours');
    }
    
    if (employeeData?.transfers) {
      events.push(`Transfert: ${employeeData.transfers.transfer_date || 'Date non spécifiée'}`);
    } else {
      events.push('Pas de transfert en cours');
    }
    
    if (employeeData?.awards) {
      events.push(`Récompense: ${employeeData.awards.award_name || 'Non spécifiée'}`);
    } else {
      events.push('Pas de récompense en cours');
    }
    
    if (employeeData?.promotions) {
      events.push(`Promotion: ${employeeData.promotions.designation || 'Non spécifiée'}`);
    } else {
      events.push('Pas de promotion en cours');
    }
    
    return (
      <View style={styles.sectionContent}>
        <Text style={styles.sectionSubtitle}>
          Suivi des sanctions, ruptures et autres évènements
        </Text>
        <View style={styles.eventsContainer}>
          {events.map((text, index) => (
            <View key={index} style={styles.eventItem}>
              <Ionicons 
                name="information-circle-outline" 
                size={16} 
                color={COLEURS.PRIMARY} 
                style={{ marginRight: 8 }}
              />
              <Text style={styles.eventText}>{text}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  };
  
  const DocumentsSection = () => {
    if (!employeeData?.documents || !Array.isArray(employeeData.documents) || employeeData.documents.length === 0) {
      return (
        <View style={styles.sectionContent}>
          <Text style={styles.noDataText}>Aucun document trouvé</Text>
        </View>
      );
    }
    
    const documents = employeeData.documents.map(doc => ({
      id: doc.id?.toString() || '',
      name: doc.name || 'Document sans nom',
      type: doc.file_type || 'document',
      status: doc.status || 'En attente'
    }));
  
    return (
      <View style={styles.sectionContent}>
        {documents.map((doc, index) => (
          <View 
            key={doc.id || index}
            style={[
              styles.documentItem,
              index !== documents.length - 1 && styles.documentItemBorder
            ]}
          >
            <View style={styles.documentIconContainer}>
              <Ionicons
                name={doc.type === 'image' ? 'image-outline' : 'document-text-outline'}
                size={18}
                color={COLEURS.PRIMARY}
              />
            </View>
            <Text style={styles.documentName}>{doc.name}</Text>
            {doc.status && (
              <View style={[
                styles.statusBadge,
                doc.status === 'Validé' ? styles.validatedStatus : styles.pendingStatus
              ]}>
                <Text style={styles.statusText}>{doc.status}</Text>
              </View>
            )}
          </View>
        ))}
      </View>
    );
  };
  
  // Composant détails bancaires
  const BankDetailsSection = () => {
    if (!employeeData || !employeeData.employee) return null;
    
    const emp = employeeData.employee;
    
    return (
      <View style={styles.sectionContent}>
        <View style={styles.detailGroup}>
          <Text style={styles.detailLabel}>Nom du titulaire:</Text>
          <Text style={styles.detailValue}>{`${emp.name || ''}`}</Text>
        </View>
        <View style={styles.detailGroup}>
          <Text style={styles.detailLabel}>Numéro de compte:</Text>
          <Text style={styles.detailValue}>{emp.account_number || 'Non spécifié'}</Text>
        </View>
        <View style={styles.detailGroup}>
          <Text style={styles.detailLabel}>Nom de la banque:</Text>
          <Text style={styles.detailValue}>{emp.bank_name || 'Non spécifié'}</Text>
        </View>
        <View style={styles.detailGroup}>
          <Text style={styles.detailLabel}>Code d'identificateur:</Text>
          <Text style={styles.detailValue}>{emp.bank_identifier_code || 'Non spécifié'}</Text>
        </View>
      </View>
    );
  };

  const sections: Section[] = [
    {
      title: 'Détail personnel',
      icon: 'person-outline',
      component: <PersonalDetailsSection />
    },
    {
      title: 'Détails contractuels',
      icon: 'document-text-outline',
      component: <ContractDetailsSection />
    },
    {
      title: 'Famille',
      icon: 'people-outline',
      component: <FamilySection />
    },
    { 
      title: 'Évènements',
      icon: 'calendar-outline',
      component: <EventsSection />
    },
    { 
      title: 'Documents',
      icon: 'folder-outline',
      component: <DocumentsSection />
    },
    { 
      title: 'Détail bancaire',
      icon: 'card-outline',
      component: <BankDetailsSection />
    },
  ];

  const renderSection = ({ item }: { item: Section }) => {
    const isExpanded = expandedSection === item.title;

    return (
      <View style={styles.sectionContainer}>
        <TouchableOpacity 
          style={[
            styles.sectionHeader, 
            isExpanded && styles.expandedHeader
          ]}
          onPress={() => setExpandedSection(isExpanded ? null : item.title)}
        >
          <View style={styles.sectionTitleContainer}>
            <Ionicons name={item.icon} size={20} color={COLEURS.PRIMARY} style={styles.sectionIcon} />
            <Text style={styles.sectionTitle}>
              {item.title}
            </Text>
          </View>
          {(item.details || item.component) && (
            <View style={[
              styles.expandIcon,
              isExpanded && styles.expandedIcon
            ]}>
              <Ionicons 
                name={isExpanded ? 'chevron-up-outline' : 'chevron-down-outline'} 
                size={18} 
                color={COLEURS.PRIMARY} 
              />
            </View>
          )}
        </TouchableOpacity>

        {isExpanded && (
          item.component || (
            <View style={styles.detailsContainer}>
              {item.details?.map((detail, index) => (
                <View 
                  key={index}
                  style={[
                    styles.detailItem,
                    index !== item.details!.length - 1 && styles.detailItemBorder
                  ]}
                >
                  <Text style={styles.detailText}>
                    {detail}
                  </Text>
                </View>
              ))}
            </View>
          )
        )}
      </View>
    );
  };
  
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#009688" />
      </View>
    );
  }

  const NoSituationsContent = () => (
    <View style={styles.noSituationsContainer}>
      <MaterialIcons name="info-outline" size={64} color="#009688" />
      <Text style={styles.noSituationsTitle}>
        {`Information employé :`}
      </Text>
      <Text style={styles.noSituationsSubtitle}>
        Aucune donnée trouvée pour cet employé
      </Text>
    </View>
  );  

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.headerTitle}>Mon Dossier</Text>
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

      <View style={styles.content}>
        {loading ? (
              <ActivityIndicator size="large" color="#009688" style={styles.loader} />
            )  : employeeData ? (
          <FlatList
            data={sections}
            keyExtractor={(item) => item.title}
            renderItem={renderSection}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <NoSituationsContent />
        )}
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
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 15,
  },
  notificationButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: COLORS.WHITE,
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
  content: {
    flex: 1,
    padding: 16,
    backgroundColor: COLORS.WHITE,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  listContainer: {
    padding: 10,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noSituationsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  noSituationsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    textAlign: 'center',
  },
  noSituationsSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  
  noDataText: { 
    textAlign: 'center', 
    marginTop: 20, 
    color: COLEURS.TEXT 
  },
  sectionContainer: {
    marginBottom: 12,
    borderRadius: 12,
    backgroundColor: COLEURS.BACKGROUND,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    overflow: 'hidden',
  },
  sectionHeader: {
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 0,
    backgroundColor: COLEURS.BACKGROUND,
  },
  expandedHeader: {
    borderBottomWidth: 1,
    borderBottomColor: COLEURS.BORDER,
    backgroundColor: COLEURS.PRIMARY_LIGHT,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionIcon: {
    marginRight: 10,
  },
  sectionTitle: {
    color: COLEURS.TEXT,
    fontWeight: '600',
    fontSize: 15,
  },
  expandIcon: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: COLEURS.PRIMARY_LIGHT,
  },
  expandedIcon: {
    backgroundColor: COLEURS.PRIMARY_LIGHT,
  },
  detailsContainer: {
    backgroundColor: COLEURS.BACKGROUND,
    paddingHorizontal: 10,
  },
  detailItem: {
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  detailItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLEURS.BORDER,
  },
  detailText: {
    color: COLEURS.TEXT,
    fontSize: 14,
  },
  tableHeader: {
    flexDirection: 'row', 
    backgroundColor: COLEURS.PRIMARY_LIGHT, 
    padding: 10,
    borderRadius: 6,
    marginBottom: 4,
  },
  tableRow: {
    flexDirection: 'row', 
    padding: 10,
    borderBottomWidth: 1,
    borderColor: COLEURS.BORDER,
    alignItems: 'center',
  },
  editButton: {
    padding: 4, 
    backgroundColor: COLEURS.ACCENT, 
    borderRadius: 4
  },
  deleteButton: {
    padding: 4, 
    backgroundColor: COLEURS.DANGER, 
    borderRadius: 4
  },
  sectionContent: {
    padding: 16,
  },
  sectionSubtitle: {
    fontSize: 16, 
    fontWeight: '600',
    color: COLEURS.TEXT,
    marginBottom: 15,
  },
  addButton: {
    backgroundColor: COLEURS.SECONDARY,
    padding: 6,
    borderRadius: 20,
    height: 30,
    width: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  familySubsection: {
    marginBottom: 20,
  },
  subSectionTitle: {
    fontSize: 14, 
    fontWeight: '500', 
    marginBottom: 10,
    color: COLEURS.TEXT,
  },
  tableContainer: {
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLEURS.BORDER,
  },
  eventsContainer: {
    marginTop: 8,
  },
  eventItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: COLEURS.BORDER,
  },
  eventText: {
    fontSize: 14,
    color: COLEURS.TEXT,
  },
  // Styles pour les documents
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  documentItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: COLEURS.BORDER,
  },
  documentIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLEURS.PRIMARY_LIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  documentName: {
    flex: 1,
    fontSize: 14,
    color: COLEURS.TEXT,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },
  validatedStatus: {
    backgroundColor: '#E8F5E9',
  },
  pendingStatus: {
    backgroundColor: '#FFF8E1',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '500',
    color: COLEURS.TEXT,
  },
  // Nouveaux styles pour les détails
  detailGroup: {
    flexDirection: 'row',
    marginBottom: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLEURS.BORDER,
  },
  detailLabel: {
    flex: 1,
    fontSize: 14,
    color: COLEURS.TEXT,
    fontWeight: '500',
  },
  detailValue: {
    flex: 2,
    fontSize: 14,
    color: COLEURS.TEXT,
  },
  avenantContainer: {
    backgroundColor: COLEURS.PRIMARY_LIGHT,
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
  },
  avenantTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLEURS.PRIMARY,
    marginBottom: 5,
  },
  avenantDetail: {
    fontSize: 13,
    color: COLEURS.TEXT,
    marginBottom: 3,
  },
});

export default EmployeeDetails;