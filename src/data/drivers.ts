// Sample verified drivers. Later these come from the backend.

export type Driver = {
  id: string;
  fullName: string;
  phone: string;
  plate: string;
  vehicle: string;
  colour: string;
  rating: number;
  trips: number;
  latitude: number;
  longitude: number;
};

export const DRIVERS: Driver[] = [
  {
    id: 'd1',
    fullName: 'Byamukama Joseph',
    phone: '+256772410221',
    plate: 'UFE 234K',
    vehicle: 'Bajaj Boxer 150',
    colour: 'Red',
    rating: 4.8,
    trips: 1240,
    latitude: -1.247,
    longitude: 29.9855,
  },
  {
    id: 'd2',
    fullName: 'Tumusiime Brian',
    phone: '+256754120998',
    plate: 'UFB 518P',
    vehicle: 'TVS HLX 125',
    colour: 'Blue',
    rating: 4.6,
    trips: 860,
    latitude: -1.2525,
    longitude: 29.991,
  },
  {
    id: 'd3',
    fullName: 'Ahimbisibwe Collins',
    phone: '+256783555014',
    plate: 'UFG 077A',
    vehicle: 'Honda CG 125',
    colour: 'Black',
    rating: 4.9,
    trips: 2105,
    latitude: -1.242,
    longitude: 29.993,
  },
  {
    id: 'd4',
    fullName: 'Niwagaba Ivan',
    phone: '+256701332870',
    plate: 'UMA 412AB',
    vehicle: 'Bajaj Boxer 100',
    colour: 'Silver',
    rating: 4.7,
    trips: 432,
    latitude: -1.2575,
    longitude: 29.982,
  },
];