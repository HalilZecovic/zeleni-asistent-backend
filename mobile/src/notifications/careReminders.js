import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as SecureStore from 'expo-secure-store';

const reminderKey = (plantId) => `plant-reminder:${plantId}`;

export async function scheduleWateringReminder(plant) {
  if (Platform.OS === 'web') {
    throw new Error('Podsjetnik koristi notifikacije telefona i nije dostupan u web pregledu.');
  }

  const permission = await Notifications.requestPermissionsAsync();
  if (!permission.granted) {
    throw new Error('Dozvoli obavještenja u podešavanjima telefona da bi podsjetnik radio.');
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('plant-care-reminders', {
      name: 'Podsjetnici za biljke',
      importance: Notifications.AndroidImportance.DEFAULT
    });
  }

  const key = reminderKey(plant.id);
  const previousId = await SecureStore.getItemAsync(key);
  if (previousId) await Notifications.cancelScheduledNotificationAsync(previousId);

  const scheduledFor = new Date();
  scheduledFor.setDate(scheduledFor.getDate() + plant.reminderDays);
  scheduledFor.setHours(9, 0, 0, 0);
  if (scheduledFor <= new Date()) scheduledFor.setDate(scheduledFor.getDate() + 1);

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Vrijeme je da provjeriš biljku 🌱',
      body: `Provjeri da li je ${plant.nickname} spremna za zalivanje.`,
      data: { plantId: plant.id }
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: scheduledFor,
      channelId: 'plant-care-reminders'
    }
  });
  await SecureStore.setItemAsync(key, notificationId);
  return scheduledFor;
}
