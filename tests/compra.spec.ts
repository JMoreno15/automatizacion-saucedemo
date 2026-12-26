import { test, expect, Page, TestInfo } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { usuarioValido } from '../data/usuarios';
import { obtenerNombreAleatorio } from '../utils/api';
import { leerPdf } from '../utils/pdf';
import { Producto } from '../utils/productos';

const CARPETA = 'evidencias';

async function capturar(page: Page, info: TestInfo, nombre: string) {
  await info.attach(nombre, { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' });
}

async function guardarJson(info: TestInfo, nombre: string, datos: unknown) {
  const contenido = JSON.stringify(datos, null, 2);
  await writeFile(`${CARPETA}/${nombre}.json`, contenido);
  await info.attach(nombre, { body: contenido, contentType: 'application/json' });
}

const porNombre = (lista: Producto[]) => [...lista].sort((a, b) => a.nombre.localeCompare(b.nombre));

test('flujo completo de compra con validación del PDF', async ({ page, request }, info) => {
  await mkdir(CARPETA, { recursive: true });
  const login = new LoginPage(page);
  const inventario = new InventoryPage(page);
  const carrito = new CartPage(page);
  const checkout = new CheckoutPage(page);
  let productos: Producto[] = [];

  await test.step('Iniciar sesión', async () => {
    await login.abrir();
    await login.iniciarSesion(usuarioValido.usuario, usuarioValido.clave);
    await expect(page).toHaveURL(/inventory\.html/);
  });

  await test.step('Seleccionar productos al azar', async () => {
    productos = await inventario.agregarProductosAleatorios();
    expect(productos.length).toBeGreaterThan(1);
    await expect(inventario.contadorCarrito).toHaveText(String(productos.length));
    await guardarJson(info, 'productos-seleccionados', productos);
    await capturar(page, info, '1-productos');
  });

  await test.step('Validar carrito', async () => {
    await inventario.irAlCarrito();
    await expect(page).toHaveURL(/cart\.html/);
    await expect(carrito.items).toHaveCount(productos.length);
    expect(porNombre(await carrito.leerProductos())).toEqual(porNombre(productos));
    await capturar(page, info, '2-carrito');
  });

  await test.step('Ir a Checkout', async () => {
    await carrito.checkout();
    await expect(page).toHaveURL(/checkout-step-one\.html/);
    await expect(checkout.titulo).toHaveText('Checkout: Your Information');
  });

  const { nombre, apellido, evidencia } = await test.step('Consumir API', () => obtenerNombreAleatorio(request));
  await guardarJson(info, 'respuesta-api', evidencia);
  const comprador = { nombre, apellido, codigoPostal: String(100000 + Math.floor(Math.random() * 900000)) };

  await test.step('Diligenciar formulario', async () => {
    await checkout.diligenciar(comprador);
    await expect(checkout.nombre).toHaveValue(comprador.nombre);
    await expect(checkout.apellido).toHaveValue(comprador.apellido);
    await expect(checkout.codigoPostal).toHaveValue(comprador.codigoPostal);
    await capturar(page, info, '3-formulario');
    await checkout.continuar();
    await expect(page).toHaveURL(/checkout-step-two\.html/);
  });

  const totales = await test.step('Validar resumen y totales', async () => {
    await expect(carrito.items).toHaveCount(productos.length);
    expect(porNombre(await carrito.leerProductos())).toEqual(porNombre(productos));
    const t = await checkout.leerTotales();
    const suma = productos.reduce((s, p) => s + p.precio * p.cantidad, 0);
    expect(t.subtotal).toBeCloseTo(suma, 2);
    expect(t.total).toBeCloseTo(t.subtotal + t.impuesto, 2);
    await capturar(page, info, '4-resumen');
    return t;
  });

  await test.step('Finalizar compra', async () => {
    await checkout.finalizar();
    await expect(page).toHaveURL(/checkout-complete\.html/);
    await expect(checkout.mensajeFinal).toHaveText('Thank you for your order!');
    await capturar(page, info, '5-confirmacion');
  });

  await test.step('Descargar y validar PDF', async () => {
    const ruta = `${CARPETA}/comprobante.pdf`;
    const nombreArchivo = await checkout.descargarPdf(ruta);
    expect(nombreArchivo).toMatch(/^swag-labs-order-.*\.pdf$/);
    await info.attach('comprobante', { path: ruta, contentType: 'application/pdf' });

    const pdf = await leerPdf(ruta);
    expect(pdf.firma).toBe('%PDF-');
    expect(pdf.tamano).toBeGreaterThan(1000);
    await info.attach('texto-del-pdf', { body: pdf.texto, contentType: 'text/plain' });

    const esperados = [
      'Order Receipt',
      `${comprador.nombre} ${comprador.apellido}`,
      comprador.codigoPostal,
      ...productos.flatMap((p) => [p.nombre, `$${p.precio.toFixed(2)}`]),
      `$${totales.subtotal.toFixed(2)}`,
      `$${totales.impuesto.toFixed(2)}`,
      `$${totales.total.toFixed(2)}`,
    ];
    for (const dato of esperados) {
      expect.soft(pdf.texto, `el PDF debe incluir "${dato}"`).toContain(dato);
    }
  });
});
