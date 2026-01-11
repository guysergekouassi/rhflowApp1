import { MaterialIcons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../constants/colors';
import { BaseApi, getDeviceModel, getToken } from '../../services/api';


export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [scanResult, setScanResult] = useState<{ success: boolean; message: string } | null>(null);
  const router = useRouter();
  const params = useLocalSearchParams();
  // Récupère le type de scan des paramètres (par défaut 'entree')
  const scanType = (params.scanType as string || 'entree').toLowerCase();

  useEffect(() => {
    requestPermission();
    // Log pour debugging
    console.log('Type de scan initialisé:', scanType);
  }, []);

  const handleBarCodeScanned = async ({ type, data }) => {
    if (scanned) return;
    console.log(`Code scanné: ${data}`);
    console.log(`Type de scan: ${scanType}`);
    
    setScanned(true);
    setLoading(true);
    setScanResult(null);
    
    try {
      // Extrait les paramètres de l'URL
      if (data.includes('/pointage/scanner')) {
        let locationId;
        
        try {
            const url = new URL(data);
            locationId = url.searchParams.get('location_id');
        } catch (e) {
            // Si l'URL ne peut pas être analysée, essayez de trouver le paramètre manuellement
            const match = data.match(`/location_id=([^&]*)/`);
            locationId = match ? match[1] : null;
        }
        
        if (!locationId) {
            throw new Error('ID de localisation non trouvé dans le QR code');
        }
        
        // CORRECTION ICI: Utiliser directement le scanType pour déterminer le type de pointage
        // Sans modifier sa valeur ou renverser sa signification
        console.log('Type de pointage envoyé à l\'API:', scanType);
        
        // Ajout du type de scan dans la requête API
        const response = await BaseApi.post('/pointage/scanner', 
            {
                qr_data: data, // Envoyer l'URL complète
                location_id: locationId,
                type: scanType, // Envoyer la valeur exacte telle quelle
                device_info: {
                    name: 'APPMOBILE',
                    model: await getDeviceModel()
                }
            },
            {
                headers: {
                    'Authorization': `Bearer ${await getToken()}`,
                    'Content-Type': 'application/json'
                }
            }
        );
        
        console.log('Réponse API complète:', response.data);
        
        if (response.data && response.data.success) {
          setScanResult({
            success: true,
            message: response.data.message || `Pointage ${scanType === 'entree' ? 'd\'entrée' : 'de sortie'} effectué avec succès!`
          });
          
          setTimeout(() => {
            Alert.alert(
              "Pointage réussi",
              `Votre pointage ${scanType === 'entree' ? 'd\'entrée' : 'de sortie'} a été enregistré le ${response.data.timestamp}`,
              [{ text: "OK", onPress: () => router.back() }]
            );
          }, 2000);
        } else {
          setScanResult({
            success: false,
            message: response.data.message || `Erreur lors du pointage ${scanType === 'entree' ? 'd\'entrée' : 'de sortie'}`
          });
        }
      } else {
        setScanResult({
          success: false,
          message: "QR Code invalide pour le pointage"
        });
        
        setTimeout(() => {
          Alert.alert(
            "QR Code invalide",
            "Ce code QR n'est pas valide pour le pointage. Veuillez scanner un QR code de pointage valide.",
            [
              { text: "Réessayer", onPress: () => { setScanned(false); setScanResult(null); } },
              { text: "Retour", onPress: () => router.back(), style: "cancel" }
            ]
          );
        }, 2000);
      }
    } catch (error) {
      console.error('Erreur lors du pointage:', error);
      setScanResult({
        success: false,
        message: error.message || "Une erreur s'est produite"
      });
      
      setTimeout(() => {
        Alert.alert(
          "Erreur",
          "Une erreur s'est produite lors du pointage. Veuillez réessayer.",
          [
            { text: "Réessayer", onPress: () => { setScanned(false); setScanResult(null); } },
            { text: "Retour", onPress: () => router.back(), style: "cancel" }
          ]
        );
      }, 2000);
    } finally {
      setLoading(false);
    }
  };

  if (!permission) {
    return (
      <SafeAreaView style={styles.container}>
        <Text>Demande de permission d'accès à la caméra...</Text>
        <TouchableOpacity 
          style={[styles.button, { marginTop: 20 }]} 
          onPress={requestPermission}
        >
          <Text style={styles.buttonText}>Autoriser l'accès à la caméra</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }
  
  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Accès à la caméra refusé</Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Demander à nouveau</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.button, { marginTop: 10, backgroundColor: '#FF5252' }]} 
          onPress={() => router.back()}
        >
          <Text style={styles.buttonText}>Retour</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // Détermine la couleur d'interface en fonction du type de scan
  const scanTypeColor = scanType === 'sortie' ? COLORS.DANGER : COLORS.TURQUOISE;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: scanTypeColor }]}>
      <View style={[styles.header, { backgroundColor: scanTypeColor }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <MaterialIcons name="arrow-back" size={24} color={COLORS.WHITE} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          Scanner pour pointer {scanType === 'entree' ? 'l\'entrée' : 'la sortie'}
        </Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.scannerContainer}>
        <CameraView 
          style={StyleSheet.absoluteFillObject}
          onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
          barcodeScannerSettings={{
            barcodeTypes: ["qr"],
          }}
        />
        <View style={styles.overlay}>
          <View style={styles.unfilled} />
          <View style={styles.rowContainer}>
            <View style={styles.unfilled} />
            <View style={[styles.scanArea, { borderColor: scanTypeColor }]} />
            <View style={styles.unfilled} />
          </View>
          <View style={styles.unfilled} />
        </View>

        <View style={styles.scanAreaInfo}>
          <Text style={styles.scanText}>
            Positionnez le code QR dans le cadre pour le pointage {scanType === 'entree' ? 'd\'entrée' : 'de sortie'}
          </Text>
        </View>
      </View>

      {scanResult && (
        <View style={[
          styles.resultContainer, 
          { backgroundColor: scanResult.success ? 'rgba(0,128,0,0.8)' : 'rgba(255,0,0,0.8)' }
        ]}>
          <Text style={styles.resultText}>{scanResult.message}</Text>
        </View>
      )}

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#FFFFFF" />
          <Text style={styles.loadingText}>
            Traitement du pointage {scanType === 'entree' ? 'd\'entrée' : 'de sortie'}...
          </Text>
        </View>
      )}

      {scanned && !loading && !scanResult && (
        <TouchableOpacity 
          style={[styles.rescanButton, { backgroundColor: scanTypeColor }]}
          onPress={() => setScanned(false)}
        >
          <MaterialIcons name="refresh" size={24} color={COLORS.WHITE} />
          <Text style={styles.rescanButtonText}>Scanner à nouveau</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.WHITE,
  },
  scannerContainer: {
    flex: 1,
    position: 'relative',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)'
  },
  rowContainer: {
    flex: 1.5,
    flexDirection: 'row',
  },
  unfilled: {
    flex: 1,
  },
  scanArea: {
    aspectRatio: 1,
    borderWidth: 2,
    borderRadius: 12,
  },
  scanAreaInfo: {
    position: 'absolute',
    bottom: 100,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  scanText: {
    color: COLORS.WHITE,
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  errorText: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
    color: '#FF4081',
  },
  button: {
    backgroundColor: '#009688',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 8,
  },
  buttonText: {
    color: COLORS.WHITE,
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  rescanButton: {
    position: 'absolute',
    bottom: 30,
    alignSelf: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rescanButtonText: {
    color: COLORS.WHITE,
    marginLeft: 8,
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: COLORS.WHITE,
    marginTop: 10,
    fontSize: 16,
    fontWeight: 'bold',
  },
  resultContainer: {
    position: 'absolute',
    top: 80,
    left: 20,
    right: 20,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  resultText: {
    color: COLORS.WHITE,
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  }
});