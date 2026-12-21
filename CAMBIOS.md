# Revisión de Setup de Estudio

## Configurador

- Total, desglose y margen calculados con el mismo redondeo al euro. Ejemplo: la selección inicial es de 268 € y deja 232 € de margen sobre 500 €.
- Estado de presupuesto visible; aviso destacado si se supera el límite.
- Los productos cambiados manualmente se mantienen al modificar el ancho disponible. Al cambiar presupuesto o activar/desactivar programación se vuelven a aplicar las recomendaciones del perfil. También se ofrece un botón para restaurarlas.
- Botón para copiar un enlace con presupuesto, ancho, perfil y productos cambiados. Si el portapapeles no está disponible, se muestra un campo para copiar manualmente.
- Se elimina el brazo de monitor de la lista si se cambia la pantalla a un soporte para portátil, y se representa el brazo cuando sí corresponde.
- Se aclara que el teclado mecánico no incluye ratón y que el precio del soporte no incluye el portátil.
- Se conservan los datos originales de productos, sus precios orientativos y los 106 enlaces de afiliado presentes en el HTML.
- Menos reconstrucciones de la lista y el desglose al mover el deslizador.

## Vista 3D y rendimiento

- Se conserva el visor WebGL nativo y el plano 2D; el plano también es visible sin JavaScript o si falla WebGL.
- Miniaturas de los cuatro ejemplos generadas a partir de las mallas 3D y guardadas en WebP, con carga diferida. Esto evita inicializar otro contexto WebGL y construir cuatro escenas al desplazarse por la portada.
- Rotación vertical mediante botones, compatibilidad con teclado, rueda solo cuando el visor tiene foco y sin interceptar el zoom general del navegador. Se permite el desplazamiento vertical de la página sobre el visor táctil.
- El monitor y los periféricos se adaptan mejor a la selección de compra.
- Renderizado bajo demanda, resolución adaptativa y recuperación al perder el contexto gráfico.
- Modelos orientativos, no reproducciones exactas de cada producto.

## Diseño y navegación

- Jerarquía de portada más clara, paleta cálida coherente, controles más grandes y mejor disposición de la lista de compra.
- Menú completo en móviles pequeños, incluidos "Dudas" y "Productos".
- Mejoras en tamaños, rejillas, textos largos, tarjetas, tablas y carrusel para pantallas estrechas.
- Índice desplegable en las comparativas y guías que disponían de índice lateral.
- Enlace "Saltar al contenido" en todas las páginas y estados interactivos más accesibles.
- Estilos activos en css/styles.css; todos los HTML utilizan la misma versión para evitar problemas de caché.

## Catálogo

- Búsqueda por nombre o características, sin distinguir acentos ni mayúsculas, combinable con tipo, uso, precio y ordenación.
- El límite de precio puede comenzar en 5 €, y "Sin límite" no excluye productos.
- Corrección de filtros incompatibles, botón de limpiar, recuento y mensaje de ausencia de resultados.
- Se evita reordenar el DOM continuamente cuando solo se busca o filtra.
- Los filtros y la búsqueda se pueden restaurar desde la URL.

## Cookies y mantenimiento

- Mejora técnica del enlace a la política de cookies en rutas de error.
- Al retirar el consentimiento se deshabilita Google Analytics, se intenta eliminar las cookies de analítica accesibles para el dominio y se recarga sin iniciar las etiquetas de analítica. No se garantiza el borrado de cookies de terceros ni el cumplimiento normativo integral.
- Se conserva el ID de Analytics y de Clarity. Se mantiene la carga condicionada al consentimiento.
- Se documenta la preferencia de vista guardada localmente.
- README y sitemap actualizados para reflejar el proyecto.

## Comprobaciones

- Sintaxis JavaScript de los cuatro scripts activos.
- 17 páginas: referencias locales, anclas, identificadores, etiquetas y datos JSON-LD.
- 48 combinaciones de presupuesto, ancho y perfil en un DOM de prueba.
- Cambio de productos, presupuesto, restauración, enlace compartido, carga de presets, vista 2D y modo sin WebGL.
- Filtros, búsqueda con/sin acentos, ordenación y limpieza con los 23 productos.
- Pruebas simuladas de aceptación anterior, rechazo y retirada de consentimiento.
- Cuatro miniaturas WebP prerenderizadas e inspeccionadas.
- Inventario de enlaces de afiliado del HTML comparado con el ZIP original: idéntico.

Limitaciones: no se ha podido abrir el servidor local en el navegador de pruebas; las pruebas funcionales se han realizado con un DOM simulado y comprobación de código y geometría. No se han medido tiempos reales de carga o FPS ni validado visualmente todos los breakpoints en dispositivos reales. No se han abierto los enlaces comerciales ni comprobado disponibilidad o precios actuales. Los archivos históricos de proyectos 3D previos quedan conservados, pero no se cargan en el sitio. No se incluye la carpeta .git en la entrega.
