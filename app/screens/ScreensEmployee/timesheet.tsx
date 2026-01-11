import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../constants/colors';
import { timesheetApi } from '../../services/api';

interface Pointage {
  heure: string;
  type: 'entree' | 'sortie';
}

interface Jour {
  date: string;
  jour_semaine: string;
  pointages: Pointage[];
}

interface Semaine {
  numero_semaine: string;
  jours: Jour[];
}

interface Mois {
  mois: string;
  semaines: Semaine[];
}

const Timesheet = () => {
  const [pointages, setPointages] = useState<Mois[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetchPointages();
  }, []);

  const fetchPointages = async () => {
    setLoading(true);
    try {
      const response = await timesheetApi.getShowPointage();
      //console.log('Données reçues:', response.data);
      setPointages(response.data.pointages);
    } catch (error) {
      console.error('Erreur lors de la récupération des pointages:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fonction helper pour formater l'heure si nécessaire
  const formatHeure = (heure: string) => {
    return heure.substring(0, 5); // Retourne uniquement HH:mm
  };

  // Pour les tris si nécessaire
  const trierJours = (jours: Jour[]) => {
    const joursDeLaSemaine = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
    return jours.sort((a, b) => {
      return joursDeLaSemaine.indexOf(a.jour_semaine) - joursDeLaSemaine.indexOf(b.jour_semaine);
    });
  };

  const renderJour = (jour: Jour) => (
    <View key={jour.date} style={styles.jourContainer}>
      <View style={styles.jourHeader}>
        <Text style={styles.jourSemaine}>{jour.jour_semaine}</Text>
        <Text style={styles.jourDate}>{jour.date}</Text>
      </View>
      <View style={styles.pointagesContainer}>
        {jour.pointages.map((pointage, index) => (
          <View key={index} style={styles.pointageItem}>
            <MaterialIcons 
              name={pointage.type === 'entree' ? 'login' : 'logout'} 
              size={20} 
              color={pointage.type === 'entree' ? COLORS.WHITE : COLORS.DANGER} 
            />
            <Text style={[
              styles.pointageHeure,
              { color: pointage.type === 'entree' ? COLORS.WHITE : COLORS.DANGER }
            ]}>
              {formatHeure(pointage.heure)}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
  
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.TURQUOISE} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color={COLORS.WHITE} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pointages</Text>
        <View style={{ width: 24 }} />
      </View>
      
      <ScrollView style={styles.content}>
      {pointages.map((mois) => (
          <View key={mois.mois} style={styles.moisContainer}>
            <Text style={styles.moisTitle}>{mois.mois}</Text>
            
            {mois.semaines.map((semaine) => (
              <View key={semaine.numero_semaine} style={styles.semaineContainer}>
                <Text style={styles.semaineTitle}>Semaine {semaine.numero_semaine}</Text>
                {trierJours(semaine.jours).map(renderJour)}
              </View>
            ))}
          </View>
        ))}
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
    backgroundColor: COLORS.WHITE,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  moisContainer: {
    padding: 16,
    marginBottom: 16,
  },
  moisTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.DARK_GRAY,
    marginBottom: 16,
  },
  semaineContainer: {
    marginBottom: 16,
    backgroundColor: COLORS.BORDER,
    borderRadius: 12,
    padding: 12,
  },
  semaineTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.ORANGE,
    marginBottom: 12,
  },
  jourContainer: {
    marginBottom: 12,
    backgroundColor: COLORS.WHITE,
    borderRadius: 8,
    padding: 12,
  },
  jourHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  jourSemaine: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.TURQUOISE,
  },
  jourDate: {
    fontSize: 16,
    color: COLORS.TURQUOISE,
  },
  pointagesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pointageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.SUCCESS,
    padding: 8,
    borderRadius: 6,
    gap: 4,
  },
  pointageHeure: {
    fontSize: 14,
    fontWeight: '500',
  },
});

export default Timesheet;