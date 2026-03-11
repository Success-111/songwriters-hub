import { Redirect } from 'expo-router';

// This root index immediately redirects.
// The auth guard in _layout.tsx handles where to send the user.
export default function Index() {
  return <Redirect href="/auth/login" />;
}
