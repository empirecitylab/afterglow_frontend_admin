export const keycloakConfig = {
  baseUrl: 'https://authorize.wellcom.us/',
  realm: 'ECL',
  clientId: 'afterglow-client-id',

  accountEndpoint: 'https://authorize.wellcom.us/realms/ECL/account/',

  minTokenValidity: 30,

  tokenEndpoint: 'https://authorize.wellcom.us/realms/ECL/protocol/openid-connect/token',
  userInfoEndpoint: 'https://authorize.wellcom.us/realms/ECL/protocol/openid-connect/userinfo',
  accessTokenExpiry: 36000,
  refreshTokenExpiry: 1800,
  refreshBeforeExpiry: 300,
};

export const apiConfig = {
  baseUrl: process.env.REACT_APP_API_URL || 'https://apinewwellcom.wellcom.us',
};
