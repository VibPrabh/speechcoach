import { auth } from "./firebase";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User as FirebaseUser
} from "firebase/auth";
import { apiRequest } from "./queryClient";
import type { User } from "@shared/schema";

export interface AuthUser extends User {
  firebaseUser: FirebaseUser;
}

export const authService = {
  async signIn(email: string, password: string): Promise<AuthUser> {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    const user = await this.getOrCreateUser(credential.user);
    return { ...user, firebaseUser: credential.user };
  },

  async signUp(email: string, password: string, displayName: string): Promise<AuthUser> {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    const user = await this.createUser(credential.user, displayName);
    return { ...user, firebaseUser: credential.user };
  },

  async signOut(): Promise<void> {
    await signOut(auth);
  },

  async getOrCreateUser(firebaseUser: FirebaseUser): Promise<User> {
    try {
      const response = await fetch(`/api/users/firebase/${firebaseUser.uid}`);
      if (response.ok) {
        return await response.json();
      }
      
      // User doesn't exist, create them
      return await this.createUser(firebaseUser, firebaseUser.displayName || firebaseUser.email!);
    } catch (error) {
      throw new Error("Failed to get or create user");
    }
  },

  async createUser(firebaseUser: FirebaseUser, displayName: string): Promise<User> {
    const response = await apiRequest("POST", "/api/users", {
      email: firebaseUser.email!,
      displayName,
      firebaseUid: firebaseUser.uid,
    });
    return await response.json();
  },

  onAuthStateChange(callback: (user: AuthUser | null) => void) {
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const user = await this.getOrCreateUser(firebaseUser);
          callback({ ...user, firebaseUser });
        } catch (error) {
          console.error("Error getting user:", error);
          callback(null);
        }
      } else {
        callback(null);
      }
    });
  },
};
