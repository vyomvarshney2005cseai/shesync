// Pop-ups (Alert on phones, alert/confirm on the website) don't go through
// JSX, so their text is translated here, once, for the whole app.
import { Alert, Platform, type AlertButton } from 'react-native';
import { tr } from './translate';

const trBlock = (s: string) => s.split('\n\n').map((part) => tr(part)).join('\n\n');

let done = false;
export function translateAlerts() {
  if (done) return;
  done = true;
  const alert = Alert.alert.bind(Alert);
  Alert.alert = (title: string, message?: string, buttons?: AlertButton[], options?: Parameters<typeof Alert.alert>[3]) =>
    alert(tr(title), message ? trBlock(message) : message, buttons?.map((b) => (b.text ? { ...b, text: tr(b.text) } : b)), options);
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const wAlert = window.alert.bind(window);
    const wConfirm = window.confirm.bind(window);
    window.alert = (m?: unknown) => wAlert(typeof m === 'string' ? trBlock(m) : m);
    window.confirm = (m?: string) => wConfirm(typeof m === 'string' ? trBlock(m) : m);
  }
}
