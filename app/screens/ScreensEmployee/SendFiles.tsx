import { MaterialIcons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from 'react-native';
import { COLORS } from '../../constants/colors';
import { documentsApi } from '../../services/api';

const DOCUMENT_TYPES = [
    { id: 1, name: 'CNI' },
    { id: 2, name: 'Extrait de naissance' },
    { id: 3, name: "Photo d'identité" },
    { id: 4, name: 'Casier judiciaire' },
    { id: 5, name: 'Contrat de travail (signé)' },
    { id: 6, name: 'Attestation de travail' },
    { id: 7, name: 'Certificat de travail' },
];

const SendDocumentForm = () => {
    const [documentType, setDocumentType] = useState(DOCUMENT_TYPES[0].id);
    const [selectedFile, setSelectedFile] = useState(null);
    const [loading, setLoading] = useState(false);

    const fileToBase64 = async (fileUri) => {
        try {
            const base64 = await FileSystem.readAsStringAsync(fileUri, {
                encoding: FileSystem.EncodingType.Base64,
            });
            return base64;
        } catch (error) {
            throw error;
        }
    };

    const pickDocument = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'],
                copyToCacheDirectory: true,
            });
            if (result.canceled === false && result.assets.length > 0) {
                setSelectedFile(result.assets[0]);
            }
        } catch {
            Alert.alert('Erreur', 'Impossible de sélectionner le fichier');
        }
    };

    const handleSubmit = async () => {
        if (!selectedFile) {
            Alert.alert('Erreur', 'Veuillez joindre un document');
            return;
        }
        setLoading(true);
        try {
            const fileExtension = selectedFile.name?.split('.').pop() ||
                (selectedFile.mimeType ? selectedFile.mimeType.split('/')[1] : 'jpg');
            const mimeType = selectedFile.mimeType ||
                `${fileExtension === 'pdf' ? 'application/pdf' : `image/${fileExtension}`}`;
            const base64Data = await fileToBase64(selectedFile.uri);

            const requestData = {
                document_type_id: documentType,
                document_name: selectedFile.name || `document-${Date.now()}.${fileExtension}`,
                document_mime: mimeType,
                document_data: base64Data,
            };

            // Remplace cette ligne par l'appel à ton API d'envoi de document
            const response = await documentsApi.sendEmployeeDocument(requestData);

            if (response.status) {
                Alert.alert('Succès', 'Document envoyé avec succès', [
                    { text: 'OK', onPress: () => router.back() },
                ]);
            } else {
                Alert.alert('Erreur', response.message || 'Une erreur est survenue');
            }
        } catch (error) {
            Alert.alert('Erreur', 'Impossible d\'envoyer le document');
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <ScrollView contentContainerStyle={styles.scrollContainer}>
                    <View style={styles.header}>
                        <TouchableOpacity onPress={() => router.back()}>
                            <MaterialIcons name="arrow-back" size={24} color={COLORS.WHITE} />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>Envoyer un document</Text>
                        <View style={{ width: 24 }} />
                    </View>
                    <View style={styles.content}>
                        <View style={styles.formContainer}>
                            <Text style={styles.label}>Type de document</Text>
                            <View style={styles.pickerContainer}>
                                <Picker
                                    selectedValue={documentType}
                                    onValueChange={setDocumentType}
                                    style={styles.picker}
                                >
                                    {DOCUMENT_TYPES.map((item) => (
                                        <Picker.Item key={item.id} label={item.name} value={item.id} />
                                    ))}
                                </Picker>
                            </View>

                            <Text style={styles.label}>Joindre un fichier (PDF, JPG, PNG)</Text>
                            <TouchableOpacity style={styles.fileButton} onPress={pickDocument}>
                                <Text style={styles.fileButtonText}>
                                    {selectedFile ? selectedFile.name : "Sélectionner un fichier"}
                                </Text>
                                <MaterialIcons name="attach-file" size={18} color="#666" />
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.submitButton}
                                onPress={handleSubmit}
                                disabled={loading}
                            >
                                <Text style={styles.submitText}>
                                    {loading ? "Envoi en cours..." : "Envoyer le document"}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </ScrollView>
            </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    scrollContainer: {
        flexGrow: 1,
    },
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
        padding: 16,
        backgroundColor: COLORS.WHITE,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
    },
    formContainer: {
        padding: 20,
    },
    label: {
        fontSize: 16,
        fontWeight: '500',
        marginBottom: 8,
        color: '#333',
    },
    pickerContainer: {
        backgroundColor: COLORS.WHITE,
        borderRadius: 8,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#ddd',
    },
    picker: {
        height: 50,
    },
    submitButton: {
        backgroundColor: COLORS.ORANGE,
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 20,
    },
    submitText: {
        color: COLORS.WHITE,
        fontSize: 16,
        fontWeight: '600',
    },
    fileButton: {
        backgroundColor: COLORS.WHITE,
        padding: 15,
        borderRadius: 8,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#ddd',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    fileButtonText: {
        color: '#666',
    },
});

export default SendDocumentForm;
