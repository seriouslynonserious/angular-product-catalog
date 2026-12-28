export interface Product {
  id: number;
  title: string;
  thumbnail: string;
  price: number;
  rating: number;
  availabilityStatus: 'In Stock' | 'Low Stock' | 'Out of Stock';
}

export interface ProductPage {
  products: Product[];
  total: number;
}
