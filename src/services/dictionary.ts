import { WordDefinition } from "../types";

const DICTIONARY_API_BASE = "https://api.dictionaryapi.dev/api/v2/entries/en";

export async function fetchWordDefinition(word: string): Promise<WordDefinition | null> {
  try {
    const response = await fetch(`${DICTIONARY_API_BASE}/${word}`);
    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error(`Dictionary API error: ${response.statusText}`);
    }
    const data = await response.json();
    return data[0];
  } catch (error) {
    console.error("Error fetching word definition:", error);
    return null;
  }
}

export async function getDailyWord(): Promise<{ word: string; definition: string }> {
  // A simple list for now, could be expanded or AI generated
  const dailyWords = [
    { word: "Resilience", definition: "Qiynchiliklardan so'ng tezda tiklanish qobiliyati." },
    { word: "Ephemeral", definition: "Juda qisqa vaqt davom etadigan." },
    { word: "Serendipity", definition: "Kutilmagan baxtli tasodif." },
    { word: "Eloquence", definition: "Nutqning go'zalligi va ta'sirchanligi." },
    { word: "Luminous", definition: "Yorug'lik tarqatadigan, porloq." },
  ];
  const today = new Date().getDate();
  return dailyWords[today % dailyWords.length];
}
