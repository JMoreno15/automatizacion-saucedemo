// Credenciales públicas de demostración que muestra la propia página de login.
export const usuarioValido = { usuario: 'standard_user', clave: 'secret_sauce' };

const noCoincide = 'Username and password do not match any user in this service';

export const casosInvalidos = [
  { caso: 'contraseña incorrecta', usuario: 'standard_user', clave: 'clave_mala', error: noCoincide },
  { caso: 'usuario inexistente', usuario: 'no_existe', clave: 'secret_sauce', error: noCoincide },
  { caso: 'usuario bloqueado', usuario: 'locked_out_user', clave: 'secret_sauce', error: 'Sorry, this user has been locked out.' },
  { caso: 'campos vacíos', usuario: '', clave: '', error: 'Username is required' },
];
