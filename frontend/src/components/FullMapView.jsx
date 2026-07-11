import React from 'react';
import WasteMap from './Map';
import { ArrowLeft, MapPin } from 'lucide-react';

const FullMapView = ({ reports, userLocation, onLocationFound, onBack, selectedLocation, onLocationSelect }) => {
    return (
        <div className="fixed inset-0 z-[1000] bg-white flex flex-col">
            <div className="bg-white border-b px-4 py-3 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onBack}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-600"
                        title="Back to Dashboard"
                    >
                        <ArrowLeft className="w-6 h-6" />
                    </button>
                    <div>
                        <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                            <MapPin className="w-5 h-5 text-green-600" />
                            Full Waste Map
                        </h1>
                        <p className="text-xs text-gray-500">Live community waste tracking</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">
                        {reports.length} Reports
                    </span>
                    {selectedLocation && (
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold animate-pulse">
                            Pin Active
                        </span>
                    )}
                </div>
            </div>

            <div className="flex-1 relative">
                <WasteMap
                    reports={reports}
                    center={userLocation ? [userLocation.lat, userLocation.lng] : undefined}
                    className="h-full w-full"
                    onLocationFound={onLocationFound}
                    selectedLocation={selectedLocation}
                    onLocationSelect={onLocationSelect}
                />
            </div>
        </div>
    );
};

export default FullMapView;
