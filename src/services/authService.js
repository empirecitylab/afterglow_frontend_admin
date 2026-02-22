import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import { keycloakConfig } from '../config/keycloak.config';

const TOKEN_KEY = 'access_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const TOKEN_EXPIRY_KEY = 'token_expiry';
const REFRESH_TOKEN_EXPIRY_KEY = 'refresh_token_expiry';

class AuthService {
  constructor() {
    this.refreshTimer = null;
    this.setupAutoRefresh();
  }

  async login(username, password) {
    try {
      const params = new URLSearchParams();
      params.append('grant_type', 'password');
      params.append('client_id', keycloakConfig.clientId);
      params.append('username', username);
      params.append('password', password);

      const response = await axios.post(keycloakConfig.tokenEndpoint, params, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      const { access_token, refresh_token, expires_in, refresh_expires_in } = response.data;

      this.setTokens(access_token, refresh_token, expires_in, refresh_expires_in);
      this.setupAutoRefresh();

      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error_description || 'Login failed',
      };
    }
  }

  async refreshToken() {
    const refreshToken = this.getRefreshToken();

    if (!refreshToken) {
      this.logout();
      return { success: false, error: 'No refresh token available' };
    }

    if (this.isRefreshTokenExpired()) {
      this.logout();
      return { success: false, error: 'Refresh token expired' };
    }

    try {
      const params = new URLSearchParams();
      params.append('grant_type', 'refresh_token');
      params.append('client_id', keycloakConfig.clientId);
      params.append('refresh_token', refreshToken);

      const response = await axios.post(keycloakConfig.tokenEndpoint, params, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      const { access_token, refresh_token, expires_in, refresh_expires_in } = response.data;

      this.setTokens(access_token, refresh_token, expires_in, refresh_expires_in);
      this.setupAutoRefresh();

      return { success: true, data: response.data };
    } catch (error) {
      this.logout();
      return {
        success: false,
        error: error.response?.data?.error_description || 'Token refresh failed',
      };
    }
  }

  setTokens(accessToken, refreshToken, expiresIn, refreshExpiresIn) {
    const now = Date.now();
    const accessTokenExpiry = now + expiresIn * 1000;
    const refreshTokenExpiry = now + refreshExpiresIn * 1000;

    localStorage.setItem(TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    localStorage.setItem(TOKEN_EXPIRY_KEY, accessTokenExpiry.toString());
    localStorage.setItem(REFRESH_TOKEN_EXPIRY_KEY, refreshTokenExpiry.toString());
  }

  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  getRefreshToken() {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }

  getTokenExpiry() {
    const expiry = localStorage.getItem(TOKEN_EXPIRY_KEY);
    return expiry ? parseInt(expiry, 10) : null;
  }

  getRefreshTokenExpiry() {
    const expiry = localStorage.getItem(REFRESH_TOKEN_EXPIRY_KEY);
    return expiry ? parseInt(expiry, 10) : null;
  }

  isTokenExpired() {
    const expiry = this.getTokenExpiry();
    if (!expiry) return true;
    return Date.now() >= expiry;
  }

  isRefreshTokenExpired() {
    const expiry = this.getRefreshTokenExpiry();
    if (!expiry) return true;
    return Date.now() >= expiry;
  }

  shouldRefreshToken() {
    const expiry = this.getTokenExpiry();
    if (!expiry) return false;

    const refreshTime = expiry - keycloakConfig.refreshBeforeExpiry * 1000;
    return Date.now() >= refreshTime;
  }

  setupAutoRefresh() {
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }

    const expiry = this.getTokenExpiry();
    if (!expiry) return;

    const refreshTime = expiry - keycloakConfig.refreshBeforeExpiry * 1000;
    const timeUntilRefresh = refreshTime - Date.now();

    if (timeUntilRefresh > 0) {
      this.refreshTimer = setTimeout(() => {
        this.refreshToken();
      }, timeUntilRefresh);
    } else if (this.shouldRefreshToken() && !this.isRefreshTokenExpired()) {
      this.refreshToken();
    }
  }

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(TOKEN_EXPIRY_KEY);
    localStorage.removeItem(REFRESH_TOKEN_EXPIRY_KEY);

    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }
  }

  isAuthenticated() {
    const token = this.getToken();
    if (!token) return false;

    if (this.isRefreshTokenExpired()) {
      this.logout();
      return false;
    }

    return true;
  }

  getUserInfo() {
    const token = this.getToken();
    if (!token) return null;

    try {
      const decoded = jwtDecode(token);
      return {
        username: decoded.preferred_username || decoded.sub,
        email: decoded.email,
        name: decoded.name || decoded.preferred_username,
        roles: decoded.realm_access?.roles || [],
        firstName: decoded.given_name,
        lastName: decoded.family_name,
      };
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  }

  async resetPassword() {
    const resetUrl = `${keycloakConfig.baseUrl}realms/${keycloakConfig.realm}/account/#/security/signingin`;
    return resetUrl;
  }
}

export default new AuthService();
