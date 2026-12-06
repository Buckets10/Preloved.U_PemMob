export type Category = "Buku" | "Elektronik" | "Fashion" | "Perabot Kos" | "Alat Sholat";

export interface Product {
  readonly id: string;
  title: string;
  price: number;
  seller: string;
  category: Category;
  condition: string;
  faculty?: string;
  
  photoUrl?: string;
  codName?: string;
  codLat?: number;
  codLng?: number;
}


export interface DbProduct {
  id: string;
  user_id: string;
  seller_name: string | null;
  title: string;
  price: number;
  category: string;
  condition: string;
  photo_url: string | null;
  cod_name: string | null;
  cod_lat: number | null;
  cod_lng: number | null;
  created_at: string;
}


export interface ApiProduct {
  id: number;
  title: string;
  price: number; 
  category: string;
  brand?: string;
  rating: number;
}

export interface ProductsResponse {
  products: ApiProduct[];
  total: number;
  skip: number;
  limit: number;
}