"use client";

export const dynamic = 'force-dynamic';

import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/authStore";
import Link from "next/link";
import { toast } from "sonner";
import Image from "next/image";
import { FaBookmark, FaHeart, FaMapMarkerAlt } from "react-icons/fa";
import api from "@/lib/api";
import { ApiProperty, ApiUser, getErrorMessage } from "@/types/api.types";

interface SavedStayItem {
  id: string;
  title: string;
  location: string;
  price: number;
  rating: number | string;
  image: string;
  type?: string;
}

const mapSavedStay = (prop: ApiProperty): SavedStayItem => ({
  id: prop.id,
  title: prop.title,
  location: prop.kategoriDestinasi
    ? `${prop.kategoriDestinasi.daerah}, ${prop.kategoriDestinasi.provinsi}`
    : prop.address || "",
  price: prop.kategoriKamar?.[0] ? Number(prop.kategoriKamar[0].harga) : 0,
  rating: prop.ratingRataRata ?? "New",
  image: prop.image?.[0] || "/images/avatar.svg",
  type: "penginapan",
});

const SavePenginapanPage: React.FC = () => {
  const { user } = useAuthStore();
  const [savedHotels, setSavedHotels] = useState<SavedStayItem[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

  useEffect(() => {
    const loadSavedStays = async () => {
      if (!user) return;
      try {
        const { data } = await api.get<ApiUser>(`/users/${user.id}`);
        if (Array.isArray(data.savedPenginapan)) {
          const mapped = data.savedPenginapan.map(mapSavedStay);
          setSavedHotels(mapped);
          localStorage.setItem(`saved_hotels_${user.id}`, JSON.stringify(mapped));
          return;
        }
      } catch {
        // Fallback to localStorage if backend request fails
      }
      const list = JSON.parse(
        localStorage.getItem(`saved_hotels_${user.id}`) || "[]",
      ) as SavedStayItem[];
      setSavedHotels(list);
    };
    loadSavedStays();
  }, [user]);

  const handleRemoveSave = async (id: string) => {
    if (!user) return;
    try {
      await api.post(`/users/${user.id}/unsave`, { penginapanId: id });
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Failed to update saved stays."));
    }
    const updated = savedHotels.filter((h) => h.id !== id);
    localStorage.setItem(`saved_hotels_${user.id}`, JSON.stringify(updated));
    setSavedHotels(updated);
    toast.success("Stay removed from saved list.");
  };

  const totalPages = Math.ceil(savedHotels.length / itemsPerPage) || 1;
  const pagedHotels = savedHotels.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  if (!user) return null;

  return (
    <div className="bg-white border-[3px] border-black px-3 py-4 sm:px-4 sm:py-5 md:p-6 rounded-2xl shadow-[6px_6px_0px_0px_black] h-217.5 flex flex-col">

      {/* Header */}
      <div className="] border-black pb-4 mb-4 shrink-0">
        <h2 className="text-xl md:text-2xl font-semibold uppercase tracking-tight">Saved Stays</h2>
        <p className="text-[9px] text-blue-600 font-semibold uppercase tracking-widest mt-0.5">
          Your saved favorite stays ({savedHotels.length})
        </p>
      </div>

      {/* Content */}
      <div className="grow overflow-y-auto mb-4">
        {savedHotels.length === 0 ? (
          <div className="bg-stone-50 border-2 border-dashed border-black/20 p-12 text-center rounded-2xl h-full flex flex-col items-center justify-center">
            <FaBookmark className="text-5xl text-stone-400 mb-3" />
            <h3 className="text-base font-semibold uppercase text-black mb-1">No saved stays yet</h3>
            <p className="text-stone-500 font-semibold text-xs uppercase max-w-sm mb-6 text-center">
              Save your favorite stays while exploring to find them easily here.
            </p>
            <Link
              href="/explore?type=penginapan"
              className="bg-[#ffcc00] text-black border-2 border-black px-6 py-2.5 rounded-xl font-semibold text-xs uppercase shadow-[3px_3px_0px_0px_black] hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all cursor-pointer"
            >
              Start Exploring
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4 auto-rows-fr">
            {pagedHotels.map((item) => (
              <div
                key={item.id}
                className="bg-white border-[3px] border-black shadow-[3px_3px_0px_0px_black] hover:-translate-x-px hover:-translate-y-px hover:shadow-[5px_5px_0px_0px_black] transition-all rounded-xl overflow-hidden flex flex-col group relative"
              >
                {/* Image */}
                <div className="relative h-28 overflow-hidden border-black shrink-0">
                 <Image
  src={item.image}
  alt={item.title}
  width={500}
  height={300}
  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-300"
/>
                  <div className="absolute top-1.5 left-1.5 bg-white border-2 border-black px-1.5 py-0.5 text-[8px] font-semibold uppercase shadow-[1px_1px_0px_0px_black] flex items-center gap-0.5">
                    <span className="text-[#ffcc00]">★</span> {item.rating}
                  </div>
                  <button
                    onClick={() => handleRemoveSave(item.id)}
                    aria-label="Remove saved stay"
                    title="Remove saved stay"
                    className="absolute top-1.5 right-1.5 w-7 h-7 sm:w-6 sm:h-6 bg-white border-2 border-black rounded-md flex items-center justify-center text-[#e63b2e] hover:bg-[#e63b2e] hover:text-white shadow-[1px_1px_0px_0px_black] hover:shadow-none transition-all cursor-pointer z-10"
                  >
                    <FaHeart className="text-[11px] font-semibold" />
                  </button>
                </div>

                {/* Info */}
                <div className="p-2.5 flex flex-col justify-between grow">
                  <div>
                    <h3 className="font-semibold text-black text-[10px] uppercase truncate leading-tight group-hover:text-blue-600 transition-colors">
                      {item.title}
                    </h3>
                    <div className="flex items-center gap-0.5 text-stone-500 mt-1">
                      <FaMapMarkerAlt className="text-[9px] text-stone-400" />
                      <span className="text-[7px] font-semibold uppercase tracking-wider truncate">{item.location}</span>
                    </div>
                  </div>
                  <div className="pt-2 flex justify-between items-center mt-1.5">
                    <div className="flex flex-col">
                      <span className="text-[6px] font-semibold text-stone-400 uppercase leading-none">Starting from</span>
                      <span className="text-[11px] font-semibold text-black mt-0.5">Rp {Number(item.price).toLocaleString("en-US")}</span>
                    </div>
                    <Link
                      href={`/explore/${item.id}?type=${item.type || "penginapan"}`}
                      className="bg-blue-600 group-hover:bg-[#ffcc00] text-white group-hover:text-black px-2 py-1 sm:px-2.5 sm:py-1 rounded-lg border-2 border-black font-semibold text-[7px] uppercase shadow-[2px_2px_0px_0px_black] group-hover:shadow-[1px_1px_0px_0px_black] transition-all"
                    >
                      Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pagination — fixed at bottom */}
      {savedHotels.length > 0 && (
        <div className="flex justify-between items-center pt-3 border-black bg-stone-50/50 p-2 sm:p-2.5 rounded-xl border-2 shrink-0 gap-2">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="px-2 py-1 sm:px-3 sm:py-1.5 border-2 border-black rounded-lg font-semibold text-[8px] sm:text-[9px] uppercase bg-white disabled:opacity-40 shadow-[1.5px_1.5px_0px_0px_black] cursor-pointer"
          >
            Previous
          </button>
          <span className="font-semibold text-[9px] sm:text-[10px] uppercase text-center">
            Page {currentPage} of {totalPages}
          </span>
          <button
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="px-2 py-1 sm:px-3 sm:py-1.5 border-2 border-black rounded-lg font-semibold text-[8px] sm:text-[9px] uppercase bg-white disabled:opacity-40 shadow-[1.5px_1.5px_0px_0px_black] cursor-pointer"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default SavePenginapanPage;
