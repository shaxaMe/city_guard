import type { City } from '../types'

export const PRIMARY_CITIES: City[] = [
  { id: 'tashkent',   name: 'Toshkent',    lat: 41.2995, lon: 69.2401, region: 'Toshkent',          bases: 18, population: 2600000 },
  { id: 'samarkand',  name: 'Samarqand',   lat: 39.6542, lon: 66.9597, region: 'Samarqand',         bases: 12, population: 550000  },
  { id: 'bukhara',    name: 'Buxoro',      lat: 39.7747, lon: 64.4286, region: 'Buxoro',            bases: 10, population: 280000  },
  { id: 'namangan',   name: 'Namangan',    lat: 41.0011, lon: 71.6725, region: 'Namangan',          bases: 11, population: 475000  },
  { id: 'andijan',    name: 'Andijon',     lat: 40.7829, lon: 72.3442, region: 'Andijon',           bases: 11, population: 450000  },
  { id: 'fergana',    name: "Farg'ona",    lat: 40.3842, lon: 71.7843, region: "Farg'ona",          bases: 12, population: 360000  },
  { id: 'nukus',      name: 'Nukus',       lat: 42.4603, lon: 59.6166, region: "Qoraqalpog'iston",  bases: 8,  population: 310000  },
  { id: 'termez',     name: 'Termiz',      lat: 37.2241, lon: 67.2783, region: 'Surxondaryo',       bases: 9,  population: 140000  },
  { id: 'karshi',     name: 'Qarshi',      lat: 38.8600, lon: 65.7897, region: 'Qashqadaryo',      bases: 10, population: 250000  },
  { id: 'gulistan',   name: 'Guliston',    lat: 40.4897, lon: 68.7753, region: 'Sirdaryo',          bases: 7,  population: 65000   },
  { id: 'jizzakh',    name: 'Jizzax',      lat: 40.1158, lon: 67.8422, region: 'Jizzax',            bases: 8,  population: 150000  },
  { id: 'navoi',      name: 'Navoiy',      lat: 40.0845, lon: 65.3792, region: 'Navoiy',            bases: 9,  population: 130000  },
  { id: 'urganch',    name: 'Urganch',     lat: 41.5497, lon: 60.6244, region: 'Xorazm',            bases: 8,  population: 185000  },
  { id: 'chirchiq',   name: 'Chirchiq',    lat: 41.4686, lon: 69.5820, region: 'Toshkent',          bases: 4,  population: 170000  },
  { id: 'angren',     name: 'Angren',      lat: 41.0164, lon: 70.1442, region: 'Toshkent',          bases: 3,  population: 130000  },
  { id: 'almaliq',    name: 'Olmaliq',     lat: 40.8439, lon: 69.5983, region: 'Toshkent',          bases: 3,  population: 115000  },
  { id: 'kokand',     name: "Qo'qon",      lat: 40.5283, lon: 70.9422, region: "Farg'ona",          bases: 4,  population: 230000  },
  { id: 'margilan',   name: "Marg'ilon",   lat: 40.4697, lon: 71.7222, region: "Farg'ona",          bases: 3,  population: 200000  },
  { id: 'shahrisabz', name: 'Shahrisabz',  lat: 39.0581, lon: 66.8347, region: 'Qashqadaryo',      bases: 3,  population: 100000  },
  { id: 'denov',      name: 'Denov',       lat: 38.2714, lon: 67.8778, region: 'Surxondaryo',       bases: 3,  population: 65000   },
]

export const TOTAL_BASES = PRIMARY_CITIES.reduce((sum, c) => sum + c.bases, 0)
export const UNIQUE_REGIONS = [...new Set(PRIMARY_CITIES.map(c => c.region))]
