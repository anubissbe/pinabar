import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingStateProps {
  status: string;
}

const LoadingState: React.FC<LoadingStateProps> = ({ status }) => {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
      <div className="relative">
        <div className="absolute inset-0 bg-tropical-500 blur-xl opacity-20 animate-pulse-slow rounded-full"></div>
        <Loader2 className="w-12 h-12 text-tropical-400 animate-spin relative z-10" />
      </div>
      <h2 className="mt-6 text-xl font-semibold text-white">
        {status === 'REQUESTING_LOCATION' ? 'Locating you...' : 'Mixing results...'}
      </h2>
      <p className="mt-2 text-slate-400 max-w-xs mx-auto">
        {status === 'REQUESTING_LOCATION' 
          ? 'We need your location to find the nearest bars.' 
          : 'Scanning the area for the best Piña Coladas.'}
      </p>
    </div>
  );
};

export default LoadingState;