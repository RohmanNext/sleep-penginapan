export const PROVINCES_BY_COUNTRY = [
  {
    country: "Indonesia",
    provinces: [
      { name: "Bali", districts: ["Denpasar", "Ubud", "Kuta", "Seminyak", "Canggu"] },
      { name: "West Java", districts: ["Bandung", "Bogor", "Garut", "Lembang", "Pangandaran"] },
      { name: "Central Java", districts: ["Semarang", "Solo", "Magelang"] },
      { name: "East Java", districts: ["Surabaya", "Malang", "Batu"] },
      { name: "DKI Jakarta", districts: ["Central Jakarta", "South Jakarta", "West Jakarta", "East Jakarta", "North Jakarta"] },
      { name: "North Sumatra", districts: ["Medan", "Lake Toba"] },
      { name: "West Sumatra", districts: ["Padang", "Bukittinggi"] },
      { name: "Yogyakarta", districts: ["Yogyakarta", "Sleman"] },
      { name: "South Sulawesi", districts: ["Makassar", "Toraja"] },
      { name: "East Kalimantan", districts: ["Balikpapan", "Samarinda"] }, 
      { name: "West Nusa Tenggara", districts: ["Lombok", "Mataram"] },
      { name: "Papua", districts: ["Jayapura", "Raja Ampat"] }
    ]
  },
  {
    country: "South Korea",
    provinces: [
      { name: "Seoul", districts: ["Gangnam", "Hongdae", "Myeongdong", "Itaewon"] },
      { name: "Busan", districts: ["Haeundae", "Seomyeon"] },
      { name: "Jeju", districts: ["Jeju City", "Seogwipo"] }
    ]
  },
  {
    country: "Thailand",
    provinces: [
      { name: "Bangkok", districts: ["Bangkok"] },
      { name: "Chiang Mai", districts: ["Chiang Mai"] },
      { name: "Phuket", districts: ["Patong", "Kata"] }
    ]
  },
  {
    country: "Japan",
    provinces: [
      { name: "Tokyo", districts: ["Shinjuku", "Shibuya", "Ginza"] },
      { name: "Osaka", districts: ["Osaka"] },
      { name: "Kyoto", districts: ["Kyoto"] },
      { name: "Hokkaido", districts: ["Sapporo", "Niseko"] }
    ]
  }
];

export const PREDEFINED_FACILITIES = [
  "wifi", "swimming pool", "gym", "restaurant", "free parking", 
  "ac", "breakfast", "laundry", "rooftop", "coworking space"
];

export interface BedConfig {
  maxKasur: number;
  maxAdult: number;
  maxChild: number;
  maxKamar: number;
  harga: number;
  hargaPerChild: number;
}

export interface Item {
  id: string;
  title: string;
  location: string;
  address?: string;
  price: number;
  rating: number;
  reviewCount?: number;
  startDate?: string;
  endDate?: string;
  image: string;
  category: string;
  isPromo: boolean;
  isPopular: boolean;
  description?: string;
  roomsAvailable?: number;
  facilities?: string[];
  rules?: string;
  faq?: string;
  negara?: string[];
  provinsi?: string[];
  kecamatan?: string[];
  hasCoupon?: boolean;
  couponDiscount?: number;
  couponCode?: string;
  couponStartDate?: string;
  couponEndDate?: string;
  bedConfigs?: BedConfig[];
  images?: string[];
  adminId?: string;
  kategoriPenginapanId?: string;
  kategoriDestinasiId?: string;
  umurPenginapan?: number;
}

export interface CouponItem {
  id: string;
  code: string;
  discount: number;
  hotelId: string;
  hotelTitle: string;
  startDate: string;
  endDate: string;
  isForNewUser?: boolean;
  isSpecial?: boolean;
}
