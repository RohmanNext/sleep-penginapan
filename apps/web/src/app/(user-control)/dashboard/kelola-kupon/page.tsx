'use client';

export const dynamic = 'force-dynamic';

import { WithAdmin } from '@/hoc/WithAdmin';
import { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import { toast } from 'sonner';
import Link from 'next/link';
import {
  FaPlus,
  FaTags,
  FaExternalLinkAlt,
  FaEdit,
  FaTrash,
  FaTimes,
} from 'react-icons/fa';
import {
  adminActionDelete,
  adminActionEdit,
  adminActionIcon,
  adminActionView,
  adminPageSubtitle,
  adminPrimaryBtn,
  adminTableCell,
  tableCellMuted,
} from '../adminActionStyles';
import { ApiProperty, getErrorMessage } from '@/types/api.types';

interface CouponItem {
  id: string;
  code: string;
  discountPercent: number;
  penginapanId: string | null;
  penginapan?: {
    id: string;
    title: string;
  };
  expiredAt: string | null;
  link: string | null;
}

interface AccommodationItem {
  id: string;
  title: string;
}

function KelolaKuponPage() {
  const { user } = useAuthStore();
  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [accommodations, setAccommodations] = useState<AccommodationItem[]>([]);
  const [couponPage, setCouponPage] = useState(1);
  const [isCouponModalOpen, setIsCouponModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<CouponItem | null>(null);
  const [isSubmittingCoupon, setIsSubmittingCoupon] = useState(false);
  const [couponFormData, setCouponFormData] = useState<Partial<CouponItem>>({
    code: '',
    discountPercent: 0,
    penginapanId: '',
    expiredAt: '',
    link: '',
  });

  const fetchCoupons = useCallback(async () => {
    try {
      const { data } = await api.get<CouponItem[]>('/cupons', {
        params: { adminId: user?.id },
      });
      setCoupons(data || []);
    } catch (err) {
      console.error('Failed to load coupons:', err);
    }
  }, [user?.id]);

  const fetchAccommodations = async () => {
    try {
      const { data } = await api.get<ApiProperty[]>('/penginapan');
      setAccommodations(
        (data || []).map((item) => ({ id: item.id, title: item.title })),
      );
    } catch (err) {
      console.error('Failed to load stays:', err);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin' || user?.role === 'superadmin') {
      fetchCoupons();
      fetchAccommodations();
    }
  }, [user, fetchCoupons]);

  const handleEditCoupon = (cp: CouponItem) => {
    setEditingCoupon(cp);
    setCouponFormData({
      code: cp.code,
      discountPercent: cp.discountPercent,
      penginapanId: cp.penginapanId,
      expiredAt: cp.expiredAt ? cp.expiredAt.split('T')[0] : '',
      link: cp.link || '',
    });
    setIsCouponModalOpen(true);
  };

  const handleDeleteCoupon = async (id: string) => {
    if (!confirm('Are you sure you want to delete this coupon?')) return;
    try {
      await api.delete(`/cupons/${id}`);
      toast.success('Coupon deleted successfully');
      fetchCoupons();
    } catch {
      toast.error('Failed to delete coupon');
    }
  };

  const handleCouponSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingCoupon(true);
    try {
      const resolvedPenginapanId =
        user?.role === 'superadmin'
          ? null
          : couponFormData.penginapanId || null;
      const autoLink = resolvedPenginapanId
        ? `/explore/${resolvedPenginapanId}`
        : null;
      const payload = {
        penginapanId: resolvedPenginapanId,
        code: couponFormData.code?.toUpperCase(),
        discountPercent: Number(couponFormData.discountPercent) || 10,
        expiredAt: couponFormData.expiredAt
          ? new Date(couponFormData.expiredAt).toISOString()
          : null,
        link: autoLink,
      };
      if (editingCoupon) {
        await api.put(`/cupons/${editingCoupon.id}`, payload);
        toast.success('Coupon updated successfully');
      } else {
        await api.post('/cupons', payload);
        toast.success('New coupon created successfully');
      }
      setIsCouponModalOpen(false);
      setEditingCoupon(null);
      fetchCoupons();
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Failed to save coupon'));
    } finally {
      setIsSubmittingCoupon(false);
    }
  };

  const isAdmin = user?.role === 'admin';
  const isSuperAdmin = user?.role === 'superadmin';
  const hasAccess = user && (isAdmin || isSuperAdmin);
  const totalPages = Math.ceil(coupons.length / 10) || 1;
  const agedCoupons = coupons.slice((couponPage - 1) * 10, couponPage * 10);
  const pagedCoupons = agedCoupons;
  const selectedPenginapan = accommodations.find(
    (a) => a.id === couponFormData.penginapanId,
  );

  // Set of stay IDs that already have a coupon (enforce 1 coupon per stay)
  const penginapanWithCoupon = new Set(
    coupons
      .filter((cp) => cp.penginapanId !== null)
      .map((cp) => cp.penginapanId as string),
  );

  // Available stays without a coupon yet
  const availableAccommodations = accommodations.filter(
    (a) => !penginapanWithCoupon.has(a.id),
  );

  const openAddModal = () => {
    if (isAdmin && availableAccommodations.length === 0) {
      toast.error('All of your stays already have a coupon.', {
        description:
          'Delete an existing coupon first before creating a new one.',
      });
      return;
    }
    setEditingCoupon(null);
    setCouponFormData({
      code: '',
      discountPercent: 0,
      penginapanId: availableAccommodations[0]?.id || '',
      expiredAt: '',
      link: '',
    });
    setIsCouponModalOpen(true);
  };

  return hasAccess ? (
    <div className="bg-white border-[3px] border-black px-3 py-4 sm:px-4 sm:py-5 md:p-6 rounded-2xl shadow-[6px_6px_0px_0px_black] h-217.5 flex flex-col overflow-y-auto justify-between">
      {/* Header */}
      <div className="] border-black pb-4 mb-4 flex justify-between items-center shrink-0 gap-2">
        <div>
          <h2 className="text-base sm:text-lg md:text-2xl font-semibold uppercase tracking-tight">
            Manage Coupons
          </h2>
          <p className={adminPageSubtitle}>
            Manage all active stay discount coupons ({coupons.length} Coupons)
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className={`${adminPrimaryBtn} px-2.5 py-1.5 sm:px-3.5 sm:py-2 text-[9px] sm:text-[10px]`}
        >
          <FaPlus
            className="text-xs sm:text-sm shrink-0 text-inherit"
            aria-hidden
          />
          <span className="hidden sm:inline">Add Coupon</span>
          <span className="sm:hidden">Add</span>
        </button>
      </div>

      {/* Table / Empty State */}
      <div className="grow overflow-y-auto mb-4">
        {coupons.length === 0 ? (
          <div className="bg-stone-50 border-2 border-dashed border-black/20 p-8 sm:p-12 text-center rounded-2xl h-full flex flex-col items-center justify-center">
            <FaTags
              className="text-4xl sm:text-5xl text-stone-500 mb-3"
              aria-hidden
            />
            <h3 className="text-sm sm:text-base font-semibold uppercase text-stone-600 mb-1">
              No coupons configured yet
            </h3>
          </div>
        ) : (
          <div className="border-2 border-black rounded-xl overflow-hidden bg-stone-50">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs min-w-125">
                <thead>
                  <tr className="bg-black text-white text-[8px] sm:text-[9px] font-semibold uppercase tracking-wider">
                    <th className="p-2 sm:p-3">Stay Name</th>
                    <th className="p-2 sm:p-3">Coupon Code</th>
                    <th className="p-2 sm:p-3">Discount (%)</th>
                    <th className="p-2 sm:p-3">Valid Until</th>
                    <th className="p-2 sm:p-3">Stay Link</th>
                    <th className="p-2 sm:p-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedCoupons.map((cp: CouponItem) => {
                    const expiredLabel = cp.expiredAt
                      ? new Date(cp.expiredAt).toLocaleDateString('en-US')
                      : 'Forever';
                    const exploreHref = cp.penginapanId
                      ? `/explore/${cp.penginapanId}`
                      : null;

                    return (
                      <tr
                        key={cp.id}
                        className="border-black/10 last:border-0 hover:bg-stone-100 transition-colors"
                      >
                        <td
                          className={`p-2 sm:p-3 truncate max-w-25 sm:max-w-37.5 ${adminTableCell}`}
                        >
                          {cp.penginapan?.title || (
                            <span className="text-stone-500">Global</span>
                          )}
                        </td>
                        <td
                          className={`p-2 sm:p-3 font-mono ${adminTableCell}`}
                        >
                          {cp.code}
                        </td>
                        <td className={`p-2 sm:p-3 ${adminTableCell}`}>
                          {cp.discountPercent}%
                        </td>
                        <td className={`p-2 sm:p-3 ${tableCellMuted}`}>
                          {expiredLabel}
                        </td>
                        <td className="p-2 sm:p-3 text-[8px] sm:text-[9px]">
                          {exploreHref ? (
                            <Link
                              href={exploreHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="View stay"
                              aria-label="View stay"
                              className={adminActionView}
                            >
                              <FaExternalLinkAlt
                                className={`${adminActionIcon} text-inherit`}
                              />
                            </Link>
                          ) : (
                            <span
                              className={`${tableCellMuted} font-semibold`}
                            >
                              -
                            </span>
                          )}
                        </td>
                        <td className="p-2 sm:p-3 text-center">
                          <div className="flex gap-1.5 sm:gap-2 justify-center">
                            <button
                              type="button"
                              onClick={() => handleEditCoupon(cp)}
                              title="Edit coupon"
                              aria-label="Edit coupon"
                              className={adminActionEdit}
                            >
                              <FaEdit
                                className={`${adminActionIcon} text-inherit`}
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCoupon(cp.id)}
                              title="Delete coupon"
                              aria-label="Delete coupon"
                              className={adminActionDelete}
                            >
                              <FaTrash
                                className={`${adminActionIcon} text-inherit`}
                              />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Pagination */}
      {coupons.length > 0 && (
        <div className="flex justify-between items-center pt-3 border-black bg-stone-50/50 p-2 sm:p-2.5 rounded-xl border-2 shrink-0 gap-2">
          <button
            disabled={couponPage === 1}
            onClick={() => setCouponPage((p) => Math.max(1, p - 1))}
            className="px-2 py-1 sm:px-3 sm:py-1.5 border-2 border-black rounded-lg font-semibold text-[8px] sm:text-[9px] uppercase bg-white disabled:opacity-40 shadow-[1.5px_1.5px_0px_0px_black] cursor-pointer"
          >
            Previous
          </button>
          <span className="font-semibold text-[9px] sm:text-[10px] uppercase text-center">
            Page {couponPage} of {totalPages}
          </span>
          <button
            disabled={couponPage >= totalPages}
            onClick={() => setCouponPage((p) => Math.min(totalPages, p + 1))}
            className="px-2 py-1 sm:px-3 sm:py-1.5 border-2 border-black rounded-lg font-semibold text-[8px] sm:text-[9px] uppercase bg-white disabled:opacity-40 shadow-[1.5px_1.5px_0px_0px_black] cursor-pointer"
          >
            Next
          </button>
        </div>
      )}

      {/* Modal */}
      {isCouponModalOpen && (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#f5f0e8] border-[5px] border-black w-full max-w-137.5 rounded-3xl shadow-[15px_15px_0px_0px_black] overflow-hidden">
            <div className="bg-black text-white p-5 flex justify-between items-center">
              <h2 className="text-xl font-semibold uppercase">
                {editingCoupon ? 'Edit Coupon' : 'Add New Coupon'}
              </h2>
              <button
                type="button"
                onClick={() => setIsCouponModalOpen(false)}
                title="Close"
                aria-label="Close"
                className="text-xl text-white font-semibold hover:text-[#ffcc00] cursor-pointer inline-flex items-center justify-center"
              >
                <FaTimes className="text-inherit" />
              </button>
            </div>

            <form
              onSubmit={handleCouponSubmit}
              className="p-6 space-y-4 max-h-[75vh] overflow-y-auto"
            >
              {/* Superadmin notice */}
              {isSuperAdmin && (
                <div className="bg-yellow-100 p-3 rounded-xl border-2 border-yellow-400">
                  <p className="text-[10px] font-semibold uppercase text-yellow-800">
                    Global Coupon (Valid for all stays)
                  </p>
                  <p className="text-[9px] font-semibold text-yellow-700 mt-1">
                    No specific stay link is required for global coupons.
                  </p>
                </div>
              )}

              {/* Admin: choose stay */}
              {isAdmin && (
                <div>
                  <label className="block font-semibold uppercase text-[9px] mb-1 text-stone-500">
                    Select Stay
                  </label>
                  <select
                    required
                    value={couponFormData.penginapanId || ''}
                    onChange={(e) =>
                      setCouponFormData({
                        ...couponFormData,
                        penginapanId: e.target.value,
                      })
                    }
                    className="w-full bg-white border-2 border-black p-2.5 text-xs rounded-xl outline-none font-semibold text-[10px] uppercase cursor-pointer"
                  >
                    <option value="">-- Select Stay --</option>
                    {(editingCoupon
                      ? accommodations
                      : availableAccommodations
                    ).map((it) => (
                      <option key={it.id} value={it.id}>
                        {it.title.toUpperCase()}
                      </option>
                    ))}
                  </select>
                  {!editingCoupon && availableAccommodations.length === 0 && (
                    <p className="text-[9px] font-semibold text-red-500 uppercase mt-1">
                      All stays already have a coupon.
                    </p>
                  )}
                </div>
              )}

              {/* SuperAdmin: hidden penginapan field but set to null */}
              {isSuperAdmin && <input type="hidden" value="" />}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold uppercase text-[9px] mb-1 text-stone-500">
                    Coupon Code
                  </label>
                  <input
                    required
                    type="text"
                    value={couponFormData.code || ''}
                    onChange={(e) =>
                      setCouponFormData({
                        ...couponFormData,
                        code: e.target.value.toUpperCase(),
                      })
                    }
                    className="w-full bg-white border-2 border-black p-2.5 text-xs rounded-xl outline-none uppercase font-mono font-semibold"
                  />
                </div>
                <div>
                  <label className="block font-semibold uppercase text-[9px] mb-1 text-stone-500">
                    Discount (%)
                  </label>
                  <input
                    required
                    type="number"
                    min={1}
                    max={100}
                    value={couponFormData.discountPercent || ''}
                    onChange={(e) =>
                      setCouponFormData({
                        ...couponFormData,
                        discountPercent: Number(e.target.value),
                      })
                    }
                    className="w-full bg-white border-2 border-black p-2.5 text-xs rounded-xl outline-none font-semibold"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block font-semibold uppercase text-[9px] mb-1 text-stone-500">
                    🗓️ Expires On
                  </label>
                  <input
                    type="date"
                    value={couponFormData.expiredAt || ''}
                    onChange={(e) =>
                      setCouponFormData({
                        ...couponFormData,
                        expiredAt: e.target.value,
                      })
                    }
                    className="w-full bg-white border-2 border-black p-2.5 text-xs rounded-xl outline-none font-semibold"
                  />
                </div>
              </div>

              {/* Admin only: coupon box preview */}
              {isAdmin && couponFormData.penginapanId && (
                <div>
                  <label className="block font-semibold uppercase text-[9px] mb-2 text-stone-500">
                    Coupon Preview
                  </label>
                  <div className="bg-[#ffcc00] border-[3px] border-black rounded-2xl shadow-[5px_5px_0px_0px_black] p-4 relative overflow-hidden">
                    <div className="absolute -left-3 bottom-10 w-6 h-6 rounded-full bg-[#f5f0e8] border-[3px] border-black z-20" />
                    <div className="absolute -right-3 bottom-10 w-6 h-6 rounded-full bg-[#f5f0e8] border-[3px] border-black z-20" />
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <span className="text-[8px] font-semibold uppercase bg-black/10 px-2 py-0.5 rounded border border-black/10 tracking-wider">
                          Stay Coupon
                        </span>
                        <h3 className="text-sm font-semibold uppercase mt-2 leading-tight tracking-tight truncate max-w-45">
                          {selectedPenginapan?.title || 'Stay'}
                        </h3>
                      </div>
                      <div className="bg-black text-[#ffcc00] border-2 border-black rounded-full w-14 h-14 flex flex-col items-center justify-center shrink-0 shadow-[2px_2px_0px_0px_black]">
                        <span className="text-[7px] font-semibold uppercase leading-none">
                          OFF
                        </span>
                        <span className="font-semibold text-sm leading-tight">
                          {couponFormData.discountPercent || 0}%
                        </span>
                      </div>
                    </div>
                    <div className="border-dashed border-black/30 my-2" />
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[7px] font-semibold text-black/45 uppercase leading-none">
                          Promo Code
                        </span>
                        <p className="text-xs font-semibold uppercase tracking-wider font-mono mt-0.5">
                          {couponFormData.code || '—'}
                        </p>
                      </div>
                      {couponFormData.expiredAt && (
                        <span className="text-[8px] font-semibold text-black/60 uppercase">
                          until{' '}
                          {new Date(
                            couponFormData.expiredAt,
                          ).toLocaleDateString('en-US')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmittingCoupon}
                className="w-full py-3 bg-black text-white font-semibold uppercase text-xs tracking-wider hover:bg-[#ffcc00] hover:text-black transition-all rounded-xl border-2 border-black shadow-[4px_4px_0px_0px_black] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:active:translate-x-0 disabled:active:translate-y-0 disabled:shadow-[4px_4px_0px_0px_black]"
              >
                {isSubmittingCoupon
                  ? 'Processing...'
                  : editingCoupon
                    ? 'Save Changes'
                    : 'Create New Coupon'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  ) : (
    <div className="bg-white border-[3px] border-black p-8 rounded-2xl shadow-[6px_6px_0px_0px_black] text-center">
      <p className="font-semibold uppercase text-sm text-red-500">
        Access denied. Admins only.
      </p>
    </div>
  );
}

export default WithAdmin(KelolaKuponPage);
