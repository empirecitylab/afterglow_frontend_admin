import Keycloak from 'keycloak-js';
import axios from 'axios';
import { keycloakConfig } from '../config/keycloak.config';

class KeycloakService {
  constructor() {
    this.keycloak = null;
    this.initPromise = null;
    this.updateTokenTimer = null;
  }

  async init() {
    if (this.initPromise) {
      return this.initPromise;
    }

    this.initPromise = new Promise((resolve, reject) => {
      try {
        this.keycloak = new Keycloak({
          url: keycloakConfig.baseUrl,
          realm: keycloakConfig.realm,
          clientId: keycloakConfig.clientId,
        });

        this.keycloak
          .init({
            onLoad: 'check-sso',
            silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html',
            pkceMethod: 'S256',
            checkLoginIframe: false,
            enableLogging: false,
            messageReceiveTimeout: 5000,
            silentCheckSsoFallback: false,
          })
          .then((authenticated) => {
            if (authenticated) {
              console.log('User is authenticated');
              this.setupTokenRefresh();
            } else {
              console.log('User is not authenticated');
            }
            resolve(authenticated);
          })
          .catch((error) => {
            console.error('Keycloak init failed', error);
            reject(error);
          });
      } catch (error) {
        console.error('Failed to create Keycloak instance', error);
        reject(error);
      }
    });

    return this.initPromise;
  }

  login() {
    if (!this.keycloak) {
      console.error('Keycloak not initialized');
      return;
    }

    return this.keycloak.login({
      redirectUri: window.location.origin,
      prompt: 'login',
    });
  }

  logout() {
    if (!this.keycloak) {
      console.error('Keycloak not initialized');
      return;
    }

    this.clearTokenRefresh();

    sessionStorage.clear();
    localStorage.clear();

    const keycloakInstance = this.keycloak;

    this.initPromise = null;
    this.keycloak = null;

    return keycloakInstance.logout({
      redirectUri: window.location.origin + '/login',
    });
  }

  isAuthenticated() {
    return this.keycloak?.authenticated || false;
  }

  getToken() {
    return this.keycloak?.token || null;
  }

  getRefreshToken() {
    return this.keycloak?.refreshToken || null;
  }

  async updateToken(minValidity = 30) {
    if (!this.keycloak) {
      return { success: false, error: 'Keycloak not initialized' };
    }

    try {
      const refreshed = await this.keycloak.updateToken(minValidity);
      if (refreshed) {
        console.log('Token refreshed successfully');
      }
      return { success: true, token: this.keycloak.token };
    } catch (error) {
      console.error('Token refresh failed', error);
      return { success: false, error: 'Token refresh failed' };
    }
  }

  setupTokenRefresh() {
    this.clearTokenRefresh();

    this.updateTokenTimer = setInterval(() => {
      this.updateToken(70).catch((error) => {
        console.error('Auto token refresh failed', error);
        this.clearTokenRefresh();
      });
    }, 60000);

    this.keycloak.onTokenExpired = () => {
      console.log('Token expired, refreshing...');
      this.updateToken(30);
    };

    this.keycloak.onAuthRefreshError = () => {
      console.error('Auth refresh error - logging out');
      this.logout();
    };

    this.keycloak.onAuthError = () => {
      console.error('Auth error');
    };

    this.keycloak.onAuthLogout = () => {
      console.log('User logged out');
    };
  }

  clearTokenRefresh() {
    if (this.updateTokenTimer) {
      clearInterval(this.updateTokenTimer);
      this.updateTokenTimer = null;
    }
  }

  getUserInfo() {
    if (!this.keycloak?.tokenParsed) {
      return null;
    }

    const token = this.keycloak.tokenParsed;
    return {
      username: token.preferred_username || token.sub,
      email: token.email,
      name: token.name || token.preferred_username,
      roles: token.realm_access?.roles || [],
      firstName: token.given_name,
      lastName: token.family_name,
    };
  }

  async loadUserProfile() {
    if (!this.keycloak?.authenticated) {
      return null;
    }

    try {
      await this.keycloak.updateToken(-1);
      return this.getUserInfo();
    } catch (error) {
      console.error('Failed to load user profile', error);
      return null;
    }
  }

  getAccountUrl() {
    return (
      this.keycloak?.createAccountUrl() ||
      `${keycloakConfig.baseUrl}realms/${keycloakConfig.realm}/account`
    );
  }

  async updateUserProfile(userData) {
    const token = this.getToken();
    if (!token) {
      return { success: false, error: 'Not authenticated' };
    }

    try {
      const getCurrentProfile = await axios.get(keycloakConfig.accountEndpoint, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      });

      const updatedProfile = {
        ...getCurrentProfile.data,
        ...userData,
      };

      const response = await axios.post(
        keycloakConfig.accountEndpoint,
        updatedProfile,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
        }
      );

      await this.updateToken(5);

      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error:
          error.response?.data?.errorMessage ||
          error.response?.data?.error ||
          error.message ||
          'Profile update failed',
      };
    }
  }
}

export default new KeycloakService();
