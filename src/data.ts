import { Book, PetItem, MenuItem, RescuePet, DeliveryZone } from './types';

export const BOOKS_DATA: Book[] = [
  {
    id: 'b1',
    title: "Moth Smoke",
    author: "Mohsin Hamid",
    genre: "Pakistani Literature",
    price: 1250,
    image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=400",
    rating: 4.8,
    featured: true,
    description: "A brilliant, stylish portrait of Lahore's high-society youth, disillusionment, and electric summer heat.",
    stock: 12
  },
  {
    id: 'b2',
    title: "The Crow Eaters",
    author: "Bapsi Sidhwa",
    genre: "Pakistani Literature",
    price: 1390,
    image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=400",
    rating: 4.7,
    description: "A hilarious and deeply affectionate chronicle of a Parsee family moving north to Lahore in the early twentieth century.",
    stock: 8
  },
  {
    id: 'b3',
    title: "The Reluctant Fundamentalist",
    author: "Mohsin Hamid",
    genre: "Pakistani Literature",
    price: 1100,
    image: "https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&q=80&w=400",
    rating: 4.9,
    description: "An elegant, intense monologue set over tea in Anarkali Bazaar, Lahore, discussing identity and worldly dreams.",
    stock: 15
  },
  {
    id: 'b4',
    title: "The Shadow of the Wind",
    author: "Carlos Ruiz Zafón",
    genre: "Fiction",
    price: 1650,
    image: "https://images.unsplash.com/photo-1495640388908-05fa85288e61?auto=format&fit=crop&q=80&w=400",
    rating: 4.9,
    featured: true,
    description: "A gothic mystery in post-war Barcelona about a young boy who finds a cursed book in the Cemetery of Forgotten Books.",
    stock: 6
  },
  {
    id: 'b5',
    title: "Before the Coffee Gets Cold",
    author: "Toshikazu Kawaguchi",
    genre: "Fiction",
    price: 1450,
    image: "https://images.unsplash.com/photo-1511108690759-009324a90311?auto=format&fit=crop&q=80&w=400",
    rating: 4.6,
    description: "In a small back alley in Tokyo, there is a cafe which offers its customers the chance to travel back in time.",
    stock: 20
  },
  {
    id: 'b6',
    title: "Atomic Habits",
    author: "James Clear",
    genre: "Non-Fiction",
    price: 1800,
    image: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80&w=400",
    rating: 4.8,
    description: "An easy and proven way to build good habits and break bad ones, helping you transform your everyday routine.",
    stock: 25
  },
  {
    id: 'b7',
    title: "The Little Prince",
    author: "Antoine de Saint-Exupéry",
    genre: "Children",
    price: 950,
    image: "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=400",
    rating: 4.9,
    description: "A beautiful, deeply philosophical fable about a young prince who visits various planets in space, addressing themes of friendship and love.",
    stock: 18
  }
];

export const PET_ITEMS_DATA: PetItem[] = [
  {
    id: 'p1',
    name: "The Great Catsby Silk Bow-tie",
    category: "Wearables",
    price: 750,
    image: "https://images.unsplash.com/photo-1548247416-ec66f4900b2e?auto=format&fit=crop&q=80&w=400",
    rating: 4.8,
    quote: "A handsome bow-tie with emerald velvet pattern for your high-society kitty.",
    description: "Adjustable silk collar for cats, looking perfectly dapper next to a classic novel.",
    stock: 14
  },
  {
    id: 'p2',
    name: "Sherlock Bones Tweed Bandana",
    category: "Wearables",
    price: 890,
    image: "https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80&w=400",
    rating: 4.9,
    quote: "Elementary, my dear reader! Pure tweed plaid pattern.",
    description: "Premium breathable Lahori-woven cotton tweed bandana suitable for medium to large dogs.",
    stock: 10
  },
  {
    id: 'p3',
    name: "Romeo & Muliett Organic Catnip Sachet",
    category: "Toys",
    price: 450,
    image: "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&q=80&w=400",
    rating: 4.6,
    description: "Grown locally in the fertile soils surrounding Lahore, 100% organic and fresh dried catnip inside a linen pouch.",
    stock: 30
  },
  {
    id: 'p4',
    name: "Paws & Pages Soft Crinkle Interactive Book Toy",
    category: "Toys",
    price: 990,
    image: "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?auto=format&fit=crop&q=80&w=400",
    rating: 4.7,
    description: "A squeaky, crinkling educational plush toy book so your dog also feels part of the reading circle.",
    stock: 8
  },
  {
    id: 'p5',
    name: "Cozy Nook Orthopedic Pet Bed",
    category: "Beds",
    price: 4900,
    image: "https://images.unsplash.com/photo-1541599540903-216a46ca1ad0?auto=format&fit=crop&q=80&w=400",
    rating: 4.9,
    description: "Therapeutic plush foam matches the texture of our cozy library chairs, ideal for pets up to 15 kg.",
    stock: 4
  }
];

