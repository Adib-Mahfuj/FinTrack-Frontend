export const SERVICE_NAME = "FinTrack";
export const CONTACT_EMAIL = "adibmahfuj.dev@gmail.com";

// Change both whenever the Terms or the Privacy Policy change in a way users should know about
export const TERMS_VERSION = "2026-12-02";
export const LAST_UPDATED = "2 December 2026";

export const MIN_AGE = 18;
export const UNACTIVATED_RETENTION_DAYS = 30;

// Services that process user data. Fill in `region` once the hosting regions are chosen; it is shown only when set.
export const PROVIDERS = [
    {name: "Render", role: "Runs the FinTrack server (API).", region: ""},
    {name: "Neon", role: "Hosts the PostgreSQL database that stores your account and records.", region: ""},
    {name: "Vercel", role: "Hosts the FinTrack website.", region: ""},
    {name: "Brevo", role: "Sends our emails: activation, password reset, reminders and reports.", region: ""},
    {name: "Cloudinary", role: "Stores profile photos.", region: ""},
    {name: "Google Fonts", role: "Delivers the font used by the website.", region: ""},
    {name: "jsDelivr", role: "Delivers emoji images for the category icon picker.", region: ""},
];