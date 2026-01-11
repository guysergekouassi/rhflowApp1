import React, { useState } from 'react';
import { View, Modal, Text, TouchableOpacity, StyleSheet, Pressable } from 'react-native';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';

const COLORS = {
  TURQUOISE: '#009688',
  WHITE: '#FFFFFF',
  GRAY: '#666666',
};

const DemandesButton = (props: any) => {
  const [modalVisible, setModalVisible] = useState(false);
  const colorScheme = useColorScheme();
  const tintColor = Colors[colorScheme ?? 'light'].tint;

  const handleMesDemandes = () => {
    setModalVisible(false);
    router.push('/screens/ScreensEmployee/leaveRequests');
  };

  const handleCreerDemandes = () => {
    setModalVisible(false);
    router.push('/screens/ScreensEmployee/CreatesRequests');
  };

  return (
    <TouchableOpacity {...props} onPress={() => setModalVisible(true)}>
      <View style={styles.tabButton}>
        <MaterialIcons name="description" size={28} color={props.accessibilityState?.selected ? tintColor : 'gray'}/>
      </View>
        <Text style={[styles.tabButtonText, { color: props.accessibilityState?.selected ? tintColor : 'gray',  marginTop: 0 }]}>Demandes</Text>
     

      {/* Modal avec options */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <Pressable 
            style={styles.backdrop} 
            onPress={() => setModalVisible(false)}
          />
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Type de demande</Text>
            
            <TouchableOpacity 
              style={styles.optionButton}
              onPress={handleMesDemandes}
            >
              <View style={styles.iconContainer}>
                <MaterialIcons name="list" size={24} color={COLORS.TURQUOISE} />
              </View>
              <View style={styles.textContainer}>
                <Text style={styles.optionTitle}>Mes demandes</Text>
                <Text style={styles.optionDescription}>Consulter vos demandes en cours</Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={COLORS.GRAY} />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.optionButton}
              onPress={handleCreerDemandes}
            >
              <View style={styles.iconContainer}>
                <MaterialIcons name="add-circle" size={24} color={COLORS.TURQUOISE} />
              </View>
              <View style={styles.textContainer}>
                <Text style={styles.optionTitle}>Créer une demande</Text>
                <Text style={styles.optionDescription}>Soumettre une nouvelle demande</Text>
              </View>
              <MaterialIcons name="chevron-right" size={24} color={COLORS.GRAY} />
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.cancelText}>Annuler</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  tabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    marginTop: 10,
  },
  tabButtonText: {
    fontSize: 10,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: COLORS.WHITE,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    minHeight: 300,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.WHITE,
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  textContainer: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  optionDescription: {
    fontSize: 14,
    color: COLORS.GRAY,
    marginTop: 4,
  },
  cancelButton: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    marginTop: 10,
  },
  cancelText: {
    fontSize: 16,
    color: COLORS.GRAY,
    fontWeight: '500',
  },
});

export default DemandesButton;