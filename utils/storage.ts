
/**
 * Safe localStorage utility to handle JSON parsing and errors.
 */
export const storage = {
  save: (key: string, value: any) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error saving to localStorage: ${key}`, error);
    }
  },
  
  load: <T>(key: string, defaultValue: T): T => {
    try {
      const saved = localStorage.getItem(key);
      if (saved === null) return defaultValue;
      return JSON.parse(saved) as T;
    } catch (error) {
      console.error(`Error loading from localStorage: ${key}`, error);
      return defaultValue;
    }
  }
};
