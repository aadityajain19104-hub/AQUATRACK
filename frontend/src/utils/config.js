export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || API_URL;

export const DEFAULT_MAP_CENTER = [
  Number(import.meta.env.VITE_DEFAULT_MAP_LAT) || 26.9124,
  Number(import.meta.env.VITE_DEFAULT_MAP_LNG) || 75.7873,
];

export const ORDER_OPTIONS = [
  {
    type: 'NEW_CAMPER',
    label: 'I need a new camper',
    shortLabel: 'New Camper',
    price: 150,
    description: 'First-time or additional 20L sealed water camper.',
  },
  {
    type: 'EXCHANGE',
    label: 'Camper exchange',
    shortLabel: 'Camper Exchange',
    price: 40,
    description: 'Swap your empty camper for a fresh, sanitized full camper.',
  },
  {
    type: 'REFILL',
    label: 'Camper refill',
    shortLabel: 'Camper Refill',
    price: 30,
    description: 'Refill your existing water camper at your doorstep.',
  },
];
