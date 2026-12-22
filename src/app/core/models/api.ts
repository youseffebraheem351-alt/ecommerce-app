export interface ListMetadata {
  currentPage: number;
  numberOfPages: number;
  limit: number;
  nextPage?: number;
  prevPage?: number;
}

export interface ApiList<T> {
  results: number;
  metadata?: ListMetadata;
  data: T[];
}

export interface ApiItem<T> {
  status?: string;
  message?: string;
  data: T;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  image: string;
}

export interface Subcategory {
  _id: string;
  name: string;
  slug: string;
  category: Category | string;
}

export interface Brand {
  _id: string;
  name: string;
  slug: string;
  image: string;
}

export interface Product {
  _id: string;
  title: string;
  slug: string;
  description: string;
  quantity: number;
  price: number;
  priceAfterDiscount?: number;
  imageCover: string;
  images: string[];
  ratingsAverage: number;
  ratingsQuantity: number;
  sold: number;
  category: Category;
  subcategory: Subcategory[];
  brand: Brand;
  createdAt?: string;
}

export interface Review {
  _id: string;
  review: string;
  rating: number;
  product: string;
  user: { _id: string; name: string } | string;
  createdAt: string;
  updatedAt: string;
}

export interface CartProduct {
  _id: string;
  count: number;
  price: number;
  product: Product;
}

export interface Cart {
  _id: string;
  cartOwner: string;
  products: CartProduct[];
  totalCartPrice: number;
  totalAfterDiscount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartResponse {
  status: string;
  message: string;
  numOfCartItems: number;
  cartId: string;
  data: Cart;
}

export interface WishlistResponse {
  status: string;
  message?: string;
  count?: number;
  data: Product[] | string[];
}

export interface Address {
  _id: string;
  name: string;
  details: string;
  phone: string;
  city: string;
  postalCode?: string;
}

export interface AddressResponse {
  status: string;
  message?: string;
  results?: number;
  data: Address[];
}

export interface ShippingAddress {
  details: string;
  phone: string;
  city: string;
  postalCode?: string;
}

export interface OrderItem {
  _id: string;
  count: number;
  price: number;
  product: Product;
}

export interface Order {
  _id: string;
  id?: string;
  cartItems: OrderItem[];
  shippingAddress: ShippingAddress & { name?: string };
  taxPrice: number;
  shippingPrice: number;
  totalOrderPrice: number;
  paymentMethodType: 'cash' | 'card';
  isPaid: boolean;
  isDelivered: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface OrderCreatedResponse {
  status: string;
  message: string;
  user?: { id: string; name: string; email: string };
  pricing?: {
    cartPrice: number;
    taxPrice: number;
    shippingPrice: number;
    totalOrderPrice: number;
  };
  data: Order;
}

export interface CheckoutSessionResponse {
  status: string;
  session: { url: string; id?: string };
}

export interface AuthResponse {
  message: string;
  user: AppUser;
  token: string;
}

export interface AppUser {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  phone?: string;
  role?: string;
}

export interface TokenPayload {
  id: string;
  name?: string;
  role?: string;
  iat?: number;
  exp?: number;
}

export interface ProductQuery {
  page?: number;
  limit?: number;
  sort?: string;
  keyword?: string;
  category?: string;
  subcategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
}
