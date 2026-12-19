export interface Product {
  id: number;
  name: string;
  price: number;
  imagePath: string | null;
}

export interface CreateProductPayload {
  name: string;
  price: number;
}

export interface LoginResponse {
  token: string;
}