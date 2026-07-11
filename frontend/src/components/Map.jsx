import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Popup, useMap, Marker, useMapEvents } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { LocateFixed, MapPin } from 'lucide-react';

// Fix default marker icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Helper component to update map center
function MapUpdater({ center }) {
    const map = useMap();
    useEffect(() => {
        if (center) {
            map.setView(center, map.getZoom(), { animate: true });
        }
    }, [center, map]);
    return null;
}

// Map Click Handler for Live Pin selection
function MapEventsHandler({ onLocationSelect }) {
    useMapEvents({
        click(e) {
            if (onLocationSelect) {
                onLocationSelect(e.latlng);
            }
        },
    });
    return null;
}

// Locate Control
function LocateControl({ onLocationFound }) {
    const map = useMap();
    const [locating, setLocating] = useState(false);

    const handleLocate = () => {
        setLocating(true);
        map.locate({ setView: true, maxZoom: 16 });
    };

    useEffect(() => {
        const onFound = (e) => {
            setLocating(false);
            // Add a permanent user location marker
            const userIcon = L.divIcon({
                html: `<div class="w-4 h-4 bg-blue-500 border-2 border-white rounded-full shadow-lg pulse-blue"></div>`,
                className: 'user-location-marker',
                iconSize: [16, 16],
                iconAnchor: [8, 8],
            });
            L.marker(e.latlng, { icon: userIcon }).addTo(map);

            if (onLocationFound) {
                onLocationFound(e.latlng);
            }
        };

        const onError = (e) => {
            setLocating(false);
            alert("Could not access your live location.");
        };

        map.on('locationfound', onFound);
        map.on('locationerror', onError);

        return () => {
            map.off('locationfound', onFound);
            map.off('locationerror', onError);
        };
    }, [map, onLocationFound]);

    return (
        <button
            onClick={(e) => {
                e.preventDefault();
                handleLocate();
            }}
            className={`absolute top-4 right-4 z-[400] bg-white p-2 rounded-lg shadow-md border-2 border-gray-200 transition-colors ${locating ? 'text-blue-500 animate-pulse' : 'text-gray-700 hover:text-blue-600 hover:bg-gray-50'}`}
            title="Auto-detect Live Location"
        >
            <LocateFixed className="w-6 h-6" />
        </button>
    );
}

const typeColors = {
    'overflowing': '#f97316',   // Orange
    'illegal-dump': '#ef4444',  // Red
    'litter': '#eab308',        // Yellow
    'recycling': '#22c55e'      // Green
};

// Create custom pin icon
const createPinIcon = (color, type) => {
    return L.divIcon({
        html: `
            <div class="relative flex items-center justify-center">
                <div class="absolute w-8 h-8 rounded-full border-2 border-white shadow-lg animate-fade-in" style="background-color: ${color}; transform: translateY(-50%);">
                    <div class="flex items-center justify-center h-full">
                        <span class="text-white text-[10px] font-bold uppercase">${type?.charAt(0) || 'W'}</span>
                    </div>
                </div>
                <div class="w-1 h-3 bg-white absolute shadow-md" style="bottom: -15px; left: 50%; transform: translateX(-50%); border-radius: 2px;"></div>
            </div>
        `,
        className: 'custom-report-pin',
        iconSize: [32, 40],
        iconAnchor: [16, 20],
        popupAnchor: [0, -20]
    });
};

const selectionIcon = L.divIcon({
    html: `
        <div class="relative flex items-center justify-center">
            <div class="w-10 h-10 border-4 border-blue-500 rounded-full flex items-center justify-center bg-white/80 shadow-2xl animate-bounce">
                <div class="w-3 h-3 bg-blue-600 rounded-full animate-pulse"></div>
            </div>
            <div class="absolute -bottom-1 w-2 h-2 bg-blue-500 rotate-45 transform"></div>
        </div>
    `,
    className: 'selection-pin',
    iconSize: [40, 48],
    iconAnchor: [20, 24]
});

export default function WasteMap({
    reports,
    center = [28.6139, 77.2090],
    className = "h-[500px] w-full rounded-xl shadow-lg",
    onLocationFound,
    selectedLocation,
    onLocationSelect
}) {
    return (
        <div className="relative w-full h-full group">
            <MapContainer
                center={center}
                zoom={13}
                className={className}
            >
                <MapUpdater center={center} />
                <LocateControl onLocationFound={onLocationFound} />
                <MapEventsHandler onLocationSelect={onLocationSelect} />
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* Live Selection Pin */}
                {selectedLocation && (
                    <Marker position={selectedLocation} icon={selectionIcon}>
                        <Popup>
                            <div className="text-center font-bold text-blue-600">
                                Issue Location Selected
                            </div>
                        </Popup>
                    </Marker>
                )}

                <MarkerClusterGroup
                    chunkedLoading
                    maxClusterRadius={50}
                    spiderfyOnMaxZoom={true}
                >
                    {reports.map((report) => {
                        const lat = Number(report.latitude);
                        const lng = Number(report.longitude);

                        if (isNaN(lat) || isNaN(lng)) return null;

                        return (
                            <Marker
                                key={report._id || report.id}
                                position={[lat, lng]}
                                icon={createPinIcon(typeColors[report.type] || '#808080', report.type)}
                            >
                                <Popup maxWidth={300}>
                                    <div className="p-2 font-sans overflow-hidden">
                                        <h3 className="font-bold capitalize text-gray-800 mb-2 border-b pb-1 flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: typeColors[report.type] }}></div>
                                            {report.type.replace('-', ' ')}
                                        </h3>

                                        {report.image_url && (
                                            <div className="relative mb-2 group">
                                                <img
                                                    src={report.image_url}
                                                    alt="Waste report"
                                                    className="w-full h-32 object-cover rounded shadow-sm cursor-pointer hover:opacity-90 transition"
                                                    onClick={() => window.open(report.image_url, '_blank')}
                                                />
                                                <div className="absolute top-1 right-1 bg-black/50 text-white text-[10px] px-1 rounded">View Full</div>
                                            </div>
                                        )}

                                        <p className="text-sm text-gray-600 mb-1 flex items-start gap-1 font-medium">
                                            <span className="text-red-500">📍</span> {report.location_name}
                                        </p>
                                        <p className="text-xs text-gray-500 mb-3 bg-gray-50 p-2 rounded italic">
                                            "{report.description}"
                                        </p>
                                        <div className="flex justify-between items-center">
                                            <span className={`px-2 py-0.5 text-[10px] rounded-full font-bold uppercase ${report.status === 'resolved' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                                }`}>
                                                {report.status}
                                            </span>
                                            <span className="text-[10px] text-gray-400">ID: #{String(report._id || report.id || '').substring(0, 4)}</span>
                                        </div>
                                    </div>
                                </Popup>
                            </Marker>
                        );


                    })}
                </MarkerClusterGroup>
            </MapContainer>

            {/* Map Instruction Overlay */}
            {!selectedLocation && onLocationSelect && (
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-[400] bg-black/70 text-white px-4 py-2 rounded-full text-sm font-medium backdrop-blur-sm pointer-events-none animate-bounce">
                    Click anywhere on map to pin report location
                </div>
            )}
        </div>
    );
}