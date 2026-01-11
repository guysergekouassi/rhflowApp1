import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../constants/colors';

const HolidaysScreen = () => {
  const router = useRouter();
  const [holidays, setHolidays] = useState<{ mois: string; indiceMois: number; joursFeries: { id: string; nom: string; date: string; estJourTravaille: boolean; }[]; }[]>([]);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [isLoading, setIsLoading] = useState(true);

  const years = [selectedYear - 1, selectedYear, selectedYear + 1];

  useEffect(() => {
    fetchHolidays(selectedYear);
  }, [selectedYear]);

  const fetchHolidays = async (annee: number) => {
    setIsLoading(true);
    try {
      const response = await axios.get(`https://date.nager.at/api/v3/publicholidays/${annee}/BJ`);
      
      // Dictionnaire de traduction des jours fériés
      const traductions = {
        // Jours fériés fixes
        "New Year's Day": "Jour de l'An",
        "Traditional Day": "Fête traditionnelle",
        "Labour Day": "Fête du Travail",
        "Independence Day": "Fête de l'Indépendance",
        "Assumption Day": "Assomption",
        "All Saints' Day": "Toussaint",  // Correction de l'apostrophe
        "All Saints Day": "Toussaint",   // Garder les deux versions pour plus de sûreté
        "National Day": "Fête Nationale",
        "Christmas Day": "Noël",
        
        // Jours fériés mobiles
        "Easter Sunday": "Dimanche de Pâques",
        "Easter Monday": "Lundi de Pâques",
        "Good Friday": "Vendredi Saint",
        "Ascension Day": "Ascension",
        "Whit Monday": "Lundi de Pentecôte",
        "Ramadan End": "Aïd el-Fitr",
        "Tabaski": "Aïd el-Kébir",
        "Islamic New Year": "Nouvel An Musulman",
        "Mawlid": "Mawlid",
        
        // Autres jours possibles
        "Boxing Day": "Lendemain de Noël",
        "Africa Day": "Journée de l'Afrique",
        "Armed Forces Day": "Journée des Forces Armées",
        "Democracy Day": "Journée de la Démocratie",
        "Martyrs Day": "Journée des Martyrs",
        "Revolution Day": "Journée de la Révolution",
        "Youth Day": "Journée de la Jeunesse",
        "Women's Day": "Journée de la Femme"
      };

      const joursFormates = response.data.map((jourFerie: { localName: string; name: string; date: string; }, index: number) => ({
        id: index.toString(),
        nom: traductions[jourFerie.name as keyof typeof traductions] || traductions[jourFerie.localName as keyof typeof traductions] || jourFerie.localName || jourFerie.name,
        date: jourFerie.date,
        estJourTravaille: false,
      }));
      
      const joursGroupes = grouperParMois(joursFormates);
      setHolidays(joursGroupes);
    } catch (erreur) {
      console.error('Erreur lors de la récupération des jours fériés:', erreur);
    } finally {
      setIsLoading(false);
    }
  };

  const grouperParMois = (listeJoursFeries: any[]) => {
    // Initialiser un tableau avec 12 mois
    const mois = [
      'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
      'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
    ];
    
    // Créer un tableau de groupes avec uniquement les mois qui contiennent des jours fériés
    const groupes = listeJoursFeries.reduce((acc: any[], jourFerie) => {
      const moisIndex = new Date(jourFerie.date).getMonth();
      
      // Chercher si le groupe existe déjà
      let groupe = acc.find(g => g.indiceMois === moisIndex);
      
      if (!groupe) {
        // Créer un nouveau groupe si il n'existe pas
        groupe = {
          mois: mois[moisIndex],
          indiceMois: moisIndex,
          joursFeries: []
        };
        acc.push(groupe);
      }
      
      // Ajouter le jour férié au groupe
      groupe.joursFeries.push(jourFerie);
      
      return acc;
    }, []);
    
    // Trier les groupes par mois
    return groupes.sort((a, b) => a.indiceMois - b.indiceMois);
  };

  const afficherJourFerie = ({ item }: { item: { id: string; nom: string; date: string; estJourTravaille: boolean; } }) => (
    <View style={styles.holidayItem}>
      <View style={[
        styles.dateCircle,
        item.estJourTravaille && styles.workingDateCircle
      ]}>
        <Text style={styles.dateDay}>{new Date(item.date).getDate()}</Text>
      </View>
      <View style={styles.holidayInfo}>
        <Text style={styles.holidayName}>{item.nom}</Text>
        <Text style={styles.holidayDate}>
          {new Date(item.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
        </Text>
      </View>
      {item.estJourTravaille && (
        <View style={styles.workingDayBadge}>
          <Text style={styles.workingDayText}>Travaillé</Text>
        </View>
      )}
    </View>
  );

  const afficherSectionMois = ({ item }) => (
    <View style={styles.monthSection}>
      <View style={styles.monthHeader}>
        <Text style={styles.monthTitle}>{item.mois}</Text>
        <View style={styles.monthLine} />
      </View>
      
      <FlatList
        data={item.joursFeries}
        renderItem={afficherJourFerie}
        keyExtractor={(jourFerie) => jourFerie.id.toString()}
        scrollEnabled={false}
      />
    </View>
  );

  const switchYear = (year: React.SetStateAction<number>) => {
    setSelectedYear(year);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.WHITE} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Jours fériés</Text>
        <View style={{width: 24}} />
      </View>
      
      <View style={styles.content}>
        <View style={styles.yearSelector}>
          {years.map(year => (
            <TouchableOpacity
              key={year}
              style={[
                styles.yearButton,
                selectedYear === year && styles.selectedYearButton
              ]}
              onPress={() => switchYear(year)}
            >
              <Text
                style={[
                  styles.yearText,
                  selectedYear === year && styles.selectedYearText
                ]}
              >
                {year}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        
        <View style={styles.legendContainer}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, {backgroundColor: '#9C27B0'}]} />
            <Text style={styles.legendText}>Férié non travaillé</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, {backgroundColor: '#E1BEE7'}]} />
            <Text style={styles.legendText}>Férié travaillé</Text>
          </View>
        </View>
        
        <FlatList
          data={holidays}
          renderItem={afficherSectionMois}
          keyExtractor={(item) => `mois-${item.indiceMois}`}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="calendar-outline" size={50} color={COLORS.GRAY} />
              <Text style={styles.emptyText}>Aucun jour férié disponible pour {selectedYear}</Text>
            </View>
          }
          refreshing={isLoading}
          onRefresh={() => fetchHolidays(selectedYear)}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#9C27B0',
    paddingTop: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 0, // On retire le padding top ici pour éviter un double espace
    backgroundColor: '#9C27B0',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.WHITE,
  },
  titleContainer: {
    flex: 1,
  },
  content: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  yearSelector: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
    marginBottom: 15,
  },
  yearButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginHorizontal: 8,
    borderRadius: 20,
    backgroundColor: '#EEEEEE',
  },
  selectedYearButton: {
    backgroundColor: '#9C27B0',
  },
  yearText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666',
  },
  selectedYearText: {
    color: COLORS.WHITE,
    fontWeight: 'bold',
  },
  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 15,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 10,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 5,
  },
  legendText: {
    fontSize: 12,
    color: '#666',
  },
  listContainer: {
    padding: 15,
    paddingBottom: 30,
  },
  monthSection: {
    marginBottom: 25,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#555',
    marginRight: 15,
  },
  monthLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E0E0E0',
  },
  holidayItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.WHITE,
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  dateCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#9C27B0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  workingDateCircle: {
    backgroundColor: '#E1BEE7',
  },
  dateDay: {
    color: COLORS.WHITE,
    fontSize: 18,
    fontWeight: 'bold',
  },
  holidayInfo: {
    flex: 1,
  },
  holidayName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 3,
  },
  holidayDate: {
    fontSize: 14,
    color: '#777',
  },
  workingDayBadge: {
    backgroundColor: '#E1BEE7',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 5,
  },
  workingDayText: {
    color: '#4A148C',
    fontSize: 12,
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 50,
    marginTop: 30,
  },
  emptyText: {
    marginTop: 10,
    color: COLORS.GRAY,
    fontSize: 16,
    textAlign: 'center',
  },
});

export default HolidaysScreen;