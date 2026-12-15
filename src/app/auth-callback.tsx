import { Redirect } from 'expo-router';

/** Apple/Google send people back here after signing in; the sign-in itself is finished elsewhere. */
export default function AuthCallback() {
  return <Redirect href="/" />;
}
