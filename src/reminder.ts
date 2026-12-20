import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false,
  }),
});

const ID = 'relais-rappel-annuel';

// Reprogramme le rappel à un an de la dernière mise à jour du dossier.
export async function scheduleYearlyReminder(): Promise<boolean> {
  const perm = await Notifications.requestPermissionsAsync();
  if (!perm.granted) return false;
  await Notifications.cancelScheduledNotificationAsync(ID).catch(() => {});
  const date = new Date();
  date.setFullYear(date.getFullYear() + 1);
  await Notifications.scheduleNotificationAsync({
    identifier: ID,
    content: { title: 'Relais', body: 'Un an déjà : prenez 5 minutes pour mettre votre dossier à jour.' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date },
  });
  return true;
}
