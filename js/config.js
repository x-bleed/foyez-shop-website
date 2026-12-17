// Shop configuration — items marked "owner confirms" must be verified by the shop owner before launch.
export const SHOP_CONFIG = {
  shopName: "Shop Name", // Owner confirms
  address: "Rajuk Trade Center, Khilkhet, Dhaka 1229",
  openingHours: "10 AM to 9 PM",
  whatsappNumber: "8801932094403", // country code + number, no + or spaces
  whatsappDisplay: "+880 1932 094403",
  facebookUrl: "https://facebook.com", // Owner confirms
  googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=Rajuk+Trade+Center+Khilkhet+Dhaka+1229",
  googleMapsEmbedUrl: "https://www.google.com/maps?q=Rajuk+Trade+Center+Khilkhet+Dhaka+1229&output=embed",
  trustClaims: [
    "100% original products", // Owner confirms
    "Rajuk Trade Center, Khilkhet",
    "Order fast on WhatsApp"
  ],
  year: new Date().getFullYear()
};

// Supabase configuration — leave empty until you are ready to connect your Supabase project.
// Only use your public Project URL and public anon key here. Never put a private/admin key in frontend code.
export const SUPABASE_URL = "https://ugkgqdxcjcazsyvnbhrp.supabase.co";
export const SUPABASE_ANON_KEY = "sb_publishable_Kyjyr3rpEaxgEKMO7lSVBQ_ncOCt-Y3";
export const STORAGE_BUCKET = "product-images";

