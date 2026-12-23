// Baut die Mail-Vorlagen für Supabase (seit 23.12.2026) nach supabase/mails/: bestaetigen.html, passwort.html, betreff.json.
//   node werkzeug/mail-vorlagen.mjs
// Sprache: beim Registrieren schickt js/konto.js `sprache` mit (user_metadata). Fehlt sie (alte App, alte Konten): Deutsch und Englisch.
// Das äußere {{ if .Data.sprache }} ist Pflicht: Ein Fehler in der Vorlage würde das Registrieren für alle verhindern.
// Je Sprache: [Überschrift, Text, Knopf, Fußzeile] für Bestätigen (b) und Passwort (p). Texte ohne HTML.
import { writeFileSync } from 'node:fs';
import { SPRACHEN } from '../js/sprache.js';

const M = {
  de: { b: ['Willkommen, Wikinger!', 'Du hast ein Konto für das Spiel Vikings: Unleashed Kingdom angelegt. Tippe auf den Knopf, um deine E-Mail-Adresse zu bestätigen.', 'E-Mail bestätigen', 'Du hast kein Konto angelegt? Dann kannst du diese Mail einfach löschen.'],
        p: ['Neues Passwort', 'Du möchtest ein neues Passwort für das Spiel Vikings: Unleashed Kingdom. Tippe auf den Knopf, um es festzulegen.', 'Passwort festlegen', 'Du hast das nicht angefordert? Dann lösche diese Mail, dein altes Passwort gilt weiter.'] },
  en: { b: ['Welcome, Viking!', 'You created an account for the game Vikings: Unleashed Kingdom. Tap the button to confirm your email address.', 'Confirm email', 'Did not create an account? Then you can simply delete this email.'],
        p: ['New password', 'You asked for a new password for the game Vikings: Unleashed Kingdom. Tap the button to set it.', 'Set password', 'Did not ask for this? Then delete this email, your old password still works.'] },
  es: { b: ['¡Te damos la bienvenida!', 'Has creado una cuenta para el juego Vikings: Unleashed Kingdom. Toca el botón para confirmar tu correo electrónico.', 'Confirmar correo', '¿No has creado ninguna cuenta? Entonces puedes borrar este correo.'],
        p: ['Nueva contraseña', 'Has pedido una nueva contraseña para el juego Vikings: Unleashed Kingdom. Toca el botón para elegirla.', 'Elegir contraseña', '¿No la has pedido? Borra este correo; tu contraseña actual sigue siendo válida.'] },
  fr: { b: ['Bienvenue chez les Vikings !', 'Tu as créé un compte pour le jeu Vikings: Unleashed Kingdom. Touche le bouton pour confirmer ton adresse e-mail.', 'Confirmer l’e-mail', 'Tu n’as pas créé de compte ? Tu peux simplement supprimer cet e-mail.'],
        p: ['Nouveau mot de passe', 'Tu as demandé un nouveau mot de passe pour le jeu Vikings: Unleashed Kingdom. Touche le bouton pour le choisir.', 'Choisir le mot de passe', 'Tu n’as rien demandé ? Supprime cet e-mail, ton ancien mot de passe reste valable.'] },
  it: { b: ['Ti diamo il benvenuto!', 'Hai creato un account per il gioco Vikings: Unleashed Kingdom. Tocca il pulsante per confermare il tuo indirizzo email.', 'Conferma email', 'Non hai creato un account? Allora puoi eliminare questa email.'],
        p: ['Nuova password', 'Hai chiesto una nuova password per il gioco Vikings: Unleashed Kingdom. Tocca il pulsante per impostarla.', 'Imposta password', 'Non l’hai chiesta tu? Elimina questa email, la vecchia password resta valida.'] },
  pt: { b: ['Boas-vindas, viking!', 'Você criou uma conta no jogo Vikings: Unleashed Kingdom. Toque no botão para confirmar seu e-mail.', 'Confirmar e-mail', 'Não criou uma conta? Então é só apagar este e-mail.'],
        p: ['Nova senha', 'Você pediu uma nova senha para o jogo Vikings: Unleashed Kingdom. Toque no botão para defini-la.', 'Definir senha', 'Não pediu isso? Apague este e-mail, sua senha antiga continua valendo.'] },
  nl: { b: ['Welkom, Viking!', 'Je hebt een account aangemaakt voor het spel Vikings: Unleashed Kingdom. Tik op de knop om je e-mailadres te bevestigen.', 'E-mail bevestigen', 'Geen account aangemaakt? Dan kun je deze e-mail gewoon verwijderen.'],
        p: ['Nieuw wachtwoord', 'Je hebt een nieuw wachtwoord aangevraagd voor het spel Vikings: Unleashed Kingdom. Tik op de knop om het in te stellen.', 'Wachtwoord instellen', 'Niet aangevraagd? Verwijder deze e-mail, je oude wachtwoord blijft geldig.'] },
  pl: { b: ['Witaj wśród wikingów!', 'Na ten adres założono konto w grze Vikings: Unleashed Kingdom. Stuknij przycisk, aby potwierdzić adres e-mail.', 'Potwierdź e-mail', 'To nie twoje konto? Po prostu usuń tę wiadomość.'],
        p: ['Nowe hasło', 'Otrzymaliśmy prośbę o nowe hasło do gry Vikings: Unleashed Kingdom. Stuknij przycisk, aby je ustawić.', 'Ustaw hasło', 'To nie twoja prośba? Usuń tę wiadomość, stare hasło nadal działa.'] },
  sv: { b: ['Välkommen, viking!', 'Du har skapat ett konto för spelet Vikings: Unleashed Kingdom. Tryck på knappen för att bekräfta din e-postadress.', 'Bekräfta e-post', 'Har du inte skapat något konto? Då kan du bara radera mejlet.'],
        p: ['Nytt lösenord', 'Du har bett om ett nytt lösenord för spelet Vikings: Unleashed Kingdom. Tryck på knappen för att välja det.', 'Välj lösenord', 'Var det inte du? Radera mejlet, ditt gamla lösenord gäller fortfarande.'] },
  tr: { b: ['Hoş geldin, Viking!', 'Vikings: Unleashed Kingdom oyunu için bir hesap oluşturdun. E-posta adresini onaylamak için düğmeye dokun.', 'E-postayı onayla', 'Hesap oluşturmadın mı? O zaman bu e-postayı silebilirsin.'],
        p: ['Yeni şifre', 'Vikings: Unleashed Kingdom oyunu için yeni bir şifre istedin. Şifreni belirlemek için düğmeye dokun.', 'Şifre belirle', 'Bunu sen istemedin mi? Bu e-postayı sil, eski şifren geçerli kalır.'] },
  ru: { b: ['Добро пожаловать, викинг!', 'На этот адрес создан аккаунт в игре Vikings: Unleashed Kingdom. Нажми на кнопку, чтобы подтвердить адрес почты.', 'Подтвердить почту', 'Это не твой аккаунт? Тогда просто удали это письмо.'],
        p: ['Новый пароль', 'Получен запрос на новый пароль для игры Vikings: Unleashed Kingdom. Нажми на кнопку, чтобы задать его.', 'Задать пароль', 'Это не твой запрос? Удали это письмо, старый пароль продолжит работать.'] },
  uk: { b: ['Ласкаво просимо, вікінгу!', 'На цю адресу створено акаунт у грі Vikings: Unleashed Kingdom. Натисни на кнопку, щоб підтвердити адресу пошти.', 'Підтвердити пошту', 'Це не твій акаунт? Тоді просто видали цей лист.'],
        p: ['Новий пароль', 'Отримано запит на новий пароль для гри Vikings: Unleashed Kingdom. Натисни на кнопку, щоб задати його.', 'Задати пароль', 'Це не твій запит? Видали цей лист, старий пароль і далі діє.'] },
  ar: { b: ['أهلًا بك بين الفايكنغ!', 'تم إنشاء حساب بهذا البريد في لعبة Vikings: Unleashed Kingdom. اضغط على الزر لتأكيد بريدك الإلكتروني.', 'تأكيد البريد', 'لم تنشئ حسابًا؟ يمكنك حذف هذه الرسالة ببساطة.'],
        p: ['كلمة مرور جديدة', 'وصلنا طلب كلمة مرور جديدة للعبة Vikings: Unleashed Kingdom. اضغط على الزر لتعيينها.', 'تعيين كلمة المرور', 'لم تطلب ذلك؟ احذف هذه الرسالة، وستبقى كلمة مرورك القديمة صالحة.'] },
  hi: { b: ['स्वागत है, वाइकिंग!', 'इस ईमेल से Vikings: Unleashed Kingdom गेम का खाता बनाया गया है। अपने ईमेल की पुष्टि के लिए बटन पर टैप करें।', 'ईमेल की पुष्टि करें', 'आपने खाता नहीं बनाया? तो यह ईमेल हटा दें।'],
        p: ['नया पासवर्ड', 'Vikings: Unleashed Kingdom गेम के लिए नया पासवर्ड माँगा गया है। इसे सेट करने के लिए बटन पर टैप करें।', 'पासवर्ड सेट करें', 'आपने यह नहीं माँगा? यह ईमेल हटा दें, आपका पुराना पासवर्ड चलता रहेगा।'] },
  id: { b: ['Selamat datang, Viking!', 'Kamu membuat akun untuk game Vikings: Unleashed Kingdom. Ketuk tombol untuk mengonfirmasi alamat emailmu.', 'Konfirmasi email', 'Tidak membuat akun? Hapus saja email ini.'],
        p: ['Kata sandi baru', 'Kamu meminta kata sandi baru untuk game Vikings: Unleashed Kingdom. Ketuk tombol untuk mengaturnya.', 'Atur kata sandi', 'Tidak memintanya? Hapus email ini, kata sandi lamamu tetap berlaku.'] },
  vi: { b: ['Chào mừng chiến binh Viking!', 'Bạn đã tạo tài khoản cho trò chơi Vikings: Unleashed Kingdom. Chạm vào nút để xác nhận địa chỉ email.', 'Xác nhận email', 'Bạn không tạo tài khoản? Hãy xóa email này.'],
        p: ['Mật khẩu mới', 'Bạn đã yêu cầu mật khẩu mới cho trò chơi Vikings: Unleashed Kingdom. Chạm vào nút để đặt mật khẩu.', 'Đặt mật khẩu', 'Bạn không yêu cầu? Hãy xóa email này, mật khẩu cũ vẫn dùng được.'] },
  th: { b: ['ยินดีต้อนรับ ชาวไวกิ้ง!', 'มีการสร้างบัญชีเกม Vikings: Unleashed Kingdom ด้วยอีเมลนี้ แตะปุ่มเพื่อยืนยันอีเมลของคุณ', 'ยืนยันอีเมล', 'คุณไม่ได้สร้างบัญชีใช่ไหม ลบอีเมลนี้ได้เลย'],
        p: ['รหัสผ่านใหม่', 'มีการขอรหัสผ่านใหม่สำหรับเกม Vikings: Unleashed Kingdom แตะปุ่มเพื่อตั้งรหัสผ่าน', 'ตั้งรหัสผ่าน', 'คุณไม่ได้ขอใช่ไหม ลบอีเมลนี้ได้เลย รหัสผ่านเดิมยังใช้ได้'] },
  ja: { b: ['ようこそ、ヴァイキング！', 'ゲーム「Vikings: Unleashed Kingdom」のアカウントが作成されました。ボタンをタップしてメールアドレスを確認してください。', 'メールを確認する', '心当たりがない場合は、このメールを削除してください。'],
        p: ['新しいパスワード', 'ゲーム「Vikings: Unleashed Kingdom」の新しいパスワードがリクエストされました。ボタンをタップして設定してください。', 'パスワードを設定', '心当たりがない場合は、このメールを削除してください。今のパスワードはそのまま使えます。'] },
  ko: { b: ['환영합니다, 바이킹!', '게임 Vikings: Unleashed Kingdom 계정이 만들어졌어요. 버튼을 눌러 이메일 주소를 확인해 주세요.', '이메일 확인', '계정을 만들지 않았다면 이 메일을 삭제하세요.'],
        p: ['새 비밀번호', '게임 Vikings: Unleashed Kingdom의 새 비밀번호를 요청하셨어요. 버튼을 눌러 설정하세요.', '비밀번호 설정', '요청하지 않았다면 이 메일을 삭제하세요. 기존 비밀번호는 그대로 쓸 수 있어요.'] },
  'zh-Hans': { b: ['欢迎你，维京人！', '你已为游戏 Vikings: Unleashed Kingdom 创建账号。请点击按钮确认你的邮箱地址。', '确认邮箱', '没有创建账号？直接删除这封邮件即可。'],
        p: ['新密码', '你请求为游戏 Vikings: Unleashed Kingdom 设置新密码。请点击按钮进行设置。', '设置密码', '不是你本人操作？删除这封邮件即可，旧密码仍然有效。'] },
  'zh-Hant': { b: ['歡迎你，維京人！', '你已為遊戲 Vikings: Unleashed Kingdom 建立帳號。請點擊按鈕確認你的電子郵件地址。', '確認電子郵件', '沒有建立帳號？直接刪除這封郵件即可。'],
        p: ['新密碼', '你要求為遊戲 Vikings: Unleashed Kingdom 設定新密碼。請點擊按鈕進行設定。', '設定密碼', '不是你本人操作？刪除這封郵件即可，舊密碼仍然有效。'] },
};
export const BETREFF = {
  b: 'Vikings: Unleashed Kingdom – E-Mail bestätigen / Confirm email',
  p: 'Vikings: Unleashed Kingdom – Neues Passwort / New password',
};
const fehlt = Object.keys(SPRACHEN).filter(s => !M[s]?.b?.every(Boolean) || !M[s]?.p?.every(Boolean) || M[s].b.length !== 4 || M[s].p.length !== 4);
if (fehlt.length) throw new Error('Mail-Texte fehlen: ' + fehlt.join(', '));

