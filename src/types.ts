export interface Book {
  id: string;
  title: string;
  author: string;
  genre: 'Fiction' | 'Non-Fiction' | 'Children' | 'Pakistani Literature';
  price: number; // in PKR
  image: string;
  rating: number;
  featured?: boolean;
  description: string;
  stock: number;
}

export interface PetItem {
  id: string;
  name: string;
  category: 'Wearables' | 'Toys' | 'Snacks' | 'Beds';
  price: number; // in PKR
  image: string;
  rating: number;
  quote?: string; // e.g. "Sherlock Bones"
  description: string;
  stock: number;
}

export interface MenuItem {
  id: string;
  name: string;
  category: 'Beverage' | 'Snack' | 'Pet Treat';
  price: number; // in PKR
  description: string;
  isPopular?: boolean;
}

export interface RescuePet {
  id: string;
  name: string;
  breed: string;
  gender: 'Male' | 'Female';
  age: string;
  image: string;
  story: string;
  status: 'Available' | 'Fostered';
}

export interface CafeBooking {
  name: string;
  phone: string;
  date: string;
  timeSlot: string;
  petCount: number;
  specialRequests?: string;
}

export interface DeliveryZone {
  name: string;
  deliveryFee: number; // in PKR
  promisedHours: string;
}

export interface MatchmakerResponse {
  book: {
    title: string;
    author: string;
    genre: string;
    description: string;
    whyMatchesReader: string;
  };
  petMatch: {
    item: string;
    vibeMatch: string;
    description: string;
  };
  cozyVerdict: string;
}
