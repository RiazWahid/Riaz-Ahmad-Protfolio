// Shared Supabase configuration for the public portfolio and admin panel.
// This browser key is a publishable/anon key. Never place a Supabase secret key here.

const PORTFOLIO_SUPABASE_URL = "https://pppprfudwymcmpyoktjs.supabase.co";
const PORTFOLIO_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_dMK-Y2hTnxV8GXO_0WbeXQ_5O2JXlJH";

// This email and user ID must match the administrator in Supabase Authentication > Users.
window.PORTFOLIO_ADMIN_EMAIL = "riazbalochr678@gmail.com";
window.PORTFOLIO_ADMIN_USER_ID = "52b8c517-90c7-414b-9a2e-ed16312c46ea";

// The repository URL from the current project context.
window.PORTFOLIO_SITE_URL = "https://github.com/RiazWahid/Riaz-Ahmad-Protfolio/";

// Keep the name `db`: the existing index.html and admin.html already use it.
var db = window.supabase.createClient(
  PORTFOLIO_SUPABASE_URL,
  PORTFOLIO_SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      flowType: "implicit"
    }
  }
);

window.portfolioSupabase = db;
