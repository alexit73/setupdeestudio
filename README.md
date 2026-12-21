# setup.de estudio

Web de nicho sobre **escritorios de estudio baratos para habitaciones pequeñas**. Incluye un configurador que dibuja tu escritorio a escala según tu presupuesto y el hueco que tienes, y te da la lista de compra.

**Web publicada:** [setupdeestudio.es](https://setupdeestudio.es)

Proyecto de la asignatura **Diseño de Interfaces Web** del ciclo de Desarrollo de Aplicaciones Web (CPIFP Bajo Aragón, curso 2026-2027).

---

## Qué hace

- **Configurador de setup:** eliges presupuesto (300, 500 u 800 €), ancho del hueco (70–160 cm) y si estudias informática. La web:
  - muestra un escritorio 3D interactivo con WebGL y un plano superior a escala (1 unidad SVG = 1 cm);
  - genera la lista de compra con precios orientativos y el total;
  - te indica el espacio disponible, el margen o exceso de presupuesto y los accesorios no incluidos; permite cambiar productos, restaurar la selección y compartirla mediante un enlace.
- **Comparativas** de sillas, escritorios, flexos, monitores, teclados y soportes para portátil, con enlaces de afiliado de Amazon.
- **Guías** para montar y organizar un sitio de estudio.
- **Catálogo** de 23 productos con búsqueda de texto, filtros y ordenación combinables.

## Tecnologías

- HTML5 semántico
- CSS3 con variables propias, sobre **Bootstrap 5.3**
- JavaScript sin frameworks: WebGL nativo, SVG generado en el navegador y filtrado de productos
- Tipografía Inter alojada localmente (SIL Open Font License)
- Alojamiento en **Netlify**, con despliegue automático desde este repositorio
- **Google Analytics 4** y **Google Search Console**

## Estructura

```
├── index.html        Portada con el configurador
├── productos.html    Catálogo y filtros
├── sillas.html       Comparativa de sillas de escritorio (y otras categorías/guías)
├── legal.html        Aviso legal, privacidad y cookies
├── css/
│   └── styles.css    Estilos propios (tokens de color, tipografía, componentes)
├── js/
│   ├── main.js       Configurador, estado compartido, plano y lista de compra
│   ├── desk3d.js     Visor WebGL nativo
│   ├── productos.js  Búsqueda, filtros y ordenación
│   └── cookies.js    Banner de cookies y carga de analítica
├── img/setups/        Miniaturas 3D WebP prerenderizadas
├── sitemap.xml
└── robots.txt
```

## Diseño

- **Concepto:** un escritorio tridimensional, cálido y proporcionado, con plano superior para medir.
- **Colores:** fondo crema `#FAF7F2`, tinta `#1C1917`, roble `#D8B48B`, verde azulado `#0F766E` y naranja oscuro `#A64908` para acciones.
- **Tipografía:** Inter en toda la web.
- **Accesibilidad:** foco visible con teclado, enlace para saltar al contenido, estados anunciados con `aria-live`, controles de teclado y respeto de `prefers-reduced-motion`. El cumplimiento integral de WCAG requiere pruebas adicionales.
- **Responsive:** adaptación a pantallas estrechas y escritorio; pendiente de comprobar en dispositivos reales.

## Cookies y analítica

- Google Analytics y Microsoft Clarity **solo se cargan si el usuario acepta** las cookies. "Rechazar" y "Aceptar" están al mismo nivel.
- La elección se guarda en `localStorage` y se puede cambiar desde "Configurar cookies", en el pie de página.
- Cada clic en un enlace de Amazon se registra como evento `clic_afiliado`, con el nombre del producto y la página.

## Cómo añadir o cambiar productos

**En el configurador** (`js/main.js`), cada producto del objeto `kits` tiene esta forma:

```js
chair: {
  name: 'Silla SONGMICS OBN041L01',
  detail: 'Lumbar adaptable y reposacabezas.',
  price: [70, 80],                          // rango en euros
  url: 'https://link.amazon/...'            // enlace de afiliado
}
```

**En las comparativas**, los enlaces de afiliado llevan siempre:

```html
<a href="https://link.amazon/..." rel="sponsored nofollow noopener" target="_blank">Ver precio</a>
```

## Prueba local

Desde la carpeta del proyecto:

```bash
python3 -m http.server 8000
```

Abrir http://localhost:8000/. Se conserva Bootstrap 5.3.3 por CDN. No se necesita un paso de compilación.

## Despliegue

Cada `push` a la rama `main` se publica automáticamente en Netlify. No hay paso de compilación: es una web estática.

Cada despliegue gasta créditos del plan gratuito de Netlify, así que es mejor agrupar varios cambios en un solo `push`.

## Fases del proyecto

- [x] **Fase 1. Nicho:** palabras clave, competencia, producto y dominio
- [x] **Fase 2. MVP:** diseño y código, despliegue y legal, Search Console y analítica
- [ ] **Fase 3. Contenido:** publicar comparativas y guías, difusión, informes mensuales
- [ ] **Fase 4. Optimización:** hipótesis y tests, CRO y mapas de calor, Core Web Vitals
- [ ] **Fase 5. Cierre:** informe final, defensa con datos y destino de la web

## Aviso de afiliación

Como Afiliado de Amazon, obtengo ingresos por las compras adscritas que cumplen los requisitos aplicables.

## Autor

**Alejandro Gracia**, estudiante de 1.º de Desarrollo de Aplicaciones Web.
