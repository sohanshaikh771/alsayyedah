import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";

export type Subscriber = {
  id: string;
  email: string;
  source?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  createdAt: any;
};

export async function subscribeToNewsletter(email: string, source: string = "homepage") {
  const emailLower = email.toLowerCase().trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLower)) {
    return { success: false, error: "Please enter a valid email address." };
  }

  // Deterministic doc ID avoids requiring public list/read queries on subscribers
  const docId = emailLower.replace(/[^a-z0-9@._+-]/g, "_");

  try {
    await setDoc(doc(db, "subscribers", docId), {
      email: emailLower,
      source,
      createdAt: serverTimestamp(),
    });
    return { success: true };
  } catch (err) {
    const code = (err as { code?: string })?.code;
    if (code === "permission-denied" || code === "already-exists") {
      return { success: false, error: "You're already part of our newsletter list!" };
    }
    console.error("Newsletter subscription error:", err);
    return { success: false, error: "Could not subscribe right now. Please try again." };
  }
}
