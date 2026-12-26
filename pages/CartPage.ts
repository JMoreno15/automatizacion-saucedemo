import { Locator, Page } from '@playwright/test';
import { leerNombreYPrecio, Producto } from '../utils/productos';

export class CartPage {
  readonly items: Locator;

  constructor(private readonly page: Page) {
    this.items = page.getByTestId('inventory-item');
  }

  async leerProductos(): Promise<Producto[]> {
    const productos: Producto[] = [];
    for (const item of await this.items.all()) {
      productos.push({
        ...(await leerNombreYPrecio(item)),
        cantidad: Number(await item.getByTestId('item-quantity').innerText()),
      });
    }
    return productos;
  }

  async checkout() {
    await this.page.getByTestId('checkout').click();
  }
}
