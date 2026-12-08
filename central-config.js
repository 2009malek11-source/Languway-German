/* LANGUWAY central project – connection settings.
   Fill these in ONLY with the official values of the central Supabase project (Project URL + public "anon"/publishable key).
   Never put a service-role key here. While "enabled" is false, nothing is sent to the central project. */
window.LG_CENTRAL = {
  enabled: true,           /* set true when the values below are real */
  siteId: 'german',        /* technical identity of this site: english | spanish | german | french */
  url: 'https://vswynduzyaepnapyflfm.supabase.co',               /* e.g. https://xxxxxxxx.supabase.co */
  anonKey: 'sb_publishable_cAtfUYyFhQy9uc5BNVxV_Q_P8lz5Pxt',             /* public anon / publishable key */
  auth: true,              /* true = use LANGUWAY ID (central Supabase Auth, e-mail + password) instead of the local username login */
  stats: true,             /* anonymous, aggregated usage statistics (user can switch them off in Settings) */
  vapidPublicKey: '',      /* Web Push public key (VAPID) created by the central project */
  accountUrl: 'https://2009malek11-source.github.io/LANGUWAY/account.html'           /* page "MY LANGUWAY ACCOUNT" of the central site */
};
