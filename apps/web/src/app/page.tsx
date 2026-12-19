import Hero from '@/components/home/Hero';
import Sponsor from '@/components/home/Sponsor';
import Promos from '@/components/home/Cupon';
import TopCountries from '@/components/home/TopCountries';
import TrendProvinsi from '@/components/home/TrendProvinsi';
import FAQ from '@/components/home/FAQ';
import { FaTags, FaHandPointer, FaHeadset } from 'react-icons/fa';

export default function RootPage() {
  return (
    <div className="min-h-screen flex flex-col font-['Inter'] antialiased">
      <div className="grow pt-1 pb-16">
        {/* HERO */}
        <Hero />

        {/* SPONSOR */}
        <Sponsor />

        {/* PROMOS */}
        <Promos />

        {/* TOP COUNTRIES */}
        <TopCountries />

        {/* TREND */}
        <TrendProvinsi />

        {/* USP */}
        <section className="max-w-[1200px] mx-auto px-4 sm:px-6 mb-24 text-center">
          <h2 className="text-2xl md:text-3xl font-semibold mb-12">
            Why Choose This App
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            {/* CARD 1 */}
            <div className="border-[3px] border-[#1a1a1a] p-6 text-center bg-white shadow-[6px_6px_0px_0px_#1a1a1a] rounded-2xl cursor-default">
              <div className="w-16 h-16 bg-[#ffcc00] border-[3px] border-[#1a1a1a] flex items-center justify-center mx-auto mb-4 rounded-xl">
                <FaTags className="text-3xl text-black" />
              </div>

              <h3 className="text-xl font-semibold uppercase mb-2">
                PRICING
              </h3>

              <p className="font-semibold text-gray-400 text-sm">
                Best Rates Guaranteed. No hidden fees. Pay what you see.
              </p>
            </div>

            {/* CARD 2 */}
            <div className="border-[3px] border-[#1a1a1a] p-6 text-center bg-white shadow-[6px_6px_0px_0px_#1a1a1a] rounded-2xl cursor-default">
              <div className="w-16 h-16 bg-[#e63b2e] border-[3px] border-[#1a1a1a] flex items-center justify-center mx-auto mb-4 rounded-xl">
                <FaHandPointer className="text-3xl text-white" />
              </div>

              <h3 className="text-xl font-semibold uppercase mb-2">
                EASY
              </h3>

              <p className="font-semibold text-gray-400 text-sm">
                Simple Booking. Just three clicks and you are ready to explore.
              </p>
            </div>

            {/* CARD 3 */}
            <div className="border-[3px] border-[#1a1a1a] p-6 text-center bg-white shadow-[6px_6px_0px_0px_#1a1a1a] rounded-2xl cursor-default">
              <div className="w-16 h-16 bg-[#0055ff] border-[3px] border-[#1a1a1a] flex items-center justify-center mx-auto mb-4 rounded-xl">
                <FaHeadset className="text-3xl text-white" />
              </div>

              <h3 className="text-xl font-semibold uppercase mb-2">
                SUPPORT
              </h3>

              <p className="font-semibold text-gray-400 text-sm">
                24/7 Assistance. We have got your back wherever you wander.
              </p>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <FAQ />
      </div>
    </div>
  );
}
