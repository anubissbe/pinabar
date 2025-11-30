import React from 'react';
import { MapPin, ExternalLink } from 'lucide-react';
import { PlaceResult } from '../types';

interface PlaceCardProps {
  place: PlaceResult;
  index: number;
}

const PlaceCard: React.FC<PlaceCardProps> = ({ place, index }) => {
  // Deterministic random image based on index
  const imageId = (index * 17) % 80 + 10; 
  const imageUrl = `https://picsum.photos/id/${imageId}/400/300`;

  return (
    <div className="group flex flex-col h-full bg-slate-800 rounded-xl overflow-hidden border border-slate-700 shadow-lg hover:shadow-tropical-500/20 hover:border-tropical-500/50 transition-all duration-300">
      <div className="relative h-40 w-full overflow-hidden flex-shrink-0">
        <img 
          src={imageUrl} 
          alt={place.title}
          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent opacity-90" />
        <div className="absolute bottom-3 left-3 right-3">
          <h3 className="text-lg font-bold text-white leading-tight mb-1 shadow-black drop-shadow-md">
            {place.title}
          </h3>
          {place.rating && (
            <span className="inline-block bg-amber-500/20 text-amber-300 text-xs px-2 py-0.5 rounded border border-amber-500/30">
              {place.rating}
            </span>
          )}
        </div>
      </div>

      <div className="p-4 flex flex-col flex-grow">
        {place.description && (
          <p className="text-sm text-slate-400 mb-3 italic line-clamp-3">
            "{place.description}"
          </p>
        )}
        
        <div className="mt-auto pt-2 border-t border-slate-700/50">
          <div className="flex items-start gap-2 mb-3 text-xs text-slate-300">
            <MapPin className="w-3.5 h-3.5 text-tropical-400 mt-0.5 flex-shrink-0" />
            <span className="line-clamp-2 opacity-80">{place.address}</span>
          </div>

          <a 
            href={place.uri} 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center w-full gap-2 px-3 py-2 bg-slate-700 hover:bg-tropical-600 text-tropical-300 hover:text-white rounded-lg transition-colors font-medium text-xs uppercase tracking-wider"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Navigate
          </a>
        </div>
      </div>
    </div>
  );
};

export default PlaceCard;