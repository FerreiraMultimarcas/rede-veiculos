import { VehicleSummary, VehicleDetail, Profile, Lead, DashboardStats, AdminStats, Brand, VehicleModel } from "@workspace/api-client-react";

export const MOCK_BRANDS: Brand[] = [
  { id: "1", name: "Porsche", slug: "porsche" },
  { id: "2", name: "BMW", slug: "bmw" },
  { id: "3", name: "Audi", slug: "audi" },
  { id: "4", name: "Mercedes-Benz", slug: "mercedes-benz" },
  { id: "5", name: "Land Rover", slug: "land-rover" },
];

export const MOCK_MODELS: VehicleModel[] = [
  { id: "101", brand_id: "1", name: "911 Carrera", slug: "911-carrera" },
  { id: "102", brand_id: "1", name: "Cayenne", slug: "cayenne" },
  { id: "201", brand_id: "2", name: "M3", slug: "m3" },
  { id: "202", brand_id: "2", name: "X6", slug: "x6" },
  { id: "301", brand_id: "3", name: "RS e-tron GT", slug: "rs-etron-gt" },
];

export const MOCK_VEHICLES: VehicleSummary[] = [
  {
    id: "v1",
    title: "Porsche 911 Carrera S 3.0",
    price: 985000,
    year_manufacture: 2021,
    year_model: 2022,
    mileage: 12500,
    fuel_type: "Gasolina",
    transmission: "Automático",
    city: "São Paulo",
    state: "SP",
    status: "ativo",
    is_featured: true,
    brand_name: "Porsche",
    model_name: "911 Carrera",
    cover_image: "https://images.unsplash.com/photo-1503376713246-ce3804825921?w=800&q=80",
  },
  {
    id: "v2",
    title: "BMW M3 Competition 3.0 Bi-Turbo",
    price: 749900,
    year_manufacture: 2022,
    year_model: 2023,
    mileage: 5000,
    fuel_type: "Gasolina",
    transmission: "Automático",
    city: "Curitiba",
    state: "PR",
    status: "ativo",
    is_featured: true,
    brand_name: "BMW",
    model_name: "M3",
    cover_image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&q=80",
  },
  {
    id: "v3",
    title: "Audi RS e-tron GT",
    price: 1150000,
    year_manufacture: 2023,
    year_model: 2024,
    mileage: 1200,
    fuel_type: "Elétrico",
    transmission: "Automático",
    city: "Rio de Janeiro",
    state: "RJ",
    status: "ativo",
    is_featured: false,
    brand_name: "Audi",
    model_name: "RS e-tron GT",
    cover_image: "https://images.unsplash.com/photo-1614200187524-dc4b892acf16?w=800&q=80",
  },
  {
    id: "v4",
    title: "Mercedes-Benz G63 AMG V8",
    price: 1850000,
    year_manufacture: 2022,
    year_model: 2022,
    mileage: 18000,
    fuel_type: "Gasolina",
    transmission: "Automático",
    city: "Goiânia",
    state: "PR",
    status: "ativo",
    is_featured: true,
    brand_name: "Mercedes-Benz",
    model_name: "Classe G",
    cover_image: "https://images.unsplash.com/photo-1520031441872-265e4ff70366?w=800&q=80",
  }
];

export const MOCK_VEHICLE_DETAIL: VehicleDetail = {
  id: "v1",
  title: "Porsche 911 Carrera S 3.0",
  version: "S 3.0 24V H6 GASOLINA PDK",
  price: 985000,
  year_manufacture: 2021,
  year_model: 2022,
  mileage: 12500,
  fuel_type: "Gasolina",
  transmission: "Automático",
  color: "Preto",
  doors: 2,
  plate_final: "9",
  description: "Veículo impecável, único dono, todas as revisões em concessionária. PPF frontal, vitrificação de pintura e interior terracota.",
  city: "São Paulo",
  state: "SP",
  status: "ativo",
  whatsapp: "11999999999",
  is_featured: true,
  views_count: 1450,
  whatsapp_clicks_count: 32,
  created_at: new Date().toISOString(),
  brand_name: "Porsche",
  model_name: "911 Carrera",
  advertiser_name: "Premium Motors SP",
  advertiser_phone: "11999999999",
  images: [
    { id: "i1", vehicle_id: "v1", image_url: "https://images.unsplash.com/photo-1503376713246-ce3804825921?w=1200&q=80", is_cover: true },
    { id: "i2", vehicle_id: "v1", image_url: "https://images.unsplash.com/photo-1580274455191-1c62238fa333?w=1200&q=80", is_cover: false },
    { id: "i3", vehicle_id: "v1", image_url: "https://images.unsplash.com/photo-1611821064430-0d4022095cc3?w=1200&q=80", is_cover: false },
  ]
};

export const MOCK_STATS: DashboardStats = {
  total_vehicles: 12,
  active_vehicles: 8,
  sold_vehicles: 4,
  total_leads: 145,
  whatsapp_clicks: 342,
  views: 12500
};

export const MOCK_LEADS: Lead[] = [
  { id: "l1", vehicle_id: "v1", vehicle_title: "Porsche 911 Carrera S 3.0", name: "Carlos Silva", phone: "11988887777", email: "carlos@email.com", source: "form", status: "novo", created_at: new Date().toISOString() },
  { id: "l2", vehicle_id: "v2", vehicle_title: "BMW M3 Competition", name: "Ana Oliveira", phone: "11977776666", source: "whatsapp", status: "em_atendimento", created_at: new Date(Date.now() - 86400000).toISOString() },
];

export const MOCK_PROFILE: Profile = {
  id: "p1",
  role: "anunciante",
  full_name: "Premium Motors SP",
  email: "contato@premiummotors.com.br",
  phone: "11999999999",
  city: "São Paulo",
  state: "SP",
  is_active: true,
};

export const MOCK_ADMIN_STATS: AdminStats = {
  total_users: 1250,
  total_advertisers: 340,
  total_vehicles: 5400,
  total_leads: 18200,
  active_vehicles: 4100,
  recent_leads: MOCK_LEADS,
  recent_vehicles: MOCK_VEHICLES,
  recent_users: [MOCK_PROFILE]
};
