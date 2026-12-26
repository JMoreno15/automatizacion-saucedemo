import { Locator, Page } from '@playwright/test';
import { aNumero } from '../utils/productos';

export interface DatosComprador {
  nombre: string;
  apellido: string;
  codigoPostal: string;
}

export class CheckoutPage {
  readonly titulo: Locator;
  readonly nombre: Locator;
  readonly apellido: Locator;
  readonly codigoPostal: Locator;
  readonly error: Locator;
  readonly mensajeFinal: Locator;

  constructor(private readonly page: Page) {
    this.titulo = page.getByTestId('title');
    this.nombre = page.getByTestId('firstName');
    this.apellido = page.getByTestId('lastName');
    this.codigoPostal = page.getByTestId('postalCode');
    this.error = page.getByTestId('error');
    this.mensajeFinal = page.getByTestId('complete-header');
  }

  async diligenciar(datos: DatosComprador) {
    await this.nombre.fill(datos.nombre);
    await this.apellido.fill(datos.apellido);
    await this.codigoPostal.fill(datos.codigoPostal);
  }

  async continuar() {
    await this.page.getByTestId('continue').click();
  }

  async leerTotales() {
    const leer = async (id: string) => aNumero((await this.page.getByTestId(id).innerText()).split('$')[1]);
    return {
      subtotal: await leer('subtotal-label'),
      impuesto: await leer('tax-label'),
      total: await leer('total-label'),
    };
  }

  async finalizar() {
    await this.page.getByTestId('finish').click();
  }

  async descargarPdf(destino: string) {
    const [descarga] = await Promise.all([
      this.page.waitForEvent('download'),
      this.page.getByTestId('generate-pdf-order').click(),
    ]);
    await descarga.saveAs(destino);
    return descarga.suggestedFilename();
  }
}
