// Leaflet Map Logic for Checkout and Store Locator

document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. Checkout Delivery Map ---
    const checkoutMapEl = document.getElementById('checkout-map');
    
    if (checkoutMapEl && typeof L !== 'undefined') {
        // Default center (e.g. New Delhi)
        let center = [28.6139, 77.2090]; 
        
        // Check if we have a saved location
        const savedLoc = JSON.parse(localStorage.getItem('srimart_delivery_loc'));
        if (savedLoc) {
            center = [savedLoc.lat, savedLoc.lng];
        }

        const map = L.map('checkout-map').setView(center, 13);
        
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '© OpenStreetMap contributors'
        }).addTo(map);

        const marker = L.marker(center, {
            draggable: true
        }).addTo(map);

        // Reverse Geocode using Nominatim API
        async function reverseGeocode(lat, lng) {
            try {
                const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`);
                const data = await response.json();
                
                if (data && data.address) {
                    const addr = data.address;
                    // Auto-fill fields if they exist
                    const addressField = document.getElementById('address');
                    const cityField = document.getElementById('city');
                    const stateField = document.getElementById('state');
                    
                    if (addressField) {
                        const street = addr.road || addr.suburb || addr.neighbourhood || '';
                        addressField.value = street;
                    }
                    if (cityField) {
                        const city = addr.city || addr.town || addr.village || addr.county || '';
                        cityField.value = city;
                    }
                    if (stateField) {
                        stateField.value = addr.state || '';
                    }
                }
            } catch (err) {
                console.error("Reverse geocoding failed", err);
            }
        }

        // On drag end, update location and reverse geocode
        marker.on('dragend', function (e) {
            const pos = marker.getLatLng();
            localStorage.setItem('srimart_delivery_loc', JSON.stringify({lat: pos.lat, lng: pos.lng}));
            reverseGeocode(pos.lat, pos.lng);
        });

        // If no saved location, try to get user's actual location (Geolocation API)
        if (!savedLoc && navigator.geolocation) {
            navigator.geolocation.getCurrentPosition((position) => {
                const pos = [position.coords.latitude, position.coords.longitude];
                map.setView(pos, 15);
                marker.setLatLng(pos);
                localStorage.setItem('srimart_delivery_loc', JSON.stringify({lat: pos[0], lng: pos[1]}));
                reverseGeocode(pos[0], pos[1]);
            }, (err) => {
                console.log("Geolocation denied or failed. Using default location.");
            });
        }
    }

    // --- 2. Store Locator Map ---
    const storeMapEl = document.getElementById('store-locator-map');
    
    if (storeMapEl && typeof L !== 'undefined') {
        const center = [28.6139, 77.2090]; // Delhi center
        
        const map = L.map('store-locator-map').setView(center, 11);
        
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '© OpenStreetMap contributors'
        }).addTo(map);

        const stores = [
            {
                name: "SriMart Flagship Store - Connaught Place",
                lat: 28.6304, lng: 77.2177,
                hours: "9:00 AM - 9:00 PM",
                address: "Block A, Connaught Place, New Delhi"
            },
            {
                name: "SriMart Superstore - South Ex",
                lat: 28.5677, lng: 77.2213,
                hours: "10:00 AM - 10:00 PM",
                address: "South Extension Part II, New Delhi"
            },
            {
                name: "SriMart Express - Dwarka",
                lat: 28.5823, lng: 77.0500,
                hours: "8:00 AM - 11:00 PM",
                address: "Sector 12, Dwarka, New Delhi"
            }
        ];

        stores.forEach(store => {
            const marker = L.marker([store.lat, store.lng]).addTo(map);
            
            const popupContent = `
                <div class="store-popup">
                    <h3>${store.name}</h3>
                    <p><i class="fas fa-map-marker-alt"></i> ${store.address}</p>
                    <p><i class="fas fa-clock"></i> ${store.hours}</p>
                    <button class="btn-primary" style="margin-top: 10px; padding: 5px 10px; font-size: 0.8rem; width: 100%;">Get Directions</button>
                </div>
            `;
            
            marker.bindPopup(popupContent);
        });
    }

});
