interface RateLimitConfig {
  maxRequests: number;
  windowMs: number; // Fenêtre de temps en millisecondes
  blockDurationMs: number; // Durée de blocage en millisecondes
}

interface RequestRecord {
  count: number;
  firstRequest: number;
  blockedUntil?: number;
}

class RateLimiter {
  private requests: Map<string, RequestRecord> = new Map();
  private config: RateLimitConfig;

  constructor(config: RateLimitConfig) {
    this.config = config;
  }

  isAllowed(identifier: string): { allowed: boolean; remainingTime?: number; message?: string } {
    const now = Date.now();
    const record = this.requests.get(identifier);

    // Vérifier si l'utilisateur est bloqué
    if (record?.blockedUntil && now < record.blockedUntil) {
      const remainingTime = Math.ceil((record.blockedUntil - now) / 1000);
      return {
        allowed: false,
        remainingTime,
        message: `Trop de tentatives. Réessayez dans ${remainingTime} secondes.`
      };
    }

    // Si pas d'enregistrement ou fenêtre expirée, créer un nouveau
    if (!record || (now - record.firstRequest) > this.config.windowMs) {
      this.requests.set(identifier, {
        count: 1,
        firstRequest: now
      });
      return { allowed: true };
    }

    // Incrémenter le compteur
    record.count++;

    // Vérifier si la limite est dépassée
    if (record.count > this.config.maxRequests) {
      record.blockedUntil = now + this.config.blockDurationMs;
      const remainingTime = Math.ceil(this.config.blockDurationMs / 1000);
      return {
        allowed: false,
        remainingTime,
        message: `Trop de tentatives. Réessayez dans ${remainingTime} secondes.`
      };
    }

    return { allowed: true };
  }

  reset(identifier: string): void {
    this.requests.delete(identifier);
  }

  getRemainingRequests(identifier: string): number {
    const record = this.requests.get(identifier);
    if (!record) return this.config.maxRequests;

    const now = Date.now();
    if ((now - record.firstRequest) > this.config.windowMs) {
      return this.config.maxRequests;
    }

    return Math.max(0, this.config.maxRequests - record.count);
  }

  // Nettoyer les anciens enregistrements périodiquement
  cleanup(): void {
    const now = Date.now();
    for (const [identifier, record] of this.requests.entries()) {
      if ((now - record.firstRequest) > this.config.windowMs * 2) {
        this.requests.delete(identifier);
      }
    }
  }
}

// Instances de rate limiting pour différents types de requêtes
export const loginRateLimiter = new RateLimiter({
  maxRequests: 5, // 5 tentatives de connexion
  windowMs: 15 * 60 * 1000, // 15 minutes
  blockDurationMs: 30 * 60 * 1000 // Blocage de 30 minutes
});

export const apiRateLimiter = new RateLimiter({
  maxRequests: 100, // 100 requêtes API
  windowMs: 60 * 1000, // 1 minute
  blockDurationMs: 5 * 60 * 1000 // Blocage de 5 minutes
});

export const fileUploadRateLimiter = new RateLimiter({
  maxRequests: 10, // 10 uploads
  windowMs: 60 * 1000, // 1 minute
  blockDurationMs: 10 * 60 * 1000 // Blocage de 10 minutes
});

// Fonction utilitaire pour vérifier le rate limiting avant une requête
export const checkRateLimit = (
  limiter: RateLimiter,
  identifier: string
): { allowed: boolean; message?: string } => {
  const result = limiter.isAllowed(identifier);
  return {
    allowed: result.allowed,
    message: result.message
  };
};

// Démarrer le nettoyage périodique
setInterval(() => {
  loginRateLimiter.cleanup();
  apiRateLimiter.cleanup();
  fileUploadRateLimiter.cleanup();
}, 10 * 60 * 1000); // Nettoyer toutes les 10 minutes
