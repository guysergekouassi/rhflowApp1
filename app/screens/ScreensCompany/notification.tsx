import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS } from '../../constants/colors';
import { notificationApi } from '../../services/api';

const EmployeeNotificationScreen = () => {
  const router = useRouter();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {    
    try {
      setLoading(true);
      // Utiliser employeeId au lieu de createdBy
      const response = await notificationApi.getNotifCompany();
      setNotifications(response.data);
    } catch (error) {
      console.error('Erreur lors du chargement des notifications:', error);
      Alert.alert(
        "Erreur",
        "Impossible de charger les notifications. Veuillez réessayer."
      );
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      setUpdating(true);
      const response = await notificationApi.markAsRead(id);
      
      // Vérifier si la réponse est correcte
      if (response && response.status === 200) {
        // Mettre à jour l'état local uniquement si l'API a réussi
        setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: true } : n));
      } else {
        throw new Error('Réponse API non valide');
      }
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la notification:', error);
      Alert.alert(
        "Erreur",
        "Impossible de marquer la notification comme lue. Veuillez réessayer."
      );
    } finally {
      setUpdating(false);
    }
  };

  const markAllAsRead = async () => {
    try {
      setUpdating(true);
      // Utiliser true pour indiquer que c'est une requête d'employé
      const response = await notificationApi.markAllAsReadCom();
      
      // Vérifier si la réponse est correcte avant de mettre à jour l'état local
      if (response && response.status === 200) {
        // Mettre à jour l'état local uniquement si l'API a réussi
        setNotifications(notifications.map(n => ({ ...n, is_read: true })));
      } else {
        throw new Error('Réponse API non valide');
      }
    } catch (error) {
      console.error('Erreur lors de la mise à jour de toutes les notifications:', error);
      Alert.alert(
        "Erreur",
        "Impossible de marquer toutes les notifications comme lues. Veuillez réessayer."
      );
      // Rafraîchir les données pour s'assurer que l'état local correspond à l'état dans la base de données
      fetchNotifications();
    } finally {
      setUpdating(false);
    }
  };

  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <MaterialIcons name="notifications-off" size={50} color="#aaa" />
      <Text style={styles.emptyText}>Aucune notification pour le moment</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.TURQUOISE} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <MaterialIcons name="arrow-back" size={24} color={COLORS.WHITE} />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>Mes Notifications</Text>
        
        {notifications.length > 0 ? (
          <TouchableOpacity 
            onPress={markAllAsRead} 
            style={styles.markAllButton}
            disabled={updating}
          >
            {updating ? (
              <ActivityIndicator size="small" color={COLORS.WHITE} />
            ) : (
              <MaterialIcons name="done-all" size={22} color={COLORS.WHITE} />
            )}
          </TouchableOpacity>
        ) : (
          <View style={{ width: 24 }} />
        )}
      </View>

      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator size="large" color={COLORS.TURQUOISE} style={styles.loader} />
        ) : (
          <FlatList
            data={notifications}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity 
                onPress={() => !item.is_read && markAsRead(item.id)} 
                style={[
                  styles.notificationItem,
                  { backgroundColor: item.is_read ? '#F5F5F5' : '#fff' }
                ]}
                disabled={updating}
              >
                <View style={styles.notificationContent}>
                  <Text style={styles.notificationTitle}>{item.title}</Text>
                  <Text style={styles.notificationMessage}>{item.message}</Text>
                  {item.created_at && (
                    <Text style={styles.notificationDate}>
                      {new Date(item.created_at).toLocaleDateString('fr-FR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </Text>
                  )}
                  {item.employee_id && (
                    <Text style={styles.notificationSender}>
                      De: {item.name_emp  || `Utilisateur #${item.name_emp}`}
                    </Text>
                  )}
                </View>
                <View style={styles.statusContainer}>
                  {updating && item.id === notifications.find(n => !n.is_read)?.id ? (
                    <ActivityIndicator size="small" color={COLORS.TURQUOISE} />
                  ) : (
                    <Text style={[
                      styles.statusText, 
                      { color: item.is_read ? '#999' : COLORS.TURQUOISE }
                    ]}>
                      {item.is_read ? "Lu" : "Non lu"}
                    </Text>
                  )}
                </View>
              </TouchableOpacity>
            )}
            ListEmptyComponent={renderEmptyList}
            onRefresh={fetchNotifications}
            refreshing={loading}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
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
  backButton: {
    padding: 4,
  },
  markAllButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    width: 38,
    height: 38,
  },
  content: {
    flex: 1,
    backgroundColor: COLORS.WHITE,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 20,
  },
  loader: {
    marginTop: 50,
  },
  notificationItem: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#eee',
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 6,
    color: COLORS.DARK_GRAY,
  },
  notificationMessage: {
    color: '#666',
    fontSize: 14,
    marginBottom: 8,
  },
  notificationDate: {
    color: '#999',
    fontSize: 12,
    marginTop: 4,
  },
  notificationSender: {
    color: '#777',
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: 2,
  },
  statusContainer: {
    marginLeft: 12,
    borderRadius: 4,
    overflow: 'hidden',
    minWidth: 50,
    alignItems: 'center',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    marginTop: 16,
    color: '#999',
    fontSize: 16,
  }
});

export default EmployeeNotificationScreen;