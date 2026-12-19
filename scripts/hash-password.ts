// Genera el valor para ADMIN_PASSWORD_HASH.
// Uso: npm run hash-password -- "la-contraseña"
import { hashPassword } from "../src/lib/password";

const pwd = process.argv[2];
if (!pwd || pwd.length < 8) {
  console.error('Uso: npm run hash-password -- "contraseña de mínimo 8 caracteres"');
  process.exit(1);
}
console.log(hashPassword(pwd));
