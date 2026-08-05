export type Product = {
  id: string;
  title: string;
  seller: string;
  sellerLevel: 'Business verified' | 'Physically verified' | 'Trusted merchant';
  trustScore: number;
  rating: number;
  reviewCount: number;
  price: number;
  compareAt?: number;
  image: string;
  delivery: string;
  deliveryConfidence: number;
  completedOrders: number;
  disputeRate: number;
  description: string;
};

export const products: Product[] = [
  {
    id: 'galaxy-s25', title: 'Samsung Galaxy S25 256GB', seller: 'Nairobi Mobile Hub',
    sellerLevel: 'Physically verified', trustScore: 98, rating: 4.9, reviewCount: 428,
    price: 118999, compareAt: 129999, image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=80',
    delivery: 'Tomorrow, 9:00 AM – 12:00 PM', deliveryConfidence: 96, completedOrders: 12483, disputeRate: 0.2,
    description: 'Official Kenya-stock smartphone with verified warranty documentation. Delivery is protected by escrow until you inspect your order.',
  },
  {
    id: 'sony-headphones', title: 'Sony WH-1000XM5 Noise Cancelling Headphones', seller: 'Sound & Vision Kenya',
    sellerLevel: 'Business verified', trustScore: 94, rating: 4.8, reviewCount: 193,
    price: 42999, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    delivery: 'Tomorrow, 12:00 PM – 5:00 PM', deliveryConfidence: 91, completedOrders: 3872, disputeRate: 0.4,
    description: 'Genuine noise cancelling headphones from a verified audio retailer. Escrow and tracked delivery included.',
  },
  {
    id: 'office-chair', title: 'Ergonomic Mesh Office Chair', seller: 'Home & Office Direct',
    sellerLevel: 'Trusted merchant', trustScore: 97, rating: 4.9, reviewCount: 621,
    price: 24999, compareAt: 28999, image: 'https://images.unsplash.com/photo-1505843490701-5c4b83b21f3a?auto=format&fit=crop&w=900&q=80',
    delivery: 'Friday, 9:00 AM – 12:00 PM', deliveryConfidence: 94, completedOrders: 9021, disputeRate: 0.1,
    description: 'A durable ergonomic chair from a Trusted Merchant with an excellent delivery record.',
  },
];

export const categories = [
  ['📱', 'Phones'], ['💻', 'Computing'], ['🎧', 'Electronics'], ['🛋️', 'Home'], ['👕', 'Fashion'], ['🛒', 'Groceries'],
] as const;
