// services/api.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { TokenManager } from '../utils/crypto';
import { apiRateLimiter, checkRateLimit } from '../utils/rate-limiter';

const BASE_URL = 'https://dc-knowing.com/RHFLOW/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest', // Important pour Laravel
  },
});

// Intercepteur de requête pour gérer l'authentification et le rate limiting
api.interceptors.request.use(
  async (config) => {
    // Vérifier le rate limiting
    const userId = await AsyncStorage.getItem('userId') || 'anonymous';
    const rateLimitCheck = checkRateLimit(apiRateLimiter, userId);

    if (!rateLimitCheck.allowed) {
      return Promise.reject(new Error(rateLimitCheck.message || 'Trop de requêtes. Veuillez réessayer plus tard.'));
    }

    // Récupérer le token de manière sécurisée
    const tokens = await TokenManager.getTokens();
    if (tokens?.accessToken) {
      // Vérifier si le token est expiré
      const isExpired = await TokenManager.isTokenExpired(tokens.accessToken);
      if (isExpired) {
        // Token expiré, déconnexion automatique
        await TokenManager.clearTokens();
        await AsyncStorage.multiRemove(['userToken', 'userId', 'userRole']);

        // Rediriger vers la page de sélection de rôle
        // Note: Cette logique devrait être gérée au niveau de l'application
        return Promise.reject(new Error('SESSION_EXPIRED'));
      }

      config.headers.Authorization = `Bearer ${tokens.accessToken}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur de réponse pour gérer les erreurs d'authentification
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    if (error.response?.status === 401) {
      // Token invalide ou expiré côté serveur
      await TokenManager.clearTokens();
      await AsyncStorage.multiRemove(['userToken', 'userId', 'userRole']);

      // Rediriger vers la page de sélection de rôle
      return Promise.reject(new Error('SESSION_EXPIRED'));
    }

    if (error.response?.status === 429) {
      // Rate limiting côté serveur
      return Promise.reject(new Error('Trop de requêtes. Veuillez réessayer plus tard.'));
    }

    return Promise.reject(error);
  }
);

export const getToken = async () => {
  try {
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    return await AsyncStorage.getItem('userToken'); // Changé de 'auth_token' à 'userToken'
  } catch (error) {
    console.error('Erreur lors de la récupération du token:', error);
    return null;
  }
};

export const BaseApi = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest', // Important pour Laravel
  },
});


export const authApi = {
  login: (credentials: { username: string; password: string }) => 
    api.post('/login', credentials),
  
  loginWithCode: (code: string) => 
    api.post('/login-with-code', { code }),
  
  logout: () => api.get('/logout'),
  
  checkPhoneNumber: (phone: string) => 
    api.post('/check-phone', { phone }),
  
  verifyCode: (phone: string, code: string) => 
    api.post('/verify-code', { phone, code }),
  
  sendNewCode: (phone: string) => 
    api.post('/send-new-code', { phone }),
  
  createPassword: (phone: string, code: string, password: string, type: 'employee' | 'company') => 
    api.post('/create-password', { phone, code, password, type }),
  
  forgotPassword: (email: string) => 
    api.post('/forgot-password', { email })
};

export const userDataApi = {
  getUserInfo: () => api.get('/userData'),
  getEmpInfo: () => api.get('/empData'),
  // Corrigez cette fonction dans vos services/api.js
  updateEmployee: (id, data, config = {}) => {
    return api.post(`/empUpdate/${id}`, data, config);
  },
  getByIdEmployee: () => api.get('/profile'),
  changePassword: (id: string, data: { currentPassword: string, newPassword: string }) =>  api.post(`/changePassword/${id}`, data ),
  generateSyncToken: async () => {
    try {
      // Récupérer le token d'authentification stocké
      const token = await AsyncStorage.getItem('authToken');
      
      const response = await api.post(`/generate-sync-token`, 
        {}, 
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json'
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('Erreur lors de la génération du token:', error);
      throw error;
    }
  },

  // Mise à jour de la méthode de mise à jour de l'employé pour supporter les fichiers
  updateImgEmployee: async (empId: string) => {
    try {      
      const response = await api.post(`/user/loginAs/${empId}`);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
      throw error;
    }
  },
  forgotPassword: (email: string) => api.post('/forgot-password', { email }),
};

export const payslipApi = {

  getPayslips: async (id: string) => api.get(`/getPayslips/${id}`),
  getMonthTrait: async () => api.get('/getMonthTrait'),
  getPayslipsLive: async () => api.get('/getPayslipsLive'),

  getPayslipDownloadUrl: async (id: string, monthpaie: string) => {
    try {
        // Utiliser axios pour récupérer le PDF en tant que blob/arraybuffer
        const response = await api.get(`/payslip/GeneratePdf/${id}/${monthpaie}`, {
          responseType: 'arraybuffer'
        });
      return response.data;
    } catch (error) {
      console.error('Erreur API - getPayslipDownloadUrl:', error);
      throw error;
    }
  },

  getPayslipView: async (id: string, monthpaie: string) => {
    try {
      // Construire directement l'URL au lieu de faire une requête GET
      const token = await getToken(); // Assurez-vous que cette fonction existe
      // Retournez l'URL complète
      return `${BASE_URL}/payslip/viewBulletin/${id}/${monthpaie}?token=${token}`;
    } catch (error) {
      console.error('Erreur API - getPayslipView:', error);
      throw error;
    }
  },

  getPayslipImageView: async (id: string, monthpaie: string) => {
    try {
      const token = await getToken();
      
      // Assurez-vous que l'URL correspond exactement à votre route Laravel
      const fullUrl = `${BASE_URL}/payslip/viewBulletin/${id}/${monthpaie}`;
      
      return fullUrl;
    } catch (error) {
      console.error('Erreur API - getPayslipImageView:', error);
      throw error;
    }
  }
};

export const documentsApi = {
  getDocuments: () => api.get('/documents'),
  download: async (documentId: string): Promise<ArrayBuffer> => {
    const response = await api.get(`/documents/${documentId}/download`, {
      responseType: 'arraybuffer',
      headers: {
        'Accept': '*/*',
      }
    });
    
    const contentType = response.headers['content-type'];
    if (contentType && contentType.includes('application/json')) {
      const text = new TextDecoder().decode(response.data);
      const json = JSON.parse(text);
      throw new Error(json.message || 'Erreur serveur');
    }
    
    return response.data;
  },
  sendEmployeeDocument: async (data: Record<string, any>) => {
    try {
      console.log('Envoi de la demande avec un fichier en base64');
      
      const response = await api.post(`document/store-base64`, data, {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Erreur lors de l\'envoi du document (base64):', error);
      throw error;
    }
  }
};

export const leaveApi = {
  getLeavesEntries: async () => api.get('/leave'),
  getCountLeavesApprv: async () => api.get('/CountLeavesApprv'),
  getCountLeavesPend: async () => api.get('/CountLeavesPend'),
  getCountLeavesRejc: async () => api.get('/CountLeavesRejc'),
  getShowLeaves: (Id: string) => api.post(`/Leaves/show${Id}`),
  getDemandesRequests: async() => api.get('/demandes'),
  // Récupérer les types de congé
  getLeaveTypes: async () => {
    try {
      const response = await api.get('/leave/types');
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des types de congé:', error);
      throw error;
    }
  },
  // Soumettre une demande de congé
  submitLeaveRequest: async (leaveData) => {
    try {
      const response = await api.post('/leave/create', leaveData);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la soumission de la demande de congé:', error);
      throw error;
    }
  },
  // Récupérer l'historique des congés
  getLeaveHistory: async () => {
    try {
      const response = await api.get('/leave/history');
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'historique des congés:', error);
      throw error;
    }
  },
  getRequestCompany: async() => api.get('/demandeRequestCompany'),
}

export const timesheetApi = {
  getTimesheetEntries: async () => api.get('/timesheet'),
  getCountTimesheetApprv: async () => api.get('/CountTimesheetApprv'),
  getCountTimesheetPend: async () => api.get('/CountTimesheetPend'),
  getCountTimesheetRejc: async () => api.get('/CountTimesheetRejc'),
  getPointageLive: async () => api.get('/getPointageLive'),
  getShowPointage: async () => api.get('/getShowPointage'),
  getCountAbsences: async () => api.get('/CountHeuresAbsence'),
  getCountLoans: async () => api.get('/CountLoans'),

  storeTimeSheet: async (formData) => {
    try {
      console.log('Envoi de la demande avec un fichier joint');
      
      // Vérification du formData avant envoi
      if (formData._parts && formData._parts.length) {
        console.log('Nombre d\'éléments dans formData:', formData._parts.length);
      }
      
      const response = await api.post(`timesheet/store`, formData, {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'multipart/form-data'
        },
        transformRequest: (data) => data
      });
      
      return response.data;
    } catch (error) {
      console.error('Erreur lors de l\'envoi du timesheet:', error);
      throw error;
    }
  },
  
  // Nouvelle méthode utilisant base64 pour les fichiers
  storeTimeSheetWithBase64: async (data) => {
    try {
      console.log('Envoi de la demande avec un fichier en base64');
      
      const response = await api.post(`timesheet/store-base64`, data, {
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Erreur lors de l\'envoi du timesheet (base64):', error);
      throw error;
    }
  }
};

export const payslipCompanyApi = {
  getPayslipsCompany: async () => api.get('/getPayslipsCompany'),
  getlastPayslipsCompany: async () => api.get('/getlastPayslipsCompany'),
  // Récupérer les cotisations pour une date spécifique
  getCotisationCompany: async (date) => {
    try {
      // Format de date attendu: YYYY-MM (ex: 2025-01)
      if (!date) {
        const now = new Date();
        date = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}`;
      }
      
      const response = await api.get(`/getCotisationCompany/${date}`);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des cotisations:', error);
      throw error;
    }
  },
  
  // Autres méthodes pour l'API de l'entreprise...
  rewardEmployee: async (employeeId, typeAwardId, data = {}) => {
    try {
      const response = await api.post(`/rewardEmployee/${employeeId}/${typeAwardId}`, data);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de l\'attribution de la récompense:', error);
      throw error;
    }
  },
}; 

