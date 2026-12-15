// Für funktion.test.sh: Test-Kette (Apple) und Test-Dienstkonto (Google) anlegen; gibt den Pfad der Daten aus.
import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
import { kette, dir } from './kauf-kette.mjs';
const k = kette('f'), { privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const daten = { wurzel: k.wurzel, x5c: k.x5c, blatt: k.key.export({ type: 'pkcs8', format: 'pem' }), api: 'http://localhost:8799',
  konto: { client_email: 'pruefung@test.iam', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }), token_uri: 'http://localhost:8799/token' } };
const datei = path.join(dir, 'kauf.json'); fs.writeFileSync(datei, JSON.stringify(daten)); console.log(datei);
