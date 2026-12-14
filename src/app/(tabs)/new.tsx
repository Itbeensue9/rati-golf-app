import { Redirect } from 'expo-router';

// Placeholder for the centre "+" button in the tab bar. Tapping it opens
// "Ask a question" instead of this screen, so this only catches direct links.
export default function NewPlaceholder() {
  return <Redirect href="/ask" />;
}
