# setup.de estudio

Web de nicho sobre **escritorios de estudio baratos para habitaciones pequeñas**. Incluye un configurador que dibuja tu escritorio a escala según tu presupuesto y el hueco que tienes, y te da la lista de compra.

🔗 **Web publicada:** [setupdeestudio.es](https://setupdeestudio.es)

Proyecto de la asignatura **Diseño de Interfaces Web** del ciclo de Desarrollo de Aplicaciones Web (CPIFP Bajo Aragón, curso 2026-2027).

---

## Qué hace

- **Configurador de setup:** eliges presupuesto (300, 500 u 800 €), ancho del hueco (60–160 cm) y si estudias informática. La web:
  - dibuja el escritorio visto desde arriba, a escala (1 unidad SVG = 1 cm), con mesa, monitor o portátil, teclado, flexo y silla;
  - genera la lista de compra con precios orientativos y el total;
  - te dice cuánto espacio y dinero te sobra.
- **Comparativas** por categoría, con enlaces de afiliado de Amazon. Ya publicada: sillas de escritorio.
- **Guías** para montar y organizar un sitio de estudio (en preparación).

## Tecnologías

- HTML5 semántico
- CSS3 con variables propias, sobre **Bootstrap 5.3**
- JavaScript sin frameworks: SVG generado en el navegador
- Tipografía [Geist](https://fonts.google.com/specimen/Geist) (Google Fonts)
- Alojamiento en **Netlify**, con despliegue automático desde este repositorio
- **Google Analytics 4** y **Google Search Console**

## Estructura

```
├── index.html        Portada con el configurador
├── sillas.html       Comparativa de sillas de escritorio
├── legal.html        Aviso legal, privacidad y cookies
├── css/
│   └── styles.css    Estilos propios (tokens de color, tipografía, componentes)
├── js/
│   ├── main.js       Configurador: datos de productos, dibujo del plano y lista de compra
│   └── cookies.js    Banner de cookies y carga de Google Analytics
├── sitemap.xml
└── robots.txt
```

## Diseño

- **Concepto:** tu escritorio visto desde arriba, iluminado por el flexo.
- **Colores:** piedra clara `#F4F5F2`, pizarra `#1C2230`, roble `#D8B48B`, cobalto `#2F5BFF` para los controles y ámbar `#FFB547` solo para la luz del flexo.
- **Tipografía:** Geist en toda la web.
- **Accesibilidad:** foco visible con teclado, enlace para saltar al configurador, `aria-live` en la lista de compra, contraste AA y respeto de `prefers-reduced-motion`.
- **Responsive:** de móvil (390 px) a escritorio.

## Cookies y analítica

- Google Analytics **solo se carga si el usuario acepta** las cookies. "Rechazar" y "Aceptar" están al mismo nivel.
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
