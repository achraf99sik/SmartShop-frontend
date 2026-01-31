export type Role = "ADMIN" | "CLIENT";

export type CustomerTier = "BASIC" | "REGULAR" | "VIP" | "WHOLESALE"; 

export type OrderStatus = "EN_ATTENTE" | "CONFIRMEE" | "ANNULEE" | "LIVREE";

export type PaymentType = "ESPECES" | "CHEQUE" | "VIREMENT";

export type PaymentStatus = "EN_ATTENTE" | "VALIDE" | "REJETE";

export interface User {
  id: string;
  username: string;
  role: Role;
}

export interface Client {
  id: string;
  nom: string;
  email: string;
  tier?: CustomerTier;
  totalOrders?: number;
  totalSpent?: number;
  firstOrderDate?: string;
  lastOrderDate?: string;
}

export interface CreateClientRequest {
  nom: string;
  email: string;
  userName: string;
  password?: string;
  role?: Role;
}

export interface Product {
  id: string;
  nom: string;
  prixHT: number;
  stock: number;
  deleted?: boolean;
}

export interface CreateProductRequest {
  nom: string;
  prixHT: number;
  stock: number;
}

export interface OrderItem {
  productId: string;
  quantity: number;
  productName?: string;
  unitPrice?: number;  
  totalPrice?: number; 
  product?: Product;   
}

export interface Order {
  id: string;
  clientId: string;
  items: OrderItem[];
  
  subtotalHT: number;
  remise: number;
  montantHTAfterRemise: number;
  tva: number;
  totalTTC: number;
  montantRestant: number;
  
  promoCode?: string;
  status: OrderStatus;
  createdAt: string;
}

export interface CreateOrderRequest {
  clientId: string;
  items: { productId: string; quantity: number }[];
  promoCode?: string;
}

export interface Payment {
  id: string;
  montant: number;
  type: PaymentType;
  status: PaymentStatus;
  reference?: string;
  banque?: string;
  datePaiement: string;
  dateEncaissement?: string;
  numeroPaiement?: number;
}

export interface CreatePaymentRequest {
  montant: number;
  type: PaymentType;
  reference?: string;
  banque?: string;
  datePaiement: string;
  dateEncaissement?: string;
}

export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
}
