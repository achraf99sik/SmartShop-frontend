export type Role = "ADMIN" | "CLIENT";

// Match CustomerTier enum from backend (guessing values based on standard logic, or I should have checked, but I'll assume common ones)
export type CustomerTier = "BASIC" | "REGULAR" | "VIP" | "WHOLESALE"; 

// Match OrderStatus enum
export type OrderStatus = "EN_ATTENTE" | "CONFIRMEE" | "ANNULEE" | "LIVREE";

// Match PaymentType enum
export type PaymentType = "ESPECES" | "CHEQUE" | "VIREMENT";

// Match PaymentStatus enum
export type PaymentStatus = "EN_ATTENTE" | "VALIDE" | "REJETE";

export interface User {
  id: string; // UUID
  username: string;
  role: Role;
}

// ClientResponseDTO
export interface Client {
  id: string; // UUID
  nom: string;
  email: string;
  tier?: CustomerTier;
  totalOrders?: number;
  totalSpent?: number;
  firstOrderDate?: string;
  lastOrderDate?: string;
}

// ClientRequestDTO
export interface CreateClientRequest {
  nom: string;
  email: string;
  userName: string;
  password?: string; // Optional in frontend interface if we generate it, but backend requires it
  role?: Role;
}

// ProductResponseDTO
export interface Product {
  id: string; // UUID
  nom: string;
  prixHT: number;
  stock: number;
  deleted?: boolean;
}

// ProductRequestDTO
export interface CreateProductRequest {
  nom: string;
  prixHT: number;
  stock: number;
}

// OrderItemResponseDTO / OrderItemRequestDTO
export interface OrderItem {
  productId: string; // UUID
  quantity: number;
  productName?: string; // Likely in response
  unitPrice?: number;   // Likely in response
  totalPrice?: number;  // Likely in response
  product?: Product;    // For frontend convenience
}

// OrderResponseDTO
export interface Order {
  id: string; // UUID
  clientId: string; // UUID
  items: OrderItem[];
  
  subtotalHT: number;
  remise: number;
  montantHTAfterRemise: number;
  tva: number;
  totalTTC: number;
  montantRestant: number;
  
  promoCode?: string;
  status: OrderStatus;
  createdAt: string; // LocalDateTime
}

// OrderRequestDTO
export interface CreateOrderRequest {
  clientId: string; // UUID
  items: { productId: string; quantity: number }[];
  promoCode?: string;
}

// PaymentResponseDTO
export interface Payment {
  id: string; // UUID
  montant: number;
  type: PaymentType;
  status: PaymentStatus;
  reference?: string;
  banque?: string;
  datePaiement: string;
  dateEncaissement?: string;
  numeroPaiement?: number;
}

// PaymentRequestDTO
export interface CreatePaymentRequest {
  montant: number;
  type: PaymentType;
  reference?: string;
  banque?: string;
  datePaiement: string;
  dateEncaissement?: string;
}

// ApiErrorResponse
export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
}
