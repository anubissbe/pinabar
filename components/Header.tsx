import React from 'react';
import { GlassWater, MapPin } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-tropical-700/30">
      <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-gradient-to-tr from-tropical-400 to-sunset-400 p-2 rounded-lg">
            <GlassWater className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-tropical-300 to-sunset-300">
              Piña Finder
            </h1>
            <p className="text-xs text-slate-400">Tropical vibes near you</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;