/**
 * Carrusel "Servicios y campañas" de la portada.
 *
 * Mejora progresiva: sin este archivo el carrusel igual se desliza con el dedo, la rueda o el teclado;
 * aquí solo se agregan las flechas, el contador ("1–3 de 5") y el anuncio para lector de pantalla.
 * Nunca avanza solo (WCAG 2.2.2). Sin jQuery ni librerías.
 */
( function () {
	'use strict';

	document.querySelectorAll( '[data-carrusel]' ).forEach( function ( raiz ) {
		var pista = raiz.querySelector( '.carrusel-pista' );
		var controles = raiz.querySelector( '.carrusel-controles' );
		var contador = raiz.querySelector( '.carrusel-contador' );
		var anuncio = raiz.querySelector( '[data-carrusel-anuncio]' );
		var botones = raiz.querySelectorAll( '.carrusel-boton' );
		if ( ! pista || ! controles || ! contador || ! anuncio || botones.length < 2 || ! pista.children.length ) {
			return;
		}

		var items = Array.prototype.slice.call( pista.children );
		var anterior = botones[ 0 ];
		var siguiente = botones[ 1 ];
		var sinMovimiento = window.matchMedia( '(prefers-reduced-motion: reduce)' );
		var anunciar = false;
		var espera;

		// Ancho de una tarjeta más el espacio entre tarjetas.
		function paso() {
			var separacion = parseFloat( window.getComputedStyle( pista ).columnGap ) || 0;
			return items[ 0 ].getBoundingClientRect().width + separacion;
		}

		function visibles() {
			return Math.max( 1, Math.round( ( pista.clientWidth + 8 ) / paso() ) );
		}

		function rango() {
			var primero = Math.min( items.length - 1, Math.round( pista.scrollLeft / paso() ) );
			var ultimo = Math.min( items.length, primero + visibles() );
			return { primero: primero + 1, ultimo: ultimo };
		}

		function actualizar() {
			var cabeTodo = pista.scrollWidth <= pista.clientWidth + 1;
			controles.hidden = cabeTodo;
			if ( cabeTodo ) {
				return;
			}
			var r = rango();
			contador.textContent = ( r.primero === r.ultimo ? r.primero : r.primero + '–' + r.ultimo ) + ' de ' + items.length;
			// aria-disabled en vez de disabled: el botón no pierde el foco del teclado al llegar al final.
			anterior.setAttribute( 'aria-disabled', String( pista.scrollLeft <= 1 ) );
			siguiente.setAttribute( 'aria-disabled', String( pista.scrollLeft + pista.clientWidth >= pista.scrollWidth - 1 ) );
		}

		function alTerminar() {
			actualizar();
			if ( anunciar ) {
				var r = rango();
				anuncio.textContent = 'Mostrando ' + r.primero + ' a ' + r.ultimo + ' de ' + items.length;
				anunciar = false;
			}
		}

		[ anterior, siguiente ].forEach( function ( boton ) {
			boton.addEventListener( 'click', function () {
				if ( boton.getAttribute( 'aria-disabled' ) === 'true' ) {
					return;
				}
				anunciar = true;
				pista.scrollBy( {
					left: Number( boton.getAttribute( 'data-direccion' ) ) * visibles() * paso(),
					behavior: sinMovimiento.matches ? 'auto' : 'smooth',
				} );
			} );
		} );

		// Al terminar de deslizar (con dedo, rueda o flechas): contador y anuncio.
		pista.addEventListener( 'scroll', function () {
			window.clearTimeout( espera );
			espera = window.setTimeout( alTerminar, 120 );
		}, { passive: true } );
		window.addEventListener( 'resize', actualizar );
		actualizar();
	} );
}() );
