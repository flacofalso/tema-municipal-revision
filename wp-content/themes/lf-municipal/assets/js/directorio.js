/**
 * Buscador de la página "Direcciones municipales" (plantilla del mismo nombre).
 * Busca sin tildes y muestra cada resultado junto con las unidades de las que depende.
 * Si lo buscado está en la información de una unidad, abre su acordeón.
 * Mejora progresiva: sin JavaScript, el buscador no aparece y el directorio se ve completo.
 */
(function () {
	'use strict';
	var raiz = document.getElementById('directorio');
	if (!raiz) { return; }
	var caja = raiz.querySelector('.buscador-dir');
	var q = document.getElementById('dir-q');
	var estado = document.getElementById('dir-estado');
	var limpiar = document.getElementById('dir-limpiar');
	if (!caja || !q || !estado || !limpiar) { return; }
	var secciones = [].slice.call(raiz.querySelectorAll('.direccion'));
	caja.hidden = false;

	function norm(s) {
		return (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
	}

	var temporizador;
	function filtrar() {
		var t = norm(q.value);
		var total = 0;
		secciones.forEach(function (s) {
			var items = [].slice.call(s.querySelectorAll('li[data-texto]'));
			var det = s.querySelector('details.unidades-dir');
			var acordeones = [].slice.call(s.querySelectorAll('details.unidad-info'));
			items.forEach(function (li) { li.hidden = false; });
			acordeones.forEach(function (d) { d.open = false; });
			if (!t) { s.hidden = false; if (det) { det.open = false; } return; }
			var enSeccion = s.getAttribute('data-texto').indexOf(t) > -1;
			var visibles = items.filter(function (li) { return li.getAttribute('data-texto').indexOf(t) > -1; });
			if (!enSeccion) {
				items.forEach(function (li) { li.hidden = true; });
				visibles.forEach(function (li) {
					var n = li;
					while (n && n !== s) { if (n.tagName === 'LI') { n.hidden = false; } n = n.parentElement; }
				});
			}
			visibles.forEach(function (li) {
				var d = li.querySelector(':scope > details.unidad-info');
				if (d) { d.open = true; }
			});
			var hay = enSeccion || visibles.length > 0;
			s.hidden = !hay;
			if (det) { det.open = visibles.length > 0; }
			if (hay) { total++; }
		});
		clearTimeout(temporizador);
		if (!t) { estado.textContent = ''; return; }
		// Se anuncia con una pausa para que el lector de pantalla no lea cada letra.
		temporizador = setTimeout(function () {
			estado.textContent = total
				? 'Resultados en ' + total + (total === 1 ? ' sección.' : ' secciones.')
				: 'No encontramos «' + q.value.trim() + '». Prueba con otra palabra o revisa el índice.';
		}, 400);
	}

	q.addEventListener('input', filtrar);
	q.addEventListener('keydown', function (e) { if (e.key === 'Escape') { q.value = ''; filtrar(); } });
	limpiar.addEventListener('click', function () { q.value = ''; filtrar(); q.focus(); });
})();
