import { localProducts } from "@/constants/data";
import { ApiProduct, Category, DbProduct, Product, ProductsResponse } from "@/constants/types";
import { supabase } from "@/lib/supabase";

const BASE_URL = "https://dummyjson.com";


const categoryMap: Record<string, Category> = {
  smartphones: "Elektronik",
  laptops: "Elektronik",
  tablets: "Elektronik",
  "mobile-accessories": "Elektronik",
  "mens-shirts": "Fashion",
  "mens-shoes": "Fashion",
  "womens-dresses": "Fashion",
  "womens-bags": "Fashion",
  furniture: "Perabot Kos",
  "home-decoration": "Perabot Kos",
  "kitchen-accessories": "Perabot Kos",
};

const conditionFromRating = (rating: number) =>
  rating >= 4.5 ? "Seperti baru" : rating >= 3.5 ? "Baik" : "Layak pakai";


const toProduct = (p: ApiProduct): Product => ({
  id: "api-" + p.id, 
  title: p.title,
  price: Math.round(p.price * 16000), 
  seller: p.brand ?? "Mahasiswa UMM",
  category: categoryMap[p.category],
  condition: conditionFromRating(p.rating),
});


const fromDb = (r: DbProduct): Product => ({
  id: "db-" + r.id, 
  title: r.title,
  price: r.price,
  seller: r.seller_name ?? "Mahasiswa UMM",
  category: r.category as Category,
  condition: r.condition,
  photoUrl: r.photo_url ?? undefined,
  codName: r.cod_name ?? undefined,
  codLat: r.cod_lat ?? undefined,
  codLng: r.cod_lng ?? undefined,
});


export async function fetchDbProducts(): Promise<Product[]> {
  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data as DbProduct[]).map(fromDb);
  } catch {
    return [];
  }
}


async function uploadProductPhoto(uri: string, userId: string): Promise<string> {
  const response = await fetch(uri);
  const buffer = await response.arrayBuffer();

  const ext = (uri.split(".").pop()?.split("?")[0] ?? "jpg").toLowerCase();
  const safeExt = ["jpg", "jpeg", "png", "webp"].includes(ext) ? ext : "jpg";
  const path = `${userId}/${Date.now()}.${safeExt}`; // folder = id user (sesuai policy)

  const { error } = await supabase.storage.from("product-photos").upload(path, buffer, {
    contentType: `image/${safeExt === "jpg" ? "jpeg" : safeExt}`,
  });
  if (error) throw new Error(error.message);

  return supabase.storage.from("product-photos").getPublicUrl(path).data.publicUrl;
}

export interface NewProductInput {
  userId: string;
  sellerName: string;
  title: string;
  price: number;
  category: Category;
  condition: string;
  photoUri: string | null;
  codName: string | null;
  codLat: number | null;
  codLng: number | null;
}


export async function createProduct(input: NewProductInput): Promise<Product> {
  const photoUrl = input.photoUri ? await uploadProductPhoto(input.photoUri, input.userId) : null;

  const { data, error } = await supabase
    .from("products")
    .insert({
      user_id: input.userId,
      seller_name: input.sellerName,
      title: input.title,
      price: input.price,
      category: input.category,
      condition: input.condition,
      photo_url: photoUrl,
      cod_name: input.codName,
      cod_lat: input.codLat,
      cod_lng: input.codLng,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return fromDb(data as DbProduct);
}


export function fetchProducts(): Promise<Product[]> {
  return new Promise((resolve, reject) => {
    fetch(`${BASE_URL}/products?limit=100&select=title,price,category,brand,rating`)
      .then((response) => {
        if (!response.ok) throw new Error("Gagal mengambil data barang");
        return response.json();
      })
      .then((data: ProductsResponse) => {
        const apiItems = data.products
          .filter((p) => p.category in categoryMap)
          .map(toProduct);
        // Gabungkan: barang dari Supabase + data lokal + data API
        return fetchDbProducts().then((dbItems) => {
          resolve([...dbItems, ...localProducts, ...apiItems]);
        });
      })
      .catch((err: Error) => reject(err.message));
  });
}


export async function fetchProductById(id: string): Promise<Product | undefined> {
  
  if (id.startsWith("db-")) {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", id.replace("db-", ""))
      .single();
    if (error || !data) return undefined;
    return fromDb(data as DbProduct);
  }

  
  if (!id.startsWith("api-")) {
    return localProducts.find((p) => p.id === id);
  }

  const response = await fetch(`${BASE_URL}/products/${id.replace("api-", "")}`);
  if (!response.ok) return undefined;

  const data: ApiProduct = await response.json();
  return categoryMap[data.category] ? toProduct(data) : undefined;
}