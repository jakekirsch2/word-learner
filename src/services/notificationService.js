import * as Notifications from 'expo-notifications';

// Configure foreground notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldShowAlert: true,
    shouldSetBadge: false,
  }),
});

export async function setupDailyReminder() {
  // Request permissions
  const { status } = await Notifications.requestPermissionsAsync({
    ios: {
      allowAlert: true,
      allowBadge: true,
      allowSound: true,
    },
  });

  if (status !== 'granted') {
    console.log('Notification permission denied');
    return false;
  }

  // Cancel existing reminder to avoid duplicates
  await Notifications.cancelScheduledNotificationAsync('daily-word-reminder');

  // Schedule daily notification at 12 PM
  await Notifications.scheduleNotificationAsync({
    identifier: 'daily-word-reminder',
    content: {
      title: 'Daily Word Learner',
      body: 'Time to practice your words!',
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 12,
      minute: 0,
      repeats: true,
    },
  });

  return true;
}