export const CAFE_MENU: MenuItem[] = [
  { id: 'm1', name: "Cortado / Flat White", category: "Beverage", price: 440, description: "Double shot of premium espresso with milk microfoam.", isPopular: true },
  { id: 'm2', name: "Karak Cardamom Chai", category: "Beverage", price: 290, description: "Slow-brewed Lahori classic milk tea with spiced pods.", isPopular: true },
  { id: 'm3', name: "Kashmiri Pink Tea", category: "Beverage", price: 340, description: "Traditional creamy pink tea, salted base with crushed almonds and pistachios." },
  { id: 'm4', name: "Gooey Chocolate Fudge Brownie", category: "Snack", price: 480, description: "Served warm of course. Fits brilliantly with a page turner." },
  { id: 'm5', name: "Lahori Keema Naan Bites", category: "Snack", price: 550, description: "Bite-sized minced beef pastries served with robust mint chutney." },
  { id: 'm6', name: "Goat Spleen Liver Drops", category: "Pet Treat", price: 380, description: "Air-dried local organic goodness. Highly rich and non-greasy." },
  { id: 'm7', name: "The Legendary Puppuccino", category: "Pet Treat", price: 250, description: "A safe, cold cup of goat-milk whipping cream topped with a dash of powdered liver dust.", isPopular: true },
  { id: 'm8', name: "Kitty Salmon Broth Purée", category: "Pet Treat", price: 290, description: "Nutrient-packed warm soup served in a handcrafted clay bowl." }
];

export const RESCUE_PETS: RescuePet[] = [
  {
    id: 'rp1',
    name: "Sultana",
    breed: "Lahori Indie Cat (Local Shorthair)",
    gender: "Female",
    age: "1.5 Years",
    image: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=400",
    story: "Found wet and shivering near Liberty Market, Sultana is the calmest calico soul you'll ever meet. She absolute loves rolling on thick book spines.",
    status: "Available"
  },
  {
    id: 'rp2',
    name: "Sheroo",
    breed: "Desi/Indie Pointer Mix",
    gender: "Male",
    age: "8 Months",
    image: "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=400",
    story: "Rescued near Model Town Garden. Sheroo is highly athletic but melts into a quiet cuddle bug once you hand him a chew rope. He's vaccinated and friendly.",
    status: "Available"
  },
  {
    id: 'rp3',
    name: "Bella",
    breed: "Persian Mix Longhair",
    gender: "Female",
    age: "3 Years",
    image: "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?auto=format&fit=crop&q=80&w=400",
    story: "Owner abandoned Bella near Gulberg. She is gorgeous, soft-tempered, and enjoys sitting directly on the lap of anyone reading poetry.",
    status: "Fostered"
  }
];

export const DELIVERY_ZONES: DeliveryZone[] = [
  { name: "Gulberg I, II, III, IV, V", deliveryFee: 150, promisedHours: "Same Day (2-4 hrs)" },
  { name: "DHA Phases 1 - 8 & Raya", deliveryFee: 250, promisedHours: "Same Day (4 hours)" },
  { name: "Model Town & Garden Town", deliveryFee: 180, promisedHours: "Same Day (3 hours)" },
  { name: "Johar Town & Faisal Town", deliveryFee: 220, promisedHours: "Same Day (4 hours)" },
  { name: "Bahria Town & Valencia", deliveryFee: 350, promisedHours: "Next Day (12-18 hrs)" },
  { name: "Samanabad, Iqbal Town & Walled City", deliveryFee: 280, promisedHours: "Same Day (5 hours)" }
];

export const TIME_SLOTS = [
  "11:00 AM - 01:00 PM",
  "01:30 PM - 03:30 PM",
  "04:00 PM - 06:00 PM",
  "06:30 PM - 08:30 PM",
  "09:00 PM - 11:00 PM"
];
