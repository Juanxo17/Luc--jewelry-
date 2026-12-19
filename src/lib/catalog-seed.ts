// Datos iniciales: los 26 productos del catálogo original.
// Se usan para sembrar la base de datos y como respaldo cuando
// todavía no hay DATABASE_URL (por ejemplo, en desarrollo local).

export type SeedCategory = { slug: string; name: string; sortOrder: number };
export type SeedProduct = {
  name: string;
  price: number;
  category: string;
  description: string;
  sold?: boolean;
};

export const SEED_CATEGORIES: SeedCategory[] = [
  { slug: "cadenas", name: "Cadenas", sortOrder: 1 },
  { slug: "collares", name: "Collares", sortOrder: 2 },
  { slug: "topos", name: "Topos", sortOrder: 3 },
  { slug: "candongas", name: "Candongas", sortOrder: 4 },
  { slug: "pulseras", name: "Pulseras", sortOrder: 5 },
  { slug: "camandulas", name: "Camándulas", sortOrder: 6 },
];

const G = "Baño de oro 24k";

export const SEED_PRODUCTS: SeedProduct[] = [
  { name: "Cadena Virgen María", price: 35000, category: "cadenas", description: G },
  { name: "Cadena Amorfa", price: 32000, category: "cadenas", description: G },
  { name: "Cadena Guadalupe Star", price: 34000, category: "cadenas", description: G, sold: true },
  { name: "Cadena Guadalupe Mini", price: 29000, category: "cadenas", description: G },
  { name: "Cadena Tuti", price: 32000, category: "cadenas", description: G },
  { name: "Cadena Tortuga", price: 38000, category: "cadenas", description: G, sold: true },
  { name: "Collar Corbata Vino Tinto", price: 24000, category: "collares", description: "" },
  { name: "Collar Chicle Beige (P)", price: 19000, category: "collares", description: "" },
  { name: "Collar Chicle Beige y Rojo (P)", price: 19000, category: "collares", description: "" },
  { name: "Collar Chicle Moca (P)", price: 19000, category: "collares", description: "" },
  { name: "Collar Chicle Vino Tinto", price: 19000, category: "collares", description: "", sold: true },
  { name: "Topos Cora Rocalla", price: 32000, category: "topos", description: G },
  { name: "Topos Amorfa", price: 29000, category: "topos", description: G },
  { name: "Topos Cristal Sol", price: 32000, category: "topos", description: `${G} · Hechos a mano` },
  { name: "Candongas Balines", price: 34000, category: "candongas", description: `${G} · Tejidas a mano` },
  { name: "Candonga Huggies Facetada", price: 22000, category: "candongas", description: G },
  { name: "Candongas Huggies Argollado", price: 24000, category: "candongas", description: G },
  { name: "Candongas Huggies Lisa", price: 20000, category: "candongas", description: G, sold: true },
  { name: "Pulsera Cora Facetado", price: 39000, category: "pulseras", description: G },
  { name: "Pulsera Denario Cuarzo Fresa", price: 44000, category: "pulseras", description: G },
  { name: "Pulsera Charms Cristales", price: 39000, category: "pulseras", description: G },
  { name: "Pulsera San Benito Mini", price: 26000, category: "pulseras", description: G },
  { name: "Pulsera Rosario Virgen", price: 24000, category: "pulseras", description: "" },
  { name: "Pulsera Rosario Fe Café", price: 22000, category: "pulseras", description: "" },
  { name: "Pulsera Rosario Dios", price: 30000, category: "pulseras", description: "" },
  { name: "Camándula Ágata India", price: 42000, category: "camandulas", description: G },
];
