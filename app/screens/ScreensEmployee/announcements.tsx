import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { FlatList, Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../constants/colors';
import { annoncesApi } from '../../services/api';

const AnnouncementsScreen = () => {
  const router = useRouter();
  const [data, setData] = useState({
    announcements: [],
    events: [],
    meetings: []
  });
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'announcements', 'events', 'meetings'
  const [isLoading, setIsLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  interface AnnouncementItem {
    id: string;
    type: string;
    title?: string;
    subject?: string;
    description?: string;
    content?: string;
    image_url?: string;
    date?: string;
    time?: string;
    location?: string;
    created_at?: string;
    attachments?: { name: string }[];
  }
  
  const [selectedItem, setSelectedItem] = useState<AnnouncementItem | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const response = await annoncesApi.getAnnonce();
      setData({
        announcements: response.data.announcements || [],
        events: response.data.events || [],
        meetings: response.data.meetings || []
      });
    } catch (error) {
      console.error('Erreur lors de la récupération des données:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredData = () => {
    switch (activeTab) {
      case 'announcements':
        return (data.announcements || []).map((item, index) => ({
          ...item,
          id: item.id || `announcement-${index}`,
          type: 'ANNOUNCEMENT'
        }));
      case 'events':
        return (data.events || []).map((item, index) => ({
          ...item,
          id: item.id || `event-${index}`,
          type: 'EVENT'
        }));
      case 'meetings':
        return (data.meetings || []).map((item, index) => ({
          ...item,
          id: item.id || `meeting-${index}`,
          type: 'MEETING'
        }));
      case 'all':
      default:
        return [
          ...(data.announcements || []).map((item, index) => ({ 
            ...item, 
            id: item.id || `announcement-${index}`,
            type: 'ANNOUNCEMENT' 
          })),
          ...(data.events || []).map((item, index) => ({ 
            ...item, 
            id: item.id || `event-${index}`,
            type: 'EVENT' 
          })),
          ...(data.meetings || []).map((item, index) => ({ 
            ...item, 
            id: item.id || `meeting-${index}`,
            type: 'MEETING' 
          }))
        ].sort((a, b) => new Date(b.created_at || '1970-01-01').getTime() - new Date(a.created_at || '1970-01-01').getTime());
    }
  };

  const getBadgeColor = (type) => {
    switch (type) {
      case 'EVENT':
        return '#FF9800';
      case 'MEETING':
        return '#4CAF50';
      default:
        return '#3F51B5';
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case 'EVENT':
        return 'Événement';
      case 'MEETING':
        return 'Réunion';
      default:
        return 'Annonce';
    }
  };

  const formatDate = (dateString: string | number | Date) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long'
    });
  };

  const renderItem = ({ item }) => (

    <TouchableOpacity 
      style={styles.card}
      onPress={() => {
        setSelectedItem(item);
        setModalVisible(true);
      }}
    >
      {item.image_url && (
        <Image 
          source={{ uri: item.image_url }} 
          style={styles.cardImage}
          resizeMode="cover"
        />
      )}
      
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{item.title || item.subject}</Text>
          <View style={[styles.badge, { backgroundColor: getBadgeColor(item.type) }]}>
            <Text style={styles.badgeText}>{getTypeLabel(item.type)}</Text>
          </View>
        </View>
        
        <Text style={styles.cardDescription} numberOfLines={2}>
          {item.description || item.content}
        </Text>
        
        <View style={styles.cardFooter}>
          <View style={styles.dateContainer}>
            <Ionicons 
              name={item.type === 'EVENT' ? "calendar-outline" : "time-outline"} 
              size={16} 
              color={COLORS.GRAY}
            />
            <Text style={styles.dateText}>
              {item.type === 'EVENT' || item.type === 'MEETING'
                ? `${formatDate(item.start_date)}, ${item.time || 'Toute la journée'}`
                : `Publié le ${formatDate(item.created_at)}`
              }
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.GRAY} />
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderDetailModal = () => {
    if (!selectedItem) return null;
    
    const isEvent = selectedItem.type === 'EVENT';
    const isMeeting = selectedItem.type === 'MEETING';
    
    return (
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {isEvent ? 'Détails de l\'événement' : 
                 isMeeting ? 'Détails de la réunion' : 
                 'Détails de l\'annonce'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalBody}>
              {selectedItem.image_url && (
                <Image 
                  source={{ uri: selectedItem.image_url }} 
                  style={styles.modalImage}
                  resizeMode="cover"
                />
              )}
              
              <Text style={styles.modalItemTitle}>
                {selectedItem.title || selectedItem.subject}
              </Text>
              
              <View style={[
                styles.modalBadge, 
                { backgroundColor: getBadgeColor(selectedItem.type) }
              ]}>
                <Text style={styles.modalBadgeText}>
                  {getTypeLabel(selectedItem.type)}
                </Text>
              </View>
              
              {(isEvent || isMeeting) && (
                <View style={styles.eventDetails}>
                  <View style={styles.detailRow}>
                    <Ionicons name="calendar-outline" size={20} color={getBadgeColor(selectedItem.type)} />
                    <Text style={styles.detailText}>
                      {formatDate(selectedItem.end_date)}
                    </Text>
                  </View>
                  
                  {selectedItem.time && (
                    <View style={styles.detailRow}>
                      <Ionicons name="time-outline" size={20} color={getBadgeColor(selectedItem.type)} />
                      <Text style={styles.detailText}>
                        {selectedItem.time || 'Toute la journée'}
                      </Text>
                    </View>
                  )}
                  
                  {selectedItem.location && (
                    <View style={styles.detailRow}>
                      <Ionicons name="location-outline" size={20} color={getBadgeColor(selectedItem.type)} />
                      <Text style={styles.detailText}>{selectedItem.location}</Text>
                    </View>
                  )}
                </View>
              )}
              
              {!isEvent && !isMeeting && selectedItem.created_at && (
                <View style={styles.detailRow}>
                  <Ionicons name="time-outline" size={20} color={getBadgeColor(selectedItem.type)} />
                  <Text style={styles.detailText}>
                    Publié le {formatDate(selectedItem.created_at)}
                  </Text>
                </View>
              )}
              
              <View style={styles.descriptionContainer}>
                <Text style={styles.descriptionLabel}>Description</Text>
                <Text style={styles.descriptionText}>
                  {selectedItem.description || selectedItem.content}
                </Text>
              </View>
              
              {selectedItem.attachments && selectedItem.attachments.length > 0 && (
                <View style={styles.attachmentsContainer}>
                  <Text style={styles.attachmentsLabel}>Pièces jointes</Text>
                  {selectedItem.attachments.map((attachment, index) => (
                    <TouchableOpacity key={index} style={styles.attachmentItem}>
                      <Ionicons name="document-outline" size={20} color="#666" />
                      <Text style={styles.attachmentName}>{attachment.name}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </ScrollView>
            
            <View style={styles.modalFooter}>            
              <TouchableOpacity 
                style={[
                  styles.modalButton, 
                  {
                    backgroundColor: getBadgeColor(selectedItem.type),
                    marginTop: (isEvent || isMeeting) ? 10 : 0
                  }
                ]} 
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalButtonText}>Fermer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.WHITE} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Annonces et Événements</Text>
        <View style={{width: 24}} />
      </View>
      
      <View style={styles.content}>
        <View style={styles.tabsContainer}>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'all' && styles.activeTab]} 
            onPress={() => setActiveTab('all')}
          >
            <Text style={[styles.tabText, activeTab === 'all' && styles.activeTabText]}>Tous</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'announcements' && styles.activeTab]} 
            onPress={() => setActiveTab('announcements')}
          >
            <Text style={[styles.tabText, activeTab === 'announcements' && styles.activeTabText]}>
              Annonces
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'events' && styles.activeTab]} 
            onPress={() => setActiveTab('events')}
          >
            <Text style={[styles.tabText, activeTab === 'events' && styles.activeTabText]}>
              Événements
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'meetings' && styles.activeTab]} 
            onPress={() => setActiveTab('meetings')}
          >
            <Text style={[styles.tabText, activeTab === 'meetings' && styles.activeTabText]}>
              Réunions
            </Text>
          </TouchableOpacity>
        </View>
        
        <FlatList
          data={filteredData()}
          renderItem={renderItem}
          keyExtractor={(item, index) => item.id ? item.id.toString() : `item-${index}`}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="notifications-outline" size={50} color={COLORS.GRAY} />
              <Text style={styles.emptyText}>
                {activeTab === 'all' ? 'Aucun contenu disponible' : 
                 activeTab === 'announcements' ? 'Aucune annonce disponible' : 
                 activeTab === 'events' ? 'Aucun événement disponible' :
                 'Aucune réunion disponible'}
              </Text>
            </View>
          }
          refreshing={isLoading}
          onRefresh={fetchData}
        />
      </View>
      
      {renderDetailModal()}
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
  content: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.WHITE,
    marginHorizontal: 15,
    marginTop: 20,
    borderRadius: 10,
    padding: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: '#FFF3E0',
  },
  tabText: {
    color: '#888',
    fontWeight: '500',
    fontSize: 12, // Réduit pour accommoder 4 tabs
  },
  activeTabText: {
    color: '#FF9800',
    fontWeight: 'bold',
  },
  listContainer: {
    padding: 15,
    paddingBottom: 30,
  },
  card: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    marginBottom: 15,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardImage: {
    width: '100%',
    height: 150,
  },
  cardContent: {
    padding: 15,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 5,
    marginLeft: 8,
  },
  badgeText: {
    color: COLORS.WHITE,
    fontSize: 12,
    fontWeight: '500',
  },
  cardDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 12,
    color: COLORS.GRAY,
    marginLeft: 4,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  emptyText: {
    color: COLORS.GRAY,
    marginTop: 10,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 15,
    width: '100%',
    maxHeight: '80%',
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalBody: {
    padding: 15,
    maxHeight: '70%',
  },
  modalImage: {
    width: '100%',
    height: 180,
    borderRadius: 8,
    marginBottom: 15,
  },
  modalItemTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  modalBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
    marginBottom: 15,
  },
  modalBadgeText: {
    color: COLORS.WHITE,
    fontSize: 14,
    fontWeight: '500',
  },
  eventDetails: {
    marginBottom: 20,
    backgroundColor: '#FFF3E0',
    padding: 15,
    borderRadius: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    marginLeft: 8,
    fontSize: 15,
    color: '#333',
  },
  descriptionContainer: {
    marginTop: 15,
    marginBottom: 20,
  },
  descriptionLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  descriptionText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#444',
  },
  attachmentsContainer: {
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
    paddingTop: 15,
  },
  attachmentsLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  attachmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    padding: 10,
    borderRadius: 8,
    marginBottom: 8,
  },
  attachmentName: {
    marginLeft: 8,
    fontSize: 14,
    color: '#444',
  },
  modalFooter: {
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
  },
  modalButton: {
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  modalButtonText: {
    color: COLORS.WHITE,
    fontSize: 16,
    fontWeight: '500',
  },
});

export default AnnouncementsScreen;
