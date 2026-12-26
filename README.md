# Automatización del flujo de compra: Sauce Demo

Playwright + TypeScript sobre <https://www.saucedemo.com>.

## Requisitos
- Node.js 20 o superior
- Visual Studio Code (opcional: extensión "Playwright Test for VSCode")
- Internet (saucedemo.com y randomuser.me)

## Instalación y ejecución
```bash
npm ci
npx playwright install chromium
npm test              # todos los escenarios
npm run test:headed   # viendo el navegador
npm run report        # abre el reporte HTML
```

## Estructura
| Carpeta | Contenido |
|---|---|
| `tests/` | Escenarios de login y compra |
| `pages/` | Page Objects reutilizables |
| `utils/` | Consumo de API, lectura de PDF, datos de productos |
| `data/` | Usuarios válidos e inválidos |
| `evidencias/` | Se genera al ejecutar: reporte HTML, PDF, productos y respuesta de la API |

## Validaciones por etapa
- **Login:** URL, título y catálogo; en excepciones, mensaje de error y que no se ingrese.
- **Productos:** de 2 a 4 al azar; contador del carrito.
- **Carrito y resumen:** nombre, precio y cantidad contra lo guardado; subtotal y total.
- **API:** estado 200 y presencia de `name.first` y `name.last`.
- **Formulario y compra:** valores aceptados, sin errores, mensaje de confirmación.
- **PDF:** descarga, firma `%PDF-`, tamaño, comprador, productos, precios y totales.

## Decisiones
La API se consulta con `?nat=us,gb,es` para obtener nombres en alfabeto latino, que el PDF puede mostrar.
