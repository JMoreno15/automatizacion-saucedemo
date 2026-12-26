import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { casosInvalidos, usuarioValido } from '../data/usuarios';

test.describe('Inicio de sesión', () => {
  test('exitoso con credenciales válidas', async ({ page }) => {
    const login = new LoginPage(page);
    await login.abrir();
    await login.iniciarSesion(usuarioValido.usuario, usuarioValido.clave);

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(page.getByTestId('title')).toHaveText('Products');
    await expect(page.getByTestId('inventory-item').first()).toBeVisible();
  });

  for (const { caso, usuario, clave, error } of casosInvalidos) {
    test(`excepción: ${caso}`, async ({ page }) => {
      const login = new LoginPage(page);
      await login.abrir();
      await login.iniciarSesion(usuario, clave);

      await expect(login.error).toContainText(error);
      await expect(page).not.toHaveURL(/inventory\.html/);
    });
  }
});
