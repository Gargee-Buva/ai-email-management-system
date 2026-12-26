import { useState, useEffect, useRef } from 'react';
import { fetchAutocomplete } from '../services/api';

export const useAutocomplete = (input: string) => {
  const [suggestion, setSuggestion] = useState('');
  const debounceTimer = useRef<number | null>(null);

  useEffect(() => {
    // Clear any existing timer when the input changes
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    const trimmedInput = input.trim();
    
    // Only fetch suggestions if the input is a reasonable length
    if (trimmedInput.length > 10) {
      // Set a new timer
      debounceTimer.current = window.setTimeout(async () => {

        console.log('✅ 1. useAutocomplete: Debounce timer fired. Fetching suggestion for:', input);

        const response = await fetchAutocomplete(input);

        console.log('✅ 2. useAutocomplete: Received response from API:', response);
        
        // Don't show a suggestion if it's just a space or is shorter than the original input
        if (response.suggestion && response.suggestion.trim().length > 0) {
          // A safety check to ensure we don't suggest something we already have.
          if (!input.endsWith(response.suggestion)) {
            setSuggestion(response.suggestion);
          }
        } else {
          setSuggestion('');
        }
      }, 300); // 500ms debounce delay
    } else {
      // If input is too short, clear any existing suggestion
      setSuggestion('');
    }
    
    // Cleanup function to clear the timer when the component unmounts
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [input]); // This effect re-runs every time the 'input' string changes

  const clearSuggestion = () => {
    setSuggestion('');
  };
  
  // Return the suggestion and a function to clear it
  return { suggestion, clearSuggestion };
};