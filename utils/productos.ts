import { Locator } from '@playwright/test';

export interface Producto {
  nombre: string;
  precio: number;
  cantidad: number;
}

export const aNumero = (texto: string) => Number(texto.replace(/[^0-9.]/g, ''));

export async function leerNombreYPrecio(item: Locator) {
  return {
    nombre: (await item.getByTestId('inventory-item-name').innerText()).trim(),
    precio: aNumero(await item.getByTestId('inventory-item-price').innerText()),
  };
}

/** Mezcla (Fisher-Yates) y toma n elementos sin repetir. */
export function elegirAlAzar<T>(lista: T[], n: number): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia.slice(0, n);
}
