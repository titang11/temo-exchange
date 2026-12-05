
/* TEMO Exchange refurbishment — Stage 2: GeoMarket resilience.
   Uses the existing public, published listing/service queries. No schema, role,
   account, KYC, trading or Supabase configuration is changed. */
(function () {
  'use strict';
  if (window.__temoGeoRefurbishmentLoaded) return;
  window.__temoGeoRefurbishmentLoaded = true;
  const requests = { overview: 0, geomarket: 0 };
  const maps = {};
  const bounds = { south: -26.95, west: 20.95, north: -17.75, east: 29.45 };

  function statusFor(kind) { return document.getElementById(kind === 'overview' ? 'overviewGeoStatus' : 'geoMapStatus'); }
  function elementFor(kind) { return document.getElementById(kind === 'overview' ? 'overviewGeoMap' : 'geoMap'); }
  function setStatus(kind, message, state) {
    const node = statusFor(kind); if (!node) return;
    node.textContent = message;
    node.classList.toggle('temo-map-status-error', state === 'error');
    node.classList.toggle('temo-map-status-ok', state === 'ok');
  }
  function showMapFallback(kind, message) {
    const el = elementFor(kind); if (el) el.classList.add('temo-map-fallback-only');
    setStatus(kind, message + ' The static Botswana map remains available; refresh to retry the interactive map.', 'error');
  }
  function validCoordinates(row) {
    const lat = Number(row && row.latitude), lon = Number(row && row.longitude);
    return Number.isFinite(lat) && Number.isFinite(lon) && lat >= bounds.south && lat <= bounds.north && lon >= bounds.west && lon <= bounds.east;
  }
  function safeText(value) {
    return typeof window.esc === 'function' ? window.esc(value == null ? '' : String(value)) :
      String(value == null ? '' : value).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; });
  }
  function drawPins(target, records) {
    target.layer.clearLayers();
    const all = []; let count = 0;
    (records.products || []).forEach(function (item) {
      if (!validCoordinates(item)) return;
      const lat = Number(item.latitude), lon = Number(item.longitude);
      const direction = 'https://www.google.com/maps/dir/?api=1&destination=' + lat + ',' + lon;
      const popup = '<b>🌾 ' + safeText(item.title || 'Agricultural listing') + '</b><br>' +
        safeText(item.location || 'Botswana') + '<br>' + safeText(item.category || 'Agricultural listing') + ' · ' +
        safeText(item.currency || 'BWP') + ' ' + Number(item.price || 0).toLocaleString('en-BW') +
        '<br><a target="_blank" rel="noopener noreferrer" href="' + direction + '">Get directions ↗</a>';
      window.L.marker([lat, lon]).bindPopup(popup).addTo(target.layer);
      all.push([lat, lon]); count++;
    });
    (records.services || []).forEach(function (item) {
      if (!validCoordinates(item)) return;
      const lat = Number(item.latitude), lon = Number(item.longitude);
      const direction = 'https://www.google.com/maps/dir/?api=1&destination=' + lat + ',' + lon;
      const popup = '<b>🛠 ' + safeText(item.title || 'Agricultural service') + '</b><br>' +
        safeText(item.service_area || 'Botswana') + '<br>' + safeText(String(item.service_type || 'service').replace(/_/g, ' ')) +
        '<br><a target="_blank" rel="noopener noreferrer" href="' + direction + '">Get directions ↗</a>';
      window.L.circleMarker([lat, lon], { radius: 9, weight: 2, color: '#d7b65f', fillColor: '#176b59', fillOpacity: .95 }).bindPopup(popup).addTo(target.layer);
      all.push([lat, lon]); count++;
    });
    if (all.length) target.map.fitBounds(window.L.latLngBounds(all).pad(.16), { maxZoom: all.length === 1 ? 9 : 10, animate: false });
    else target.map.setView([-22.3285, 24.6849], 6, { animate: false });
    return count;
  }
  function getMap(kind) {
    if (typeof window.makeTemoBotswanaMap !== 'function' || !window.L) throw new Error('Interactive map tools did not load.');
    const target = window.makeTemoBotswanaMap(kind === 'overview' ? 'overviewGeoMap' : 'geoMap', kind);
    if (!target || !target.map || !target.layer) throw new Error('The map could not be prepared.');
    maps[kind] = target;
    const el = elementFor(kind); if (el) el.classList.remove('temo-map-fallback-only');
    requestAnimationFrame(function () { try { target.map.invalidateSize({ pan: false }); } catch (_) {} });
    return target;
  }
  async function refresh(kind, filter) {
    const token = ++requests[kind], el = elementFor(kind); if (!el) return;
    setStatus(kind, 'Preparing the Botswana map…');
    try {
      const target = getMap(kind);
      setStatus(kind, 'Map ready · checking approved public locations…');
      if (typeof window.fetchTemoPublicMapPins !== 'function') throw new Error('Public map data is temporarily unavailable.');
      const result = await window.fetchTemoPublicMapPins(filter || 'all');
      if (token !== requests[kind]) return;
      if (result && result.error) { setStatus(kind, 'Base map ready · public locations could not be loaded. ' + result.error.message, 'error'); return; }
      const count = drawPins(target, result || { products: [], services: [] });
      setStatus(kind, count ? count + ' approved public location' + (count === 1 ? '' : 's') + ' shown · select a pin for details and directions.' :
        'Map ready · no approved public pins are available yet. Owners control whether their exact location is shared.', 'ok');
      if (result && result.warning) setStatus(kind, (statusFor(kind).textContent || '') + ' ' + result.warning, 'error');
    } catch (error) {
      if (token !== requests[kind]) return;
      console.warn('TEMO ' + kind + ' map:', error);
      showMapFallback(kind, error && error.message ? error.message : 'The interactive map could not start.');
    }
  }
  window.loadOverviewMap = function () { return refresh('overview', 'all'); };
  window.loadGeoMarket = function () {
    const filter = document.getElementById('geoFilter');
    return refresh('geomarket', filter ? filter.value : 'all');
  };
  window.addEventListener('resize', function () {
    Object.keys(maps).forEach(function (kind) {
      const target = maps[kind];
      if (target && target.map) window.setTimeout(function () { try { target.map.invalidateSize({ pan: false }); } catch (_) {} }, 120);
    });
  }, { passive: true });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) return;
    Object.keys(maps).forEach(function (kind) {
      const target = maps[kind];
      if (target && target.map) window.setTimeout(function () { try { target.map.invalidateSize({ pan: false }); } catch (_) {} }, 160);
    });
  });
})();
