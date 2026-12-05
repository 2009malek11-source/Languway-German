/* LANGUWAY central project – connection settings.
   Fill these in ONLY with the official values of the central Supabase project (Project URL + public "anon"/publishable key).
   Never put a service-role key here. While "enabled" is false, nothing is sent to the central project. */
window.LG_CENTRAL = {
  enabled: false,          /* set true when the values below are real */
  siteId: 'german',        /* technical identity of this site: english | spanish | german | french */
  url: '',                 /* e.g. https://xxxxxxxx.supabase.co */
  anonKey: '',             /* public anon / publishable key */
  auth: false,             /* true = use LANGUWAY ID (central Supabase Auth, e-mail + password) instead of the local username login */
  stats: true,             /* anonymous, aggregated usage statistics (user can switch them off in Settings) */
  vapidPublicKey: '',      /* Web Push public key (VAPID) created by the central project */
  accountUrl: ''           /* page "MY LANGUWAY ACCOUNT" of the central site */
};
