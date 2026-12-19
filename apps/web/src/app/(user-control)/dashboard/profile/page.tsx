"use client";

export const dynamic = 'force-dynamic';

import { useState, useEffect } from "react";
import { mapApiUser, useAuthStore } from "@/store/authStore";
import { toast } from "sonner";
import Image from "next/image";
import api from "@/lib/api";
import { ApiUser, getErrorMessage } from "@/types/api.types";

const ProfilePage: React.FC = () => {
  const { user, setUser } = useAuthStore();
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [profileForm, setProfileForm] = useState({
    name: "",
    age: "",
    phone: "",
    address: "",
    avatar: ""
  });

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || "",
        age: user.age ? String(user.age) : "",
        phone: user.phone || "",
        address: user.address || "",
        avatar: user.avatar || ""
      });
      setAvatarFile(null);
    }
  }, [user]);

  if (!user) return null;

  const handleSaveProfile = async () => {
    if (!profileForm.name.trim()) {
      toast.error("Full name is required!");
      return;
    }

    setIsSaving(true);
    try {
      let updatedApiUser: ApiUser | null = null;
      if (avatarFile) {
        const formData = new FormData();
        formData.append("nama", profileForm.name.trim());
        formData.append("address", profileForm.address.trim());
        formData.append("profileImage", avatarFile);
        const { data } = await api.put<{ user: ApiUser }>(`/users/${user.id}`, formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        updatedApiUser = data.user;
      } else {
        const { data } = await api.put<{ user: ApiUser }>(`/users/${user.id}`, {
          nama: profileForm.name.trim(),
          address: profileForm.address.trim(),
        });
        updatedApiUser = data.user;
      }

      const mapped = updatedApiUser ? mapApiUser(updatedApiUser) : user;
      const updatedUser = {
        ...user,
        ...mapped,
        name: profileForm.name.trim(),
        nama: profileForm.name.trim(),
        age: Number(profileForm.age) || undefined,
        phone: profileForm.phone,
        address: profileForm.address,
        avatar: updatedApiUser?.profileImage || profileForm.avatar || mapped.avatar,
      };
      setUser(updatedUser);
      setAvatarFile(null);
      setIsEditingProfile(false);
      toast.success("Profile updated successfully!");
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Failed to update profile."));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-white border-[3px] border-black px-3 py-4 sm:px-4 sm:py-5 md:p-6 rounded-2xl shadow-[6px_6px_0px_0px_black] space-y-6 h-217.5 overflow-y-auto">
      <div className="] border-black pb-4 mb-4 flex justify-between items-center shrink-0 gap-2">
        <div>
          <h2 className="sm:text-lg md:text-2xl font-semibold uppercase tracking-tight">User Profile</h2>
          <p className="text-[8px] sm:text-[9px] text-blue-600 font-semibold uppercase tracking-widest mt-0.5">
            Your official account details</p>
        </div>
        {!isEditingProfile && (
          <button
            onClick={() => setIsEditingProfile(true)}
            className="bg-[#ffcc00] text-black border-2 border-black px-4 py-2 rounded-xl font-semibold text-xs uppercase shadow-[3px_3px_0px_0px_black] hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm font-semibold">edit</span>
            Edit Profile
          </button>
        )}
      </div>

      {isEditingProfile ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2 space-y-1">
              <label className="block text-[9px] font-semibold uppercase text-stone-500">Avatar Image (Upload File or URL)</label>
              <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
                <div className="w-16 h-16 border-[3px] border-black rounded-full overflow-hidden shrink-0 shadow-[2px_2px_0px_0px_black] bg-white relative self-center">
                 <Image
  src={profileForm.avatar || "/images/avatar.svg"}
  alt="Preview"
  width={100}
  height={100}
  className="w-full h-full object-cover"
/>                </div>
                <div className="grow space-y-2">
                  <input
                    type="text"
                    value={profileForm.avatar}
                    onChange={e => {
                      setAvatarFile(null);
                      setProfileForm({ ...profileForm, avatar: e.target.value });
                    }}
                    placeholder="Paste image URL here..."
                    className="w-full bg-stone-50 border-2 border-black p-3 rounded-xl font-semibold text-xs outline-none focus:ring-4 focus:ring-[#ffcc00]/20 focus:bg-white transition-all"
                  />
                  <div className="flex items-center gap-2">
                    <label className="bg-black text-white hover:bg-[#ffcc00] hover:text-black border-2 border-black px-4 py-2 rounded-xl font-semibold text-[9px] uppercase shadow-[2.5px_2.5px_0px_0px_black] hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all cursor-pointer text-center inline-block">
                      📤 Upload Photo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setAvatarFile(file);
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setProfileForm(prev => ({ ...prev, avatar: reader.result as string }));
                              toast.success("Profile photo loaded!");
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                    </label>
                    {profileForm.avatar && (
                      <button
                        type="button"
                        onClick={() => {
                          setAvatarFile(null);
                          setProfileForm(prev => ({ ...prev, avatar: "" }));
                        }}
                        className="cursor-pointer ml-2 text-[9px] font-semibold uppercase text-red-600 hover:underline"
                      >
                        Remove Photo
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="profile-name" className="block text-[9px] font-semibold uppercase text-stone-500 mb-1.5">Full Name</label>
              <input id="profile-name" name="profile-name" title="Full Name" placeholder="Enter full name" type="text" value={profileForm.name} onChange={e => setProfileForm({ ...profileForm, name: e.target.value })} className="w-full bg-stone-50 border-2 border-black p-3 font-semibold text-xs rounded-xl outline-none focus:ring-4 focus:ring-[#ffcc00]/20 focus:bg-white transition-all" />
            </div>

            <div>
              <label htmlFor="profile-age" className="block text-[9px] font-semibold uppercase text-stone-500 mb-1.5">Age</label>
              <input
                id="profile-age"
                name="profile-age"
                title="Age"
                placeholder="Enter age"
                type="number"
                value={profileForm.age}
                onChange={e => setProfileForm({ ...profileForm, age: e.target.value })}
                className="w-full bg-stone-50 border-2 border-black p-3 font-semibold text-xs rounded-xl outline-none focus:ring-4 focus:ring-[#ffcc00]/20 focus:bg-white transition-all"
              />
            </div>

            <div>
              <label htmlFor="profile-phone" className="block text-[9px] font-semibold uppercase text-stone-500 mb-1.5">Phone Number</label>
              <input
                id="profile-phone"
                name="profile-phone"
                title="Phone Number"
                placeholder="Enter phone number"
                type="text"
                value={profileForm.phone}
                onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="w-full bg-stone-50 border-2 border-black p-3 font-semibold text-xs rounded-xl outline-none focus:ring-4 focus:ring-[#ffcc00]/20 focus:bg-white transition-all"
              />
            </div>

            <div>
              <label htmlFor="profile-email" className="block text-[9px] font-semibold uppercase text-stone-500 mb-1.5">Email Address (Read Only)</label>
              <input id="profile-email" name="profile-email" type="email" readOnly value={user.email} title="Email Address" placeholder="Your email address" aria-readonly="true" className="w-full bg-stone-100 border-2 border-black/20 p-3 font-semibold text-xs rounded-xl outline-none" />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="profile-address" className="block text-[9px] font-semibold uppercase text-stone-500 mb-1.5">Address</label>
              <textarea
                id="profile-address"
                rows={3}
                title="Address"
                placeholder="Enter residential address"
                value={profileForm.address}
                onChange={e => setProfileForm({ ...profileForm, address: e.target.value })}
                className="w-full bg-stone-50 border-2 border-black p-3 font-semibold text-xs rounded-xl outline-none focus:ring-4 focus:ring-[#ffcc00]/20 focus:bg-white transition-all"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-black/5">
            <button
              onClick={handleSaveProfile}
              disabled={isSaving}
              className="bg-black text-white px-6 py-2.5 rounded-xl font-semibold text-xs uppercase shadow-[3px_3px_0px_0px_rgba(255,204,0,1)] hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all cursor-pointer border-2 border-black disabled:opacity-50"
            >
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
            <button
              onClick={() => {
                setAvatarFile(null);
                setProfileForm({ name: user.name || "", age: user.age ? String(user.age) : "", phone: user.phone || "", address: user.address || "", avatar: user.avatar || "" });
                setIsEditingProfile(false);
              }}
              className="bg-white border-2 border-black px-6 py-2.5 rounded-xl font-semibold text-xs uppercase shadow-[3px_3px_0px_0px_black] hover:shadow-none hover:translate-x-0.5 hover:translate-y-0.5 transition-all cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="flex flex-col items-center justify-center p-6 bg-stone-50 border-2 border-black rounded-2xl shadow-[4px_4px_0px_0px_black] text-center lg:col-span-1">
            <div className="w-24 h-24 border-[3px] border-black rounded-full overflow-hidden mb-4 bg-white relative">
              <Image
  src={user.avatar || "/images/avatar.svg"}
  alt="avatar"
  width={100}
  height={100}
  className="w-full h-full object-cover grayscale"
/>            </div>
            <h4 className="font-semibold text-lg uppercase leading-none tracking-tight">{user.name || "N/A"}</h4>
            <p className="text-[9px] font-semibold text-stone-400 uppercase tracking-widest mt-1.5 bg-black px-2 py-0.5 rounded border border-black">{user.role}</p>
            <p className="text-xs text-stone-500 font-semibold mt-4">Member since May 2026</p>
          </div>

          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-stone-50 border-2 border-black p-4 rounded-xl shadow-[2px_2px_0px_0px_black] flex flex-col justify-center">
              <label className="text-[8px] font-semibold uppercase text-stone-400 mb-0.5">👤 Full Name</label>
              <span className="font-semibold text-sm text-black">{user.name || "-"}</span>
            </div>
            <div className="bg-stone-50 border-2 border-black p-4 rounded-xl shadow-[2px_2px_0px_0px_black] flex flex-col justify-center">
              <label className="text-[8px] font-semibold uppercase text-stone-400 mb-0.5">🎂 Age</label>
              <span className="font-semibold text-sm text-black">{user.age ? `${user.age} yrs` : "-"}</span>
            </div>
            <div className="bg-stone-50 border-2 border-black p-4 rounded-xl shadow-[2px_2px_0px_0px_black] flex flex-col justify-center">
              <label className="text-[8px] font-semibold uppercase text-stone-400 mb-0.5">📞 Phone Number</label>
              <span className="font-semibold text-sm text-black">{user.phone || "-"}</span>
            </div>
            <div className="bg-stone-50 border-2 border-black p-4 rounded-xl shadow-[2px_2px_0px_0px_black] flex flex-col justify-center">
              <label className="text-[8px] font-semibold uppercase text-stone-400 mb-0.5">✉️ Email Address</label>
              <span className="font-semibold text-xs text-black break-all">{user.email}</span>
            </div>
            <div className="bg-stone-50 border-2 border-black p-4 rounded-xl shadow-[2px_2px_0px_0px_black] flex flex-col justify-center md:col-span-2">
              <label className="text-[8px] font-semibold uppercase text-stone-400 mb-0.5">📍 Address</label>
              <span className="font-semibold text-xs text-black leading-relaxed">{user.address || "-"}</span>
            </div>
            <div className="bg-stone-50 border-2 border-dashed border-black/20 p-4 rounded-xl flex flex-col justify-center md:col-span-2">
              <label className="text-[8px] font-semibold uppercase text-stone-400 mb-0.5">🔑 User ID</label>
              <span className="font-mono text-[9px] text-stone-500 select-all">{user.id}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
