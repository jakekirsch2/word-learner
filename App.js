import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import HomeScreen from './src/screens/HomeScreen';
import { setupDailyReminder } from './src/services/notificationService';

export default function App() {
  useEffect(() => {
    setupDailyReminder();
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <HomeScreen />
    </>
  );
}
