import { useRouter } from 'expo-router';
import { Button, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../../constants/colors';

export default function Rewards() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Récompenses</Text>
      <Text style={styles.text}>Affichage des récompenses et distinctions ici...</Text>
      <Button title="Retour" onPress={() => router.back()} />
    </View>
  );
}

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
  text: {
    fontSize: 16,
    color: '#333',
    marginBottom: 20,
  },
});
