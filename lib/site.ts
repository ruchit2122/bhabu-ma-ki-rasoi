// Shop details used in more than one place (header, home page, footer). Change them here once.
/** Server only. Without NEXT_PUBLIC_SITE_URL, Vercel tells us the address of the live site. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');
export const STORE_NAME = 'Bhabu Maa Ki Rasoi';
export const PHONE = '+91 87992 19869';
export const EMAIL = 'bhabumaakirasoi@gmail.com';
export const FSSAI_LICENCE = '20725038000016';
/** Smallest bulk order, in 400 gm boxes. */
export const MIN_BULK_BOXES = 200;
export const INSTAGRAM = 'https://www.instagram.com/bhabu_maa_ki_rasoi/';
export const FACEBOOK = 'https://www.facebook.com/profile.php?id=61572468654606';
export const MAP = 'https://www.google.com/maps/search/?api=1&query=23.069632361204132,72.53602255299957';

/** Opens a WhatsApp chat with this message already typed. */
export const whatsapp = (message = "Hi! I visited your website and I'm interested in your products.") =>
  `https://wa.me/${PHONE.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
