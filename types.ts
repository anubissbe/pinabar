export interface GeoLocation {
  latitude: number;
  longitude: number;
}

export interface PlaceSource {
  title: string;
  uri: string;
  sourceId?: string;
  snippet?: string;
}

export interface PlaceResult {
  title: string;
  uri: string;
  address?: string;
  rating?: string;
  description?: string;
  location?: {
    lat: number;
    lng: number;
  };
}

export interface SearchResult {
  summary: string;
  places: PlaceResult[];
  searchLocation?: GeoLocation;
}

export enum AppStatus {
  IDLE = 'IDLE',
  REQUESTING_LOCATION = 'REQUESTING_LOCATION',
  LOADING_DATA = 'LOADING_DATA',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}