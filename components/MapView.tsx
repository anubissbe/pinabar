import React, { useEffect, useRef } from 'react';
import { PlaceResult, GeoLocation } from '../types';

// Declare global Leaflet object since we are loading it via script tag
declare global {
  interface Window {
    L: any;
  }
}

interface MapViewProps {
  places: PlaceResult[];
  center: GeoLocation;
}

const MapView: React.FC<MapViewProps> = ({ places, center }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  useEffect(() => {
    if (!mapRef.current || !window.L) return;

    // Initialize map if not already done
    if (!mapInstanceRef.current) {
      mapInstanceRef.current = window.L.map(mapRef.current).setView(
        [center.latitude, center.longitude],
        13
      );

      // Add tile layer (OpenStreetMap)
      window.L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 19
      }).addTo(mapInstanceRef.current);
    } else {
        // Update center if it changes significantly
        mapInstanceRef.current.setView([center.latitude, center.longitude], 13);
    }

    // Custom Icon
    const pineappleIcon = window.L.divIcon({
      className: 'custom-div-icon',
      html: `<div style="background-color: #f97316; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid white; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8"/><path d="M12 21v-8"/><path d="M6 6h12l-1.5 8.6a5 5 0 0 1-4.5 4.4 5 5 0 0 1-4.5-4.4L6 6z"/><path d="M6 6h12l1.5-3.6a1 1 0 0 0-1-1.4 1 1 0 0 0-1.1.4L16 3"/><path d="M6 6H6l-1.5-3.6a1 1 0 0 1 1-1.4 1 1 0 0 1 1.1.4L8 3"/></svg>
             </div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 30],
      popupAnchor: [0, -30]
    });
    
    // User Location Icon
    const userIcon = window.L.divIcon({
      className: 'user-div-icon',
      html: `<div style="background-color: #2dd4bf; width: 16px; height: 16px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 0 4px rgba(45, 212, 191, 0.4);"></div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });

    // Clear existing layers (except tiles)
    mapInstanceRef.current.eachLayer((layer: any) => {
      if (layer instanceof window.L.Marker) {
        mapInstanceRef.current.removeLayer(layer);
      }
    });

    // Add User Marker
    window.L.marker([center.latitude, center.longitude], { icon: userIcon })
      .addTo(mapInstanceRef.current)
      .bindPopup("You are here");

    // Add Place Markers
    const markers: any[] = [];
    places.forEach((place) => {
      if (place.location) {
        const marker = window.L.marker([place.location.lat, place.location.lng], { icon: pineappleIcon })
          .addTo(mapInstanceRef.current)
          .bindPopup(`
            <div style="font-family: sans-serif; min-width: 200px;">
              <h3 style="margin: 0 0 4px; font-weight: bold; font-size: 16px; color: #0f172a;">${place.title}</h3>
              <p style="margin: 0; font-size: 13px; color: #475569;">${place.rating || ''}</p>
              <p style="margin: 4px 0; font-size: 12px; color: #64748b;">${place.address}</p>
              <a href="${place.uri}" target="_blank" style="font-size: 12px; color: #0d9488; text-decoration: none; font-weight: bold;">View on Google Maps</a>
            </div>
          `);
        markers.push(marker);
      }
    });

    // Fit bounds if there are place markers
    if (markers.length > 0) {
        const group = window.L.featureGroup(markers);
        mapInstanceRef.current.fitBounds(group.getBounds().pad(0.1));
    }

  }, [places, center]);

  return (
    <div className="w-full h-full rounded-xl overflow-hidden shadow-xl border border-slate-700 relative z-0">
      <div ref={mapRef} className="w-full h-full" style={{ minHeight: '400px', backgroundColor: '#1e293b' }} />
    </div>
  );
};

export default MapView;