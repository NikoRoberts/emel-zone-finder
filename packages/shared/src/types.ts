export interface Location {
  latitude: number;
  longitude: number;
}

export interface Zone {
  _id: string;
  name: string;
  zoneType: string;
  geometry: {
    type: "Polygon";
    coordinates: number[][][];
  };
  bounds: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
  rules: {
    visitorRate?: string;
    residentRate?: string;
    timeLimit?: string;
    schedule?: string;
    description?: string;
  };
}
