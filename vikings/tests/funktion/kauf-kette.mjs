// Hilfe für die Kauf-Prüfungen: eine Zertifikatskette wie bei Apple (Test-Wurzel P-384, Zwischenstelle mit
// 1.2.840.113635.100.6.2.1, Blatt P-256 mit …6.11.1) und JWS damit signieren. Braucht openssl.
import fs from 'fs'; import os from 'os'; import path from 'path'; import { execFileSync } from 'child_process'; import crypto from 'crypto';
export const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kauf-'));
const o = (...a) => execFileSync('openssl', a, { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'] });
const b64u = b => Buffer.from(b).toString('base64url');
export function kette(name, { blattOid = true } = {}) {
  const p = s => name + '-' + s;
  fs.writeFileSync(path.join(dir, 'ext.cnf'), `[zw]\nbasicConstraints=critical,CA:TRUE\n1.2.840.113635.100.6.2.1=DER:05:00\n[blatt]\nbasicConstraints=CA:FALSE\n${blattOid ? '1.2.840.113635.100.6.11.1=DER:05:00\n' : ''}`);
  o('ecparam', '-name', 'secp384r1', '-genkey', '-noout', '-out', p('wurzel.key'));
  o('req', '-x509', '-new', '-key', p('wurzel.key'), '-subj', '/CN=Test Root', '-days', '3650', '-sha384', '-outform', 'DER', '-out', p('wurzel.der'));
  o('ecparam', '-name', 'secp384r1', '-genkey', '-noout', '-out', p('zw.key'));
  o('req', '-new', '-key', p('zw.key'), '-subj', '/CN=Test WWDR', '-out', p('zw.csr'));
  o('x509', '-req', '-in', p('zw.csr'), '-CA', p('wurzel.der'), '-CAform', 'DER', '-CAkey', p('wurzel.key'), '-days', '3650', '-sha384', '-extfile', 'ext.cnf', '-extensions', 'zw', '-set_serial', '2', '-outform', 'DER', '-out', p('zw.der'));
  o('ecparam', '-name', 'prime256v1', '-genkey', '-noout', '-out', p('blatt.key'));
  o('req', '-new', '-key', p('blatt.key'), '-subj', '/CN=Test Leaf', '-out', p('blatt.csr'));
  o('x509', '-req', '-in', p('blatt.csr'), '-CA', p('zw.der'), '-CAform', 'DER', '-CAkey', p('zw.key'), '-days', '365', '-sha384', '-extfile', 'ext.cnf', '-extensions', 'blatt', '-set_serial', '3', '-outform', 'DER', '-out', p('blatt.der'));
  const der = s => fs.readFileSync(path.join(dir, p(s)));
  return { x5c: ['blatt.der', 'zw.der', 'wurzel.der'].map(s => der(s).toString('base64')), wurzel: crypto.createHash('sha256').update(der('wurzel.der')).digest('hex'),
    key: crypto.createPrivateKey(fs.readFileSync(path.join(dir, p('blatt.key')))) };
}
export const jws = (k, daten, key = k.key) => { const kopf = b64u(JSON.stringify({ alg: 'ES256', x5c: k.x5c })), inhalt = b64u(JSON.stringify(daten));
  return kopf + '.' + inhalt + '.' + b64u(crypto.sign('sha256', Buffer.from(kopf + '.' + inhalt), { key, dsaEncoding: 'ieee-p1363' })); };

export const aufraeumen = () => fs.rmSync(dir, { recursive: true, force: true });