export const dossierApi = {
  getDossiersEmp: (id: string) => api.get(`/getDossiersEmp/${id}`),
};

export const annoncesApi = {
  getAnnonce: () => api.get('/announcements-events'),
  getAnnonceCompany: () => api.get('/announcementsEvents'),
}

export const companyApi = { 
  getNetSalarys: async () => api.get('/getMassNetSalary'),
  getEmployeesInfo: async () => api.get('/getEmployeesInfo'),
  updateRequestStatus: async (id, data) => api.post(`/updateRequestStatus/${id}`, data),
  getCompanyInfo: async () => api.get('/companyData'),
  getByIdCompany: async () => api.get('/profilCompany'),
  getTypeRewars: async () => api.get('/typeRewards'),
  getEmployeeRewards: async () => api.get('/employeesRewards'),
  getMonthTraitCompany: async () => api.get('/monthTraitCompany'),    

  rewardEmployee: async (employeeId, typeAwardId) => {
    try {
     // Make sure you're including the authorization header
     const token = await getAuthToken(); // You need to implement this based on how you store tokens
     
     const response = await api.post(`/rewardEmployee/${employeeId}/${typeAwardId}`, {}, {
       headers: {
         'Authorization': `Bearer ${token}`
       }
     });
     
     return response;
   } catch (error) {
     console.error('API error:', error);
     throw error;
   }
  },
  
  updateCompany: (id, data) => {
    // Envoyer directement les données JSON (pas de FormData)
    return api.post(`/companyUpdate/${id}`, data);
  },
  
  companyPassword: (id: string, data: { currentPassword: string, newPassword: string }) =>  api.post(`/changePasswordCompany/${id}`, data ),
}