const block = (s, art, kind) => {
  const [titel, text, , fuss] = M[s][kind], knopf = M[s][kind][2];
  const adresse = `https://konto.wellapps.app/b?token={{ .TokenHash }}&amp;type=${art}&amp;redirect_to={{ .RedirectTo }}`;
  return `<div lang="${s}"${s === 'ar' ? ' dir="rtl"' : ''}><h1 style="font-size:22px;margin:0 0 12px;color:#3a2413">${titel}</h1>`
    + `<p style="font-size:16px;line-height:1.5;margin:0 0 20px">${text}</p>`
    + `<p style="margin:0 0 20px"><a href="${adresse}" style="display:inline-block;background:#8a2b1c;color:#ffffff;font-size:17px;font-weight:bold;text-decoration:none;padding:13px 24px;border-radius:8px">${knopf}</a></p>`
    + `<p style="font-size:13px;line-height:1.5;color:#6b5a48;margin:0">${fuss}</p></div>`;
};
export function vorlage(kind) {
  const art = kind === 'b' ? 'signup' : 'recovery', trenner = '<hr style="border:0;border-top:1px solid #d8c7ab;margin:26px 0">';
  const beide = block('de', art, kind) + trenner + block('en', art, kind);
  const wahl = Object.keys(SPRACHEN).map((s, i) => `{{ ${i ? 'else if' : 'if'} eq (printf "%v" .Data.sprache) "${s}" }}${block(s, art, kind)}`).join('\n');
  return `<div style="background:#f4ead7;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:#2c1d10"><div style="max-width:480px;margin:0 auto;background:#fffaf0;border:1px solid #d8c7ab;border-radius:12px;padding:26px 22px">\n`
    + `{{ if .Data.sprache }}${wahl}\n{{ else }}${beide}{{ end }}\n{{ else }}${beide}{{ end }}\n`
    + `<p style="font-size:13px;color:#6b5a48;margin:24px 0 0">Vikings: Unleashed Kingdom · wellapps.app</p></div></div>\n`;
}
if (process.argv[1]?.endsWith('mail-vorlagen.mjs')) {
  const ort = new URL('../supabase/mails/', import.meta.url);
  writeFileSync(new URL('bestaetigen.html', ort), vorlage('b')); writeFileSync(new URL('passwort.html', ort), vorlage('p'));
  writeFileSync(new URL('betreff.json', ort), JSON.stringify({ bestaetigen: BETREFF.b, passwort: BETREFF.p }, null, 1) + '\n');
  console.log('Vorlagen geschrieben:', vorlage('b').length, 'und', vorlage('p').length, 'Zeichen');
}
