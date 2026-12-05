/* ==========================================================================
   SriMart Unified Map Tile Layer Helper (Leaflet)
   ========================================================================== */

(function (root, factory) {
    if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        const exported = factory();
        root.SriMartMapTiles = exported;
        root.createTileLayer = exported.createTileLayer;
    }
}(typeof self !== 'undefined' ? self : this, function () {

    // CARTO Voyager is the PRIMARY provider (robust CDN, CORS & referrer friendly)
    const PRIMARY_TILE_URL = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
    const PRIMARY_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener">CARTO</a>';

    // OSM standard tile server is FALLBACK (used only on tileerror, excluded on file: protocol)
    const FALLBACK_TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
    const FALLBACK_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors';

    /**
     * Creates and attaches a robust tile layer to a Leaflet map.
     * Primary: CARTO Voyager ({s}.basemaps.cartocdn.com, subdomains abcd).
     * Fallback on tileerror: OpenStreetMap (skipped when running on file: protocol).
     * If both fail, displays a friendly "Map unavailable" message.
     *
     * @param {Object} L - Leaflet global object
     * @param {Object} [map] - Leaflet map instance (optional, for error handling / layer swap)
     * @param {Object} [customOptions] - Additional tile layer options
     * @returns {Object} Leaflet tileLayer instance
     */
    function createTileLayer(L, map, customOptions = {}) {
        if (!L || typeof L.tileLayer !== 'function') {
            console.warn('[SriMartMapTiles] Leaflet L is not available');
            return null;
        }

        const primaryOpts = {
            maxZoom: 19,
            subdomains: 'abcd',
            attribution: PRIMARY_ATTRIBUTION,
            referrerPolicy: 'strict-origin-when-cross-origin',
            ...customOptions
        };

        let currentLayer = L.tileLayer(PRIMARY_TILE_URL, primaryOpts);
        if (!map) {
            return currentLayer;
        }

        let primaryErrorCount = 0;
        let fallbackErrorCount = 0;
        let isUsingFallback = false;
        let hasDisplayedUnavailable = false;

        function showMapUnavailable() {
            if (hasDisplayedUnavailable) return;
            hasDisplayedUnavailable = true;
            try {
                const container = map.getContainer ? map.getContainer() : null;
                if (!container) return;
                
                let fallbackNotice = container.querySelector('.map-unavailable-notice');
                if (!fallbackNotice) {
                    fallbackNotice = document.createElement('div');
                    fallbackNotice.className = 'map-unavailable-notice';
                    fallbackNotice.setAttribute('role', 'status');
                    fallbackNotice.innerHTML = `
                        <div class="map-unavailable-content">
                            <i class="fas fa-map-marked-alt" aria-hidden="true" style="font-size: 1.8rem; opacity: 0.6; margin-bottom: 8px;"></i>
                            <p style="margin: 0; font-weight: 500; font-size: 0.9rem;">Map unavailable - you can type your address instead</p>
                        </div>
                    `;
                    container.appendChild(fallbackNotice);
                }
            } catch (e) {
                console.warn('[SriMartMapTiles] Could not display unavailable fallback notice', e);
            }
        }

        function switchToFallback() {
            if (isUsingFallback) return;
            isUsingFallback = true;

            // Do not use OSM when location.protocol is file: (blocks referrer / returns 403)
            const isFile = typeof window !== 'undefined' && window.location && window.location.protocol === 'file:';
            if (isFile) {
                showMapUnavailable();
                return;
            }

            try {
                if (map.hasLayer(currentLayer)) {
                    map.removeLayer(currentLayer);
                }
                const fallbackOpts = {
                    maxZoom: 19,
                    attribution: FALLBACK_ATTRIBUTION,
                    referrerPolicy: 'strict-origin-when-cross-origin',
                    ...customOptions
                };
                currentLayer = L.tileLayer(FALLBACK_TILE_URL, fallbackOpts);
                currentLayer.on('tileerror', function () {
                    fallbackErrorCount++;
                    if (fallbackErrorCount >= 3) {
                        currentLayer.off('tileerror');
                        showMapUnavailable();
                    }
                });
                currentLayer.addTo(map);
            } catch (e) {
                console.warn('[SriMartMapTiles] Failed to switch to fallback tile provider', e);
                showMapUnavailable();
            }
        }

        currentLayer.on('tileerror', function () {
            primaryErrorCount++;
            if (primaryErrorCount >= 3) {
                currentLayer.off('tileerror');
                switchToFallback();
            }
        });

        currentLayer.addTo(map);
        return currentLayer;
    }

    return {
        createTileLayer,
        PRIMARY_TILE_URL,
        FALLBACK_TILE_URL
    };
}));
