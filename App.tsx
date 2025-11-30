import React, { useState, useEffect } from 'react';
import { RefreshCw, AlertTriangle, List, Map as MapIcon } from 'lucide-react';
import { GeoLocation, SearchResult, AppStatus } from './types';
import { findBars } from './services/geminiService';
import Header from './components/Header';
import PlaceCard from './components/PlaceCard';
import LoadingState from './components/LoadingState';
import MapView from './components/MapView';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [location, setLocation] = useState<GeoLocation | null>(null);
  const [viewMode, setViewMode] = useState<'both' | 'map' | 'list'>('both');

  const requestLocation = () => {
    setStatus(AppStatus.REQUESTING_LOCATION);
    setErrorMsg('');
    
    if (!navigator.geolocation) {
      setStatus(AppStatus.ERROR);
      setErrorMsg("Geolocation is not supported by your browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const loc: GeoLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        setLocation(loc);
        fetchBars(loc);
      },
      (error) => {
        setStatus(AppStatus.ERROR);
        setErrorMsg("Unable to retrieve your location. Please enable location services.");
        console.error("Geo error:", error);
      }
    );
  };

  const fetchBars = async (loc: GeoLocation) => {
    setStatus(AppStatus.LOADING_DATA);
    try {
      const data = await findBars(loc);
      setResult(data);
      setStatus(AppStatus.SUCCESS);
    } catch (err) {
      setStatus(AppStatus.ERROR);
      setErrorMsg("Failed to find bars. The AI might be taking a break.");
    }
  };

  // Initial load
  useEffect(() => {
    requestLocation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 pb-12">
      <Header />

      <main className="max-w-7xl mx-auto px-4 mt-6">
        
        {/* Error State */}
        {status === AppStatus.ERROR && (
          <div className="bg-red-900/20 border border-red-500/50 rounded-xl p-6 text-center max-w-md mx-auto mt-10">
            <AlertTriangle className="w-10 h-10 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-red-100 mb-2">Oops! Something went wrong</h3>
            <p className="text-red-200/70 mb-6">{errorMsg}</p>
            <button 
              onClick={requestLocation}
              className="px-6 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg transition-colors font-medium"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Loading States */}
        {(status === AppStatus.REQUESTING_LOCATION || status === AppStatus.LOADING_DATA) && (
          <LoadingState status={status} />
        )}

        {/* Success State */}
        {status === AppStatus.SUCCESS && result && (
          <div className="animate-fade-in space-y-6">
            
            <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
              <div className="prose prose-invert prose-sm max-w-2xl text-slate-300">
                <p>{result.summary}</p>
              </div>
               <button 
                onClick={() => location && fetchBars(location)}
                className="flex items-center gap-2 text-sm text-tropical-400 hover:text-tropical-300 transition-colors whitespace-nowrap"
               >
                 <RefreshCw className="w-4 h-4" /> Refresh Results
               </button>
            </div>

            {/* Map Section */}
            {location && (
              <div className="w-full h-[400px] lg:h-[500px]">
                <MapView places={result.places} center={location} />
              </div>
            )}

            {/* List Section */}
            <div>
               <h2 className="text-2xl font-bold text-white mb-4">Confirmed Piña Colada Spots</h2>
               
               {result.places.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {result.places.map((place, idx) => (
                    <PlaceCard key={`${place.uri}-${idx}`} place={place} index={idx} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-slate-500 bg-slate-800/30 rounded-xl border border-slate-800">
                  <AlertTriangle className="w-12 h-12 mx-auto mb-3 opacity-50 text-amber-500" />
                  <p className="text-lg font-medium text-slate-300">No strict matches found</p>
                  <p>We couldn't strictly verify Piña Coladas at nearby bars.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;