import api from './api';

export interface DestinationItem {
  id: string;
  negara: string;
  provinsi: string;
  daerah: string;
}

export interface ProvinceGroup {
  name: string;
  districts: string[];
}

export interface CountryGroup {
  country: string;
  provinces: ProvinceGroup[];
}

let destinationsPromise: Promise<DestinationItem[]> | null = null;
let lastFetchedAt = 0;
const CACHE_TTL_MS = 60_000;

/**
 * Fetches destinations from the backend (Supabase via Prisma) with a short
 * in-memory promise cache so Hero, TopCountries, and ExploreHero share one request.
 */
export async function fetchDestinations(): Promise<DestinationItem[]> {
  const now = Date.now();
  if (destinationsPromise && now - lastFetchedAt < CACHE_TTL_MS) {
    return destinationsPromise;
  }

  lastFetchedAt = now;
  destinationsPromise = api
    .get<DestinationItem[]>('/penginapan/destinations')
    .then((res) => (Array.isArray(res.data) ? res.data : []))
    .catch((err) => {
      destinationsPromise = null;
      throw err;
    });

  return destinationsPromise;
}

export function groupDestinationsByCountry(
  destinations: DestinationItem[],
): CountryGroup[] {
  const countryMap = new Map<string, Map<string, Set<string>>>();

  for (const item of destinations) {
    const country = item.negara?.trim();
    const province = item.provinsi?.trim();
    const district = item.daerah?.trim();
    if (!country || !province) continue;

    if (!countryMap.has(country)) {
      countryMap.set(country, new Map());
    }
    const provMap = countryMap.get(country)!;
    if (!provMap.has(province)) {
      provMap.set(province, new Set());
    }
    if (district) {
      provMap.get(province)!.add(district);
    }
  }

  return Array.from(countryMap.entries()).map(([country, provMap]) => ({
    country,
    provinces: Array.from(provMap.entries()).map(([name, districts]) => ({
      name,
      districts: Array.from(districts),
    })),
  }));
}