export const notificationApi = {
  // Obtenir les notifications company 
  getNotifCompany: async () => api.get('/notifCompany'),

  // Obtenir les notifications employee
  getNotifEmployee: async () => api.get('/notifEmployee'),
  
  // Obtenir le compte des notifications destinées à un utilisateur  
  getUnreadCountEmp: async () =>  api.get('/notifications/unread-count-emp'),
  getUnreadCountCom: async () =>  api.get('/notifications/unread-count-com'),

  markAsRead: (id: string) => api.post(`/notifications/${id}/read`),
  markAllAsReadEmp:  async () => api.post('/notifications/mark-all-as-read-emp'),
  markAllAsReadCom:  async () => api.post('/notifications/mark-all-as-read-com'),

  createNotification: (notificationData: any) => api.post('/notifications', notificationData),
};

// Définition des types pour les données
export interface Pointage {
  auth_date_time: string | null;
}

export interface EmployePointage {
  id: string;
  name_emp: string;
  attendance: Pointage[];
}

export const pointageService = {
  // Récupérer les pointages pour une date spécifique
  getPointagesByDate: async (date) => {
    try {
      // Vérifier si date est un objet Date, puis la formater en YYYY-MM-DD
      const formattedDate = date instanceof Date ? date.toISOString().split('T')[0] : date;

      const response = await api.get(`/pointages/${formattedDate}`);

      if (!response.data || !response.data.success) {
        throw new Error('Erreur lors de la récupération des pointages');
      }
      return response.data.data; // On récupère data qui contient les employés et leurs pointages
    } catch (error) {
      console.error('Erreur lors de la récupération des pointages:', error);
      throw error;
    }
  },
  
  // Créer un nouveau pointage pour un employé
  createPointage: async (employeeId) => {
    try {
      const response = await api.post(`/pointages/employee/${employeeId}`);
      
      if (!response.data) {
        return { success: false, message: 'Aucune réponse du serveur' };
      }
      
      return response.data;
    } catch (error) {
      console.error('Erreur lors de l\'enregistrement du pointage:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Erreur lors de l\'enregistrement du pointage' 
      };
    }
  }
}

export const pointageApi = {
  /**
   * Enregistre un pointage à partir d'un QR code scanné
   * @param {string} qrData - Données du QR code scanné
   * @returns {Promise} - Réponse de l'API
   */
  enregistrerPointage: async (qrData) => {
    const token = await getToken();
    const [prefix, locationId, timestamp] = qrData.split(':');

    return api.post(`/pointage/scanner`, 
      {
        qr_data: qrData,
        location_id: locationId,
        device_info: {
          name: 'APPMOBILE',
          model: await getDeviceModel()
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );
  }
};

// Fonction d'aide pour obtenir le modèle de l'appareil
export const getDeviceModel = async () => {
  try {
    const { Dimensions, Platform } = require('react-native');
    const { width, height } = Dimensions.get('window');
    return `${Platform.OS} ${Platform.Version} (${width}x${height})`;
  } catch (error) {
    return 'Unknown Device';
  }
};

export default api;

function getAuthToken() {
  throw new Error('Function not implemented.');
}
