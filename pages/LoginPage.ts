import { Locator, Page } from '@playwright/test';

export class LoginPage {
  readonly error: Locator;

  constructor(private readonly page: Page) {
    this.error = page.getByTestId('error');
  }

  async abrir() {
    await this.page.goto('/');
  }

  async iniciarSesion(usuario: string, clave: string) {
    await this.page.getByTestId('username').fill(usuario);
    await this.page.getByTestId('password').fill(clave);
    await this.page.getByTestId('login-button').click();
  }
}
