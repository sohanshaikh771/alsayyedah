import { doc, getDoc, setDoc, onSnapshot } from "firebase/firestore";
import { db } from "./firebase";

export type StoreSettings = {
  storeName: string;
  tagline: string;
  phone: string;
  email: string;
  instagramUrl: string;
  whatsappNumber: string;
  facebookUrl: string;
  freeShippingAbove: number;
  shippingCharge: number;
  codCharge: number;
};

export const defaultSettings: StoreSettings = {
  storeName: "ALSayyedah",
  tagline: "Your Modest Identity",
  phone: "+91 99258 37795",
  email: "hello@alsayyedah.us.ci",
  instagramUrl: "https://www.instagram.com/alsayyedah.us.ci/",
  whatsappNumber: "919925837795",
  facebookUrl: "",
  freeShippingAbove: 1999,
  shippingCharge: 99,
  codCharge: 49,
};

function sanitizeSettings(raw: Record<string, unknown>): StoreSettings {
  const freeShip =
    typeof raw.freeShippingAbove === "number" && raw.freeShippingAbove >= 0
      ? raw.freeShippingAbove
      : defaultSettings.freeShippingAbove;
  const shipCharge =
    typeof raw.shippingCharge === "number" && raw.shippingCharge >= 0
      ? raw.shippingCharge
      : defaultSettings.shippingCharge;
  const cod =
    typeof raw.codCharge === "number" && raw.codCharge >= 0
      ? raw.codCharge
      : defaultSettings.codCharge;

  return {
    ...defaultSettings,
    ...raw,
    freeShippingAbove: freeShip,
    shippingCharge: shipCharge,
    codCharge: cod,
  } as StoreSettings;
}

export async function getStoreSettingsOrThrow(): Promise<StoreSettings> {
  const snap = await getDoc(doc(db, "settings", "store"));
  if (!snap.exists()) return defaultSettings;
  return sanitizeSettings(snap.data() as Record<string, unknown>);
}

export async function getStoreSettings(): Promise<StoreSettings> {
  try {
    return await getStoreSettingsOrThrow();
  } catch (err) {
    console.error("Failed to fetch settings:", err);
    return defaultSettings;
  }
}

export function listenStoreSettings(callback: (settings: StoreSettings) => void) {
  try {
    return onSnapshot(
      doc(db, "settings", "store"),
      (snap) => {
        if (!snap.exists()) {
          callback(defaultSettings);
          return;
        }
        callback(sanitizeSettings(snap.data() as Record<string, unknown>));
      },
      (err) => {
        console.error("Error listening to store settings:", err);
        callback(defaultSettings);
      }
    );
  } catch (err) {
    console.error("Failed to set up store settings listener:", err);
    callback(defaultSettings);
    return () => {};
  }
}

export async function updateStoreSettings(
  settings: Partial<StoreSettings>
): Promise<void> {
  await setDoc(doc(db, "settings", "store"), settings, { merge: true });
}
