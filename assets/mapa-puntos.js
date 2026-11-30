(function () {
  // Página de puntos de interés de una parroquia: mapa interactivo de un tipo (window.PUNTOS[clave]) sobre el
  // territorio de la parroquia (window.ARC, el territorio.js de la ficha). Cada mapa se crea la primera vez que se
  // muestra su apartado (en un apartado oculto, Leaflet no puede calcular el tamaño).
  var hechos = {};
  window.mapaPuntos = function (clave) {
    var P = (window.PUNTOS || {})[clave], div = document.getElementById('mapa-' + clave);
    if (!P || !div || hechos[clave] || !window.L) { return; }
    hechos[clave] = true;
    var mapa = L.map(div, { scrollWheelZoom: true });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(mapa);
    var limites = L.latLngBounds([]);
    ((window.ARC || {}).parroquias || []).forEach(function (p) {
      p.poligonos.forEach(function (q) {
        var c = L.polygon(q, { color: p.borde || p.color, weight: 1.5, fillColor: p.color,
                               fillOpacity: p.opacidad || 0.25, interactive: false }).addTo(mapa);
        limites.extend(c.getBounds());
      });
    });
    var esc = function (s) {
      return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    };
    P.puntos.forEach(function (x) {
      // x.n: lista de los nombres de los puntos que comparten ubicación; la etiqueta pone uno en cada línea.
      var nombres = [].concat(x.n).map(esc).join('<br>');
      L.circleMarker([x.lat, x.lng], { radius: 6, color: '#000', weight: 1.5, fillColor: P.color, fillOpacity: 1 })
        .bindTooltip(nombres, { direction: 'right', offset: [6, 0], className: 'nombre-parroquia' }).addTo(mapa);
      limites.extend([x.lat, x.lng]);
    });
    ((window.ARC || {}).parroquias || []).forEach(function (p) {
      L.circleMarker([p.lat, p.lng], { radius: 7, color: '#000', weight: 1.5, fillColor: P.parroquia, fillOpacity: 1 })
        .bindTooltip('Parroquia ' + p.n, { direction: 'right', offset: [6, 0], className: 'nombre-parroquia' })
        .addTo(mapa);
      limites.extend([p.lat, p.lng]);
    });
    mapa.fitBounds(limites.pad(0.04));
  };
})();
