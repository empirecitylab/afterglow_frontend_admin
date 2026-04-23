export const ADMIN_USERNAME_WHITELIST = ['anatoly', 'edison'];

export const isUsernameAllowed = (username) => {
  if (!username) return false;
  return ADMIN_USERNAME_WHITELIST.includes(username);
};
