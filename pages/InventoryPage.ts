import { expect, Locator, Page } from '@playwright/test';
import { elegirAlAzar, leerNombreYPrecio, Producto } from '../utils/productos';

export class InventoryPage {
  readonly items: Locator;
  readonly contadorCarrito: Locator;

  constructor(private readonly page: Page) {
    this.items = page.getByTestId('inventory-item');
    this.contadorCarrito = page.getByTestId('shopping-cart-badge');
  }

  /** Agrega entre 2 y 4 productos al azar y devuelve su información. */
  async agregarProductosAleatorios(): Promise<Producto[]> {
    await expect(this.items.first()).toBeVisible();
    const total = await this.items.count();
    expect(total).toBeGreaterThan(1);

    const cuantos = 2 + Math.floor(Math.random() * 3);
    const indices = elegirAlAzar([...Array(total).keys()], Math.min(cuantos, total));

    const seleccionados: Producto[] = [];
    for (const i of indices) {
      const item = this.items.nth(i);
      seleccionados.push({ ...(await leerNombreYPrecio(item)), cantidad: 1 });
      await item.getByRole('button', { name: 'Add to cart' }).click();
      await expect(item.getByRole('button', { name: 'Remove' })).toBeVisible();
    }
    return seleccionados;
  }

  async irAlCarrito() {
    await this.page.getByTestId('shopping-cart-link').click();
  }
}
