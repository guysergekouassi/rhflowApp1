import { useRouter } from 'expo-router';
import { Button, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../../constants/colors';

export default function Test2() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Page de Test 2</Text>
      <Button title="Retour" onPress={() => router.back()} />
    </View>
  );
}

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
});
