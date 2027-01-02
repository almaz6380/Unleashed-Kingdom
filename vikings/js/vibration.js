// Vibration bei großen Treffern und Fähigkeiten (seit 2.1.). In der App über den Baustein @capacitor/haptics (iPhone kennt
// navigator.vibrate nicht), sonst über den Browser. Abschaltbar in den Einstellungen (localStorage `vk_vibration`, '1'/'0', Vorgabe an).
const lies = () => { try { return localStorage.getItem('vk_vibration'); } catch (_) { return null; } };
let an = lies() !== '0';
const baustein = () => window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins?.Haptics : null;
export const vibrationAn = () => an;
export function setzeVibration(wert) { an = !!wert; try { localStorage.setItem('vk_vibration', an ? '1' : '0'); } catch (_) {} if (an) vibriere(40); }
// gibt es hier überhaupt Vibration? (sonst zeigen die Einstellungen den Schalter nicht)
export const vibrationMoeglich = () => !!baustein() || typeof navigator.vibrate === 'function';
// muster: Dauer in ms oder [an, Pause, an, …] wie bei navigator.vibrate
export function vibriere(muster) {
  if (!an) return;
  try {
    const h = baustein();
    if (h) { const l = [].concat(muster); let t = 0; l.forEach((ms, i) => { if (i % 2 === 0) setTimeout(() => { try { h.vibrate({ duration: ms }); } catch (_) {} }, t); t += ms; }); }   // nie awaiten: der Baustein ist ein Proxy
    else if (navigator.vibrate) navigator.vibrate(muster);
  } catch (_) {}
}
