// DEPRECATED — kept only for backwards-compatible imports.
// The old localStorage credentials / fake monthly reset were removed for security.
// All owner authentication now goes through Supabase Auth in ownerAuthService.js.
export {
  signInOwner as authenticateMaster,
  getOwnerSession as getActiveSession,
  signOutOwner as logoutMaster,
  getOwnerEmail
} from './ownerAuthService';
