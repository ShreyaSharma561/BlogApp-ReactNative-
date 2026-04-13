import { Stack } from 'expo-router';
import NavBar from './NavBar'; // Ensure the capital 'B' matches your filename

export default function Layout() {
  return (
    <>
      <NavBar />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" /> 
        <Stack.Screen name="Login" />
        <Stack.Screen name="Signup" />
        <Stack.Screen name="Dashboard" />
      </Stack>
    </>
  );
}