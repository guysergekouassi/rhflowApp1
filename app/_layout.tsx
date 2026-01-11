// _layout.tsx
import { Slot } from 'expo-router';
import { TouchableWithoutFeedback, View } from 'react-native';
import { useInactivityTimer } from '../hooks/useInactivityTimer';

export default function RootLayout() {
  const { onUserInteraction } = useInactivityTimer();

  // Gestion des événements tactiles pour réinitialiser le timer d'inactivité
  const handleInteraction = () => {
    onUserInteraction();
  };

  return (
    <TouchableWithoutFeedback onPress={handleInteraction}>
      <View style={{ flex: 1 }} onStartShouldSetResponder={() => true}>
        <Slot />
      </View>
    </TouchableWithoutFeedback>
  );
}
