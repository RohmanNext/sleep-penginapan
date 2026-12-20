'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FaMapMarkerAlt } from 'react-icons/fa';
import api from '@/lib/api';
import { fetchDestinations } from '@/lib/destinations';
import type { ApiProperty } from '@/types/api.types';

const COUNTRY_IMAGES: Record<string, string> = {
  indonesia: '/images/indonesia_premium.jpg',
  japan: '/images/jepang_premium.jpg',
  jepang: '/images/jepang_premium.jpg',
  'south korea': '/images/korea_selatan_fresh.jpg',
  'korea selatan': '/images/korea_selatan_fresh.jpg',
  thailand: '/images/thailand_premium.jpg',
};

interface CountryCard {
  name: string;
  image: string | null;
}

const TopCountries: React.FC = () => {
  const [countries, setCountries] = useState<CountryCard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      fetchDestinations(),
      api.get<ApiProperty[] | { penginapan?: ApiProperty[] }>('/penginapan'),
    ])
      .then(([destResult, propResult]) => {
        if (!active) return;

        const destinations =
          destResult.status === 'fulfilled' ? destResult.value : [];

        if (destResult.status === 'rejected') {
          console.error(
            'Failed to load countries from Supabase:',
            destResult.reason,
          );
        }

        const fallbackImages: Record<string, string> = {};
        if (propResult.status === 'fulfilled') {
          const raw = propResult.value.data;
          const list: ApiProperty[] = Array.isArray(raw)
            ? raw
            : raw?.penginapan || [];
          for (const item of list) {
            const countryKey = item.kategoriDestinasi?.negara
              ?.trim()
              .toLowerCase();
            const firstImage = item.image?.[0];
            if (countryKey && firstImage && !fallbackImages[countryKey]) {
              fallbackImages[countryKey] = firstImage;
            }
          }
        }

        const seen = new Set<string>();
        const list: CountryCard[] = [];
        for (const dest of destinations) {
          const name = dest.negara?.trim();
          const key = name?.toLowerCase();
          if (!name || !key || seen.has(key)) continue;
          seen.add(key);
          list.push({
            name,
            image: COUNTRY_IMAGES[key] ?? fallbackImages[key] ?? null,
          });
        }
        setCountries(list.slice(0, 4));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="w-full mb-24 px-4 sm:px-6">
      <h2 className="text-2xl md:text-3xl font-semibold mb-12 text-center">
        Top Countries
      </h2>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-64 w-full rounded-2xl border-[3px] border-black/10 bg-stone-100 animate-pulse"
            />
          ))}
        </div>
      ) : countries.length === 0 ? (
        <div className="text-center py-16 border-[3px] border-dashed border-black/20 rounded-3xl">
          <FaMapMarkerAlt className="mx-auto text-3xl text-stone-300 mb-3" />
          <p className="font-semibold uppercase text-xs text-stone-400">
            No destinations available yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {countries.map((country) => (
            <Link
              key={country.name}
              href={`/explore?negara=${encodeURIComponent(country.name)}`}
              className="relative h-64 w-full overflow-hidden rounded-2xl border-[3px] border-[#1a1a1a] shadow-[6px_6px_0px_0px_#1a1a1a] bg-stone-800 group hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
            >
              {country.image && (
                <Image
                  src={country.image}
                  alt={country.name}
                  fill
                  loading="lazy"
                  sizes="(max-width:768px) 100vw, (max-width:1200px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
              )}

              <div className="absolute inset-0 bg-linear-to-b from-black/60 via-transparent to-transparent" />

              <div className="relative z-10 p-6 text-white/90 backdrop-blur-[1px]">
                <h3 className="text-3xl font-semibold leading-none mb-1">
                  {country.name}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
};

export default TopCountries;
