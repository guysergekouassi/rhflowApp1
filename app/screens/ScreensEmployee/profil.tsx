import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../constants/colors';
import { userDataApi } from '../../services/api';

const Profil = () => {
    const [userProfile, setUserProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [emp, setEmployee] = useState(null);
    const router = useRouter();

    useEffect(() => {
        loadCompteData();
    }, []);
    
    const loadCompteData = async () => {
        setLoading(true);
        try {
            const userResponse = await userDataApi.getEmpInfo();
            setEmployee(userResponse.data);
            // Après avoir obtenu emp, chargez le profil
            fetchUserProfile();
        } catch (error) {
            console.error('Erreur lors du chargement du compte:', error);
            Alert.alert('Erreur', 'Impossible de charger vos informations');
            setLoading(false);
        }
    };
    
    const fetchUserProfile = async () => {
        try {
            const profileResponse = await userDataApi.getByIdEmployee();
            //console.log('Données du profil:', profileResponse.data);
            // Mettre à jour userProfile avec les données reçues
            setUserProfile(profileResponse.data);
        } catch (error) {
            console.error('Erreur lors du chargement du profil:', error);
            Alert.alert('Erreur', 'Impossible de charger vos informations');
        } finally {   
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.TURQUOISE} />
            </View>
        );
    }

    // Obtenez les données de l'employé
    const userInfo = userProfile?.userInfo?.avatar;
    const employee = userProfile?.employee || {};
    const nom = employee?.name;
    const poste = userProfile?.designations?.name ;
    const email = employee?.email || '';
    const telephone = employee?.phone || '';
    const anniversaire = employee?.dob ? new Date(employee.dob) : null;
    const formattedDate = anniversaire
        ? anniversaire.toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
        })
        : '';
    const empID = userProfile?.employeesId || `#EMP${String(employee?.id || '00001').padStart(6, '0')}`;
    const statut = employee?.is_active ? 'Actif' : 'Inactif';

    // Données supplémentaires
    const informationsPersonnelles = {
        sexe: employee?.gender || 'Homme',
        situationMatrimoniale: userProfile?.maritalStatus.name || '',
        enfantsCharge: employee?.enfant || 0,
        beneficiairesCMU: employee?.cmu || 0,
        personnesInfirmes: employee?.personneinf || 0,
        nombrePart: employee?.parts || 0
    };

    const informationsProfessionnelles = {
        typeEmploye: employee?.charge_expat || 'Local',
        lieuResidence: employee?.address || '',
        categorieEmploye: employee?.sous_categorie || '',
        sousCategorie: userProfile?.categories.title || '',
        salaireCategorie: employee?.salary || '',
        typeTraitement: employee?.salary_type === 1 ? 'Mensuel' : employee?.salary_type === 2 ? 'Journalier' : 'Mensuel',
        numeroCNPS: employee?.num_cnps || '',
        numeroCMU:  employee?.num_secu_soc || '',
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <MaterialIcons name="arrow-back" size={24} color={COLORS.WHITE} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Mon profil</Text>
                <View style={{ width: 24 }} />
            </View>
            <ScrollView style={styles.content}>
                {userProfile ? (
                    <View style={styles.profileContainer}>
                        {/* Section photo et nom */}
                        <View style={styles.profileHeader}>
                            <Image 
                                source={
                                    userInfo
                                    ? { uri: `https://dc-knowing.com/GRH_TEST/storage/uploads/avatar/${userInfo}` }
                                    : { uri: 'https://dc-knowing.com/GRH_TEST/storage/uploads/avatar/avatar.png' }
                                    }
                                defaultSource={require('../../../assets/images/avatar.png')} // Assurez-vous d'avoir cette image
                                style={styles.profileImage}
                            />
                            <Text style={styles.profileName}>{nom}</Text>
                            <View style={styles.profileBadge}>
                                <Text style={styles.profilePosition}>{poste}</Text>
                            </View>
                            
                            {/* Statut et ID */}
                            <View style={styles.statusContainer}>
                                <View style={styles.statusItem}>
                                    <Text style={styles.statusLabel}>Statut:</Text>
                                    <View style={[styles.statusBadge, {backgroundColor: statut === 'Actif' ? '#D1FAE5' : '#FEE2E2'}]}>
                                        <Text style={[styles.statusText, {color: statut === 'Actif' ? '#059669' : '#DC2626'}]}>{statut}</Text>
                                    </View>
                                </View>
                                <View style={styles.statusItem}>
                                    <Text style={styles.statusLabel}>Employee ID</Text>
                                    <Text style={styles.statusValue}>{empID}</Text>
                                </View>
                            </View>
                        </View>
                        
                        {/* Section détails */}
                        <View style={styles.detailsSection}>
                            <Text style={styles.sectionTitle}>DÉTAILS</Text>
                            
                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Email: <Text style={styles.detailValue}>{email}</Text></Text>
                            </View>
                            
                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Anniversaire: <Text style={styles.detailValue}>{formattedDate}</Text></Text>
                            </View>
                            
                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Téléphone(s): <Text style={styles.detailValue}>{telephone}</Text></Text>
                            </View>
                        </View>

                        {/* Section informations personnelles */}
                        <View style={styles.detailsSection}>
                            <Text style={styles.sectionTitle}>INFORMATIONS PERSONNELLES</Text>
                            
                            <View style={styles.tableRow}>
                                <View style={styles.tableCell}>
                                    <Text style={styles.detailLabel}>Sexe : <Text style={styles.detailValue}>{informationsPersonnelles.sexe}</Text></Text>
                                    <Text style={styles.detailLabel}>Situation matrimoniale : <Text style={styles.detailValue}>{informationsPersonnelles.situationMatrimoniale}</Text></Text>
                                </View>
                            </View>

                            <View style={styles.divider} />
                            
                            <View style={styles.tableRow}>
                                <View style={styles.tableCell}>
                                    <Text style={styles.detailLabel}>Enfants à charge : <Text style={styles.detailValue}>{informationsPersonnelles.enfantsCharge}</Text></Text>
                                    <Text style={styles.detailLabel}>Nombre de bénéficiaires CMU : <Text style={styles.detailValue}>{informationsPersonnelles.beneficiairesCMU}</Text></Text>
                                </View>
                            </View>

                            <View style={styles.divider} />
                            
                            <View style={styles.tableRow}>
                                <View style={styles.tableCell}>
                                    <Text style={styles.detailLabel}>Personnes infirmes à charge : <Text style={styles.detailValue}>{informationsPersonnelles.personnesInfirmes}</Text></Text>
                                    <Text style={styles.detailLabel}>Nombre de part : <Text style={styles.detailValue}>{informationsPersonnelles.nombrePart}</Text></Text>
                                </View>
                            </View>
                        </View>

                        {/* Section informations professionnelles */}
                        <View style={styles.detailsSection}>
                            <Text style={styles.sectionTitle}>INFORMATIONS PROFESSIONNELLES</Text>
                            
                            <View style={styles.tableRow}>
                                <View style={styles.tableCell}>
                                    <Text style={styles.detailLabel}>Type employé : <Text style={styles.detailValue}>{informationsProfessionnelles.typeEmploye}</Text></Text>
                                    <Text style={styles.detailLabel}>Lieu de résidence : <Text style={styles.detailValue}>{informationsProfessionnelles.lieuResidence}</Text></Text>
                                </View>
                            </View>

                            <View style={styles.divider} />
                            
                            <View style={styles.tableRow}>
                                <View style={styles.tableCell}>
                                    <Text style={styles.detailLabel}>Categorie Employé : <Text style={styles.detailValue}>{informationsProfessionnelles.categorieEmploye} / {informationsProfessionnelles.sousCategorie}</Text></Text>
                                    <Text style={styles.detailLabel}>Salaire catégoriel : <Text style={styles.detailValue}>{informationsProfessionnelles.salaireCategorie}</Text></Text>                                   
                                </View>
                            </View>

                            <View style={styles.divider} />
                            
                            <View style={styles.tableRow}>
                                <View style={styles.tableCell}>
                                    <Text style={styles.detailLabel}>Type de traitement : <Text style={styles.detailValue}>{informationsProfessionnelles.typeTraitement}</Text></Text>
                                    <Text style={styles.detailLabel}>Numéro CNPS : <Text style={styles.detailValue}>{informationsProfessionnelles.numeroCNPS}</Text></Text>                                    
                                </View>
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
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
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