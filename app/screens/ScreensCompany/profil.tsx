import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../constants/colors';
import { companyApi } from '../../services/api';

const Profil = () => {
    const [loading, setLoading] = useState(true);
    const [company, setCompany] = useState(null);
    const [companyProfile, setCompanyProfile] = useState(null);
    const [dataCompany, setDataCompany] = useState(null);
    const router = useRouter();

    useEffect(() => {
        loadCompteData();
        fetchCompanyProfile();
    }, []);
    
    const loadCompteData = async () => {
        setLoading(true);
        try {
            const userResponse = await companyApi.getCompanyInfo();
            setCompany(userResponse.data);
        } catch (error) {
            console.error('Erreur lors du chargement du compte:', error);
            Alert.alert('Erreur', 'Impossible de charger vos informations');
            setLoading(false);
        }
    };
    
    const fetchCompanyProfile = async () => {
        try {
            const profileResponse = await companyApi.getByIdCompany();
            // Mettre à jour userProfile avec les données reçues
            setCompanyProfile(profileResponse.data.company);
            setDataCompany(profileResponse.data.data);
        } catch (error) {
            console.error('Erreur lors du chargement du profil:', error);
            Alert.alert('Erreur', 'Impossible de charger les information de la compagnie');
        } finally {   
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.BLEU_SOFT} />
            </View>
        );
    }

    // Fonction pour traduire le statut
    const getPacks = (plan) => {
        switch (plan) {
            case 1 : return 'Gratis';
            case 2 : return 'Basic';
            case 3 : return 'Pro';
            case 5 : return 'Basic Year';
            case 6 : return 'Pro Year';
            case 7 : return 'Pack test 2';
            case 8 : return 'Pro 80';
            case 99 : return 'Expire';
            case 100 : return 'Grant User';
            default: return plan;
        }
    };

    // Obtenez les données de la société
    const profile = companyProfile || {};    
    const nom = profile?.name || '';
    const email = profile?.email || '';
    const logoDark =  dataCompany?.logoDark || '';
    const logoLight =  dataCompany?.logoLight || '';
    const telephone = dataCompany?.telephone || '';
    const adresse = dataCompany?.adresse || '';
    const boitePostale = dataCompany?.boitePostale || '';
    const horaireMensuel = '173,33'; // Valeur par défaut si non disponible dans l'API
    const nombreDeJoursTravailles = '30'; // Valeur par défaut si non disponible dans l'API
    const grilleSalariale = dataCompany?.grilleSalariale || '';
    const tauxAccidentTravail = dataCompany?.tauxAccidentTravail || 0;
    const numeroCC = dataCompany?.numeroCC || ''; 
    const rccm = dataCompany?.rccm || '';

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.push('/(tabsCompany)/compte')}>
                    <MaterialIcons name="arrow-back" size={24} color={COLORS.WHITE} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Mon profil</Text>
                <TouchableOpacity style={styles.notificationButton} onPress={() => router.push('/screens/ScreensCompany/profile-edit')}>
                    <Ionicons name="pencil" size={24} color="#000" />
                </TouchableOpacity>
            </View>
            <ScrollView style={styles.content}>
                {companyProfile ? (
                    <View style={styles.profileContainer}>
                        {/* Section photo et nom */}
                        <View style={styles.profileHeader}>
                            <Image 
                               source={
                                logoDark
                                    ? { uri: `https://dc-knowing.com/RHFLOW/storage/uploads/logo/${logoDark}`}
                                    : { uri: `https://dc-knowing.com/RHFLOW/storage/uploads/logo/${logoLight}`}
                                }
                                defaultSource={require('../../../assets/images/avatar.png')}
                                style={styles.profileImage}
                            />
                            <Text style={styles.profileName}>{nom}</Text>
                            <View style={styles.profileBadge}>
                                <Text style={styles.profilePosition}>{email}</Text>
                            </View>
                            
                            {/* Statut et ID */}
                            <View style={styles.statusContainer}>
                                <View style={styles.statusItem}>
                                    <Text style={styles.statusLabel}>Statut:</Text>
                                    <View style={[styles.statusBadge, {backgroundColor: profile?.is_active === 1 ? '#D1FAE5' : '#FEE2E2'}]}>
                                        <Text style={[styles.statusText, {color: profile.is_active === 1 ? '#059669' : '#DC2626'}]}>{profile?.is_active === 1 ? 'Actif' : 'Inactif'}</Text>
                                    </View>
                                </View>
                                <View style={styles.statusItem}>
                                    <Text style={styles.statusLabel}>Pack</Text>
                                    <Text style={styles.statusValue}>{getPacks(profile.plan)}</Text>
                                </View>
                            </View>
                        </View>
                        
                        {/* Section détails */}
                        <View style={styles.detailsSection}>
                            <Text style={styles.sectionTitle}>DÉTAILS</Text>

                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Nom : <Text style={styles.detailValue}>{nom}</Text></Text>
                            </View>

                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Adresse : <Text style={styles.detailValue}>{adresse}</Text></Text>
                            </View>

                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Téléphone : <Text style={styles.detailValue}>{telephone}</Text></Text>
                            </View>

                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Boite postale : <Text style={styles.detailValue}>{boitePostale}</Text></Text>
                            </View>

                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Horaire mensuelle : <Text style={styles.detailValue}>{horaireMensuel}</Text></Text>
                            </View>

                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Nombre de jours travaillés : <Text style={styles.detailValue}>{nombreDeJoursTravailles}</Text></Text>
                            </View>

                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Grille salariale : <Text style={styles.detailValue}>{grilleSalariale}</Text></Text>
                            </View>

                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Taux d'accident de travail (CNPS) : <Text style={styles.detailValue}>{(parseFloat(tauxAccidentTravail.replace(',', '.')) || 0) * 100}%</Text></Text>
                            </View>

                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Numéro CC : <Text style={styles.detailValue}>{numeroCC}</Text></Text>
                            </View>

                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>RCCM : <Text style={styles.detailValue}>{rccm}</Text></Text>
                            </View>
                        </View>
                    </View>
                ) : <Text style={styles.noDataText}>Aucune donnée disponible.</Text>}
            </ScrollView>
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
    profileContainer: {
        padding: 16,
    },
    profileHeader: {
        backgroundColor: 'white',
        borderRadius: 12,
        padding: 20,
        alignItems: 'center',
        marginBottom: 16,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    profileImage: {
        width: 100,
        height: 100,
        borderRadius: 50,
        marginBottom: 12,
    },
    profileName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#374151',
        marginBottom: 8,
    },
    profileBadge: {
        backgroundColor: '#F3F4F6',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 16,
        marginBottom: 16,
    },
    profilePosition: {
        fontSize: 14,
        color: '#6B7280',
    },
    statusContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
        paddingTop: 16,
    },
    statusItem: {
        alignItems: 'flex-start',
    },
    statusLabel: {
        fontSize: 14,
        color: '#6B7280',
        marginBottom: 4,
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 16,
    },
    statusText: {
        fontSize: 14,
        fontWeight: '500',
    },
    statusValue: {
        fontSize: 14,
        color: '#374151',
        fontWeight: '500',
    },
    detailsSection: {
        backgroundColor: 'white',
        borderRadius: 12,
        padding: 20,
        marginBottom: 16,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    sectionTitle: {
        fontSize: 14,
        color: '#9CA3AF',
        marginBottom: 16,
        letterSpacing: 0.5,
    },
    detailItem: {
        marginBottom: 16,
    },
    detailLabel: {
        fontSize: 14,
        color: '#6B7280',
        marginBottom: 4,
    },
    detailValue: {
        fontSize: 15,
        color: '#374151',
    },
    tableRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 4,
    },
    tableCell: {
        flex: 1,
        paddingVertical: 8,
    },
    divider: {
        height: 1,
        backgroundColor: '#E5E7EB',
        marginVertical: 4,
    },
    actionButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    modifyButton: {
        backgroundColor: '#FCD34D',
        borderRadius: 8,
        padding: 12,
        alignItems: 'center',
        flex: 1,
        marginRight: 8,
    },
    modifyButtonText: {
        color: '#78350F',
        fontWeight: '600',
        fontSize: 16,
    },
    suspendButton: {
        backgroundColor: '#FEE2E2',
        borderRadius: 8,
        padding: 12,
        alignItems: 'center',
        flex: 1,
        marginLeft: 8,
    },
    suspendButtonText: {
        color: '#DC2626',
        fontWeight: '600',
        fontSize: 16,
    },
    noDataText: {
        textAlign: 'center',
        marginTop: 40,
        fontSize: 16,
        color: '#6B7280',
    },
});

export default Profil;