import { APIRequestContext, expect } from '@playwright/test';

// Se limita la nacionalidad para recibir nombres en alfabeto latino:
// el PDF de la tienda usa una fuente que no dibuja cirílico, árabe, etc.
const URL_API = process.env.API_URL ?? 'https://randomuser.me/api/?nat=us,gb,es';

export async function obtenerNombreAleatorio(request: APIRequestContext) {
  let cuerpo: any;
  let estado = 0;

  // Reintenta porque es un servicio público que a veces falla.
  await expect(async () => {
    const respuesta = await request.get(URL_API, { timeout: 10_000 });
    estado = respuesta.status();
    expect(estado, 'estado HTTP de la API').toBe(200);
    cuerpo = await respuesta.json();
  }).toPass({ timeout: 30_000, intervals: [1_000, 2_000, 5_000] });

  const { first, last } = cuerpo?.results?.[0]?.name ?? {};
  expect(first, 'name.first').toBeTruthy();
  expect(last, 'name.last').toBeTruthy();

  return { nombre: first as string, apellido: last as string, evidencia: { url: URL_API, estado, cuerpo } };
}
