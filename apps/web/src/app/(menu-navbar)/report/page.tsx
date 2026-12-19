'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { MapPin, Mail, Phone, Send } from 'lucide-react';
import api from '@/lib/api';
import { getErrorMessage } from '@/types/api.types';

const ReportPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !formData.name ||
      !formData.email ||
      !formData.subject ||
      !formData.message
    ) {
      toast.error('Please fill in all fields!');
      return;
    }

    try {
      setIsSubmitting(true);
      await api.post('/report/send-report', formData);
      toast.success('Report Sent!', {
        description:
          'Your report has been successfully delivered to our admin team and will be processed shortly.',
      });

      setFormData({
        name: '',
        email: '',
        subject: '',
        message: '',
      });
    } catch (err: unknown) {
      console.error(err);
      toast.error(
        getErrorMessage(err, 'Failed to send report. Please try again.'),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f0e8] pt-12 pb-60 px-6 font-['Space_Grotesk'] antialiased">
      <div className="max-w-[1000px] mx-auto">
        {/* Header */}
        <h1 className="text-2xl md:text-3xl font-semibold mb-12 text-center uppercase">
          Report
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Info Side */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border-[3px] border-black p-6 rounded-2xl shadow-[6px_6px_0px_0px_black]">
              <h3 className="text-lg font-semibold uppercase mb-4 tracking-tight">
                Contact Information
              </h3>
              <p className="text-stone-600 text-xs font-semibold uppercase tracking-wider mb-6">
                We are ready to help you resolve any issues with your stay.
              </p>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#ffcc00] border-2 border-black flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-black" />
                  </div>
                  <div>
                    <p className="text-[8px] font-semibold uppercase opacity-40 leading-none">
                      Headquarters
                    </p>
                    <p className="text-xs font-semibold uppercase mt-0.5">
                      Jakarta, Indonesia
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#0055ff] border-2 border-black flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-[8px] font-semibold uppercase opacity-40 leading-none">
                      Official Email
                    </p>
                    <p className="text-xs font-semibold mt-0.5">
                      support@trips.com
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#e63b2e] border-2 border-black flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-[8px] font-semibold uppercase opacity-40 leading-none">
                      Phone Support
                    </p>
                    <p className="text-xs font-semibold uppercase mt-0.5">
                      +62 21-1234-5678
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Tips */}
            <div className="bg-black text-white p-6 rounded-2xl border-[3px] border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,0.15)]">
              <h4 className="font-semibold uppercase text-[#ffcc00] text-sm mb-2 tracking-tight">
                Important
              </h4>
              <p className="text-[10px] opacity-80 font-semibold uppercase leading-relaxed">
                For issues related to transactions or refunds, please include
                your Booking ID in the report subject line to speed up
                resolution.
              </p>
            </div>
          </div>

          {/* Form Side */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="bg-white border-[3px] border-black p-8 rounded-2xl shadow-[6px_6px_0px_0px_black] space-y-6"
            >
              <div>
                <label className="block text-[9px] font-semibold uppercase opacity-60 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Enter your full name"
                  className="w-full bg-stone-50 border-2 border-black p-3 font-semibold text-xs rounded-xl outline-none focus:bg-white focus:ring-4 focus:ring-[#ffcc00]/20 transition-all placeholder:text-stone-300"
                />
              </div>

              <div>
                <label className="block text-[9px] font-semibold uppercase opacity-60 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder="name@example.com"
                  className="w-full bg-stone-50 border-2 border-black p-3 font-semibold text-xs rounded-xl outline-none focus:bg-white focus:ring-4 focus:ring-[#ffcc00]/20 transition-all placeholder:text-stone-300"
                />
              </div>

              <div>
                <label className="block text-[9px] font-semibold uppercase opacity-60 mb-2">
                  Report Subject
                </label>
                <input
                  type="text"
                  value={formData.subject}
                  onChange={(e) =>
                    setFormData({ ...formData, subject: e.target.value })
                  }
                  placeholder="Example: Payment Issue / Booking ID"
                  className="w-full bg-stone-50 border-2 border-black p-3 font-semibold text-xs rounded-xl outline-none focus:bg-white focus:ring-4 focus:ring-[#ffcc00]/20 transition-all placeholder:text-stone-300"
                />
              </div>

              <div>
                <label className="block text-[9px] font-semibold uppercase opacity-60 mb-2">
                  Report Message
                </label>
                <textarea
                  rows={5}
                  value={formData.message}
                  onChange={(e) =>
                    setFormData({ ...formData, message: e.target.value })
                  }
                  placeholder="Describe your issue in detail..."
                  className="w-full bg-stone-50 border-2 border-black p-3 font-semibold text-xs rounded-xl outline-none focus:bg-white focus:ring-4 focus:ring-[#ffcc00]/20 transition-all placeholder:text-stone-300 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 bg-black text-white hover:bg-[#ffcc00] hover:text-black font-semibold uppercase text-xs tracking-widest border-2 border-black rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>{isSubmitting ? 'Sending...' : 'Send Report'}</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportPage;
