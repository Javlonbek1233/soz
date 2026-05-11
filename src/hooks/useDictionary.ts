import { useState, useCallback } from "react";
import { collection, addDoc, query, where, getDocs, deleteDoc, serverTimestamp, orderBy, limit, doc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "./useAuth";
import { fetchWordDefinition } from "../services/dictionary";
import { translateWordAI } from "../services/aiService";
import { WordDefinition } from "../types";

export function useDictionary() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchWord = useCallback(async (word: string, lang: string = "Uzbek") => {
    setLoading(true);
    setError(null);
    try {
      const definition = await fetchWordDefinition(word);
      let aiData = null;
      
      // If we found a definition, also try to get AI translation if user is logged in
      aiData = await translateWordAI(word, lang);

      // Add to history if logged in
      if (user) {
        await addDoc(collection(db, "users", user.uid, "history"), {
          word,
          timestamp: serverTimestamp(),
        });
      }

      return { definition, aiData };
    } catch (err) {
      setError("Qidiruvda xatolik yuz berdi.");
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);

  const toggleFavorite = useCallback(async (word: string, definition: string) => {
    if (!user) return false;

    setLoading(true);
    try {
      const favoritesRef = collection(db, "users", user.uid, "favorites");
      const q = query(favoritesRef, where("word", "==", word));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        // Add to favorites
        await addDoc(favoritesRef, {
          word,
          definition,
          timestamp: serverTimestamp(),
        });
        return true;
      } else {
        // Remove from favorites
        const docToDelete = querySnapshot.docs[0];
        await deleteDoc(docToDelete.ref);
        return false;
      }
    } catch (err) {
      console.error(err);
      return false;
    } finally {
      setLoading(false);
    }
  }, [user]);

  const getFavorites = async () => {
    if (!user) return [];
    const favoritesRef = collection(db, "users", user.uid, "favorites");
    const q = query(favoritesRef, orderBy("timestamp", "desc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  };

  const getHistory = async (count: number = 20) => {
    if (!user) return [];
    const historyRef = collection(db, "users", user.uid, "history");
    const q = query(historyRef, orderBy("timestamp", "desc"), limit(count));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  };

  return { searchWord, toggleFavorite, getFavorites, getHistory, loading, error };
}
