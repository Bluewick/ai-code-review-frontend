import React, { useState } from 'react';
import Sidebar from './Sidebar';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/authContext';
import { Lock, Eye, EyeOff, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';

export default function Profile() {
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setPasswords((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (formError) setFormError("");
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    setFormError("");
    setSuccessMessage("");

    if (!passwords.currentPassword || !passwords.newPassword || !passwords.confirmPassword) {
      setFormError("All fields are required.");
      return;
    }

    if (passwords.newPassword.length < 6) {
      setFormError("New password must be at least 6 characters long.");
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      setFormError("New passwords do not match.");
      return;
    }

    setIsUpdating(true);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/change-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to change password.");
      }

      setSuccessMessage(result.message || "Password updated successfully.");
      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      setFormError(err.message);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="flex w-full h-screen bg-zinc-950 text-zinc-100 font-sans antialiased overflow-hidden">
      {/* Sidebar navigation */}
      <Sidebar currentNav="settings" setCurrentNav={() => navigate("/code")} />

      {/* Main Content Area */}
      <div className="h-screen overflow-y-auto w-full">
        <div className="p-6 space-y-8 max-w-4xl mx-auto">
          {/* Header */}
          <section className="flex flex-col lg:flex-row justify-between lg:items-center gap-4 border-b border-zinc-900 pb-6">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-zinc-100 font-sans">
                User Profile
              </h1>
              <p className="text-sm text-zinc-400 mt-1">
                Manage your profile credentials and security options.
              </p>
            </div>
          </section>

          {/* Grid Layout for Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Metadata Card */}
            <div className="bg-zinc-900/40 border border-zinc-900 rounded-xl p-6 space-y-6">
              <div>
                <h2 className="text-sm font-semibold text-zinc-300 uppercase tracking-widest font-mono">
                  Personal Info
                </h2>
                {/* <p className="text-xs text-zinc-500 mt-1">Personal user info</p> */}
              </div>

              <div className="space-y-4">
                <div className="border-b border-zinc-900/50 pb-3">
                  <span className="text-xs font-mono text-zinc-500 block uppercase">Full Name</span>
                  <span className="text-sm font-sans text-zinc-200 block mt-1 font-medium">{user?.full_name || "John Dev"}</span>
                </div>
                
                <div className="border-b border-zinc-900/50 pb-3">
                  <span className="text-xs font-mono text-zinc-500 block uppercase">Email Address</span>
                  <span className="text-sm font-sans text-zinc-200 block mt-1 font-medium">{user?.email || "developer@intellicode.ai"}</span>
                </div>

                <div>
                  <span className="text-xs font-mono text-zinc-500 block uppercase">Account Authorization</span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-medium bg-emerald-950/40 text-emerald-400 border border-emerald-900/30 mt-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Active Session
                  </span>
                </div>
              </div>
            </div>

            {/* Change Password Card */}
            <div className="bg-zinc-900/40 border border-zinc-900 rounded-xl p-6 space-y-6">
              <div>
                <h2 className="text-sm font-semibold text-zinc-300 uppercase tracking-widest font-mono">
                  Update Password
                </h2>
                <p className="text-xs text-zinc-500 mt-1">Request password replacement.</p>
              </div>

              <form onSubmit={handlePasswordUpdate} className="space-y-4">
                {/* Current Password */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-mono font-medium text-zinc-400 uppercase tracking-wider">
                    Current Password
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-zinc-500">
                      <Lock className="w-4 h-4" />
                    </span>
                    <input
                      type={showCurrent ? "text" : "password"}
                      name="currentPassword"
                      required
                      value={passwords.currentPassword}
                      onChange={handleInputChange}
                      placeholder="••••••••"
                      className="w-full bg-zinc-950/60 border border-zinc-800 rounded-lg pl-9 pr-10 py-2 text-zinc-100 text-sm placeholder-zinc-700 transition-all duration-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrent((prev) => !prev)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-zinc-500 hover:text-zinc-300 transition-colors"
                    >
                      {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-mono font-medium text-zinc-400 uppercase tracking-wider">
                    New Password
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-zinc-500">
                      <Lock className="w-4 h-4" />
                    </span>
                    <input
                      type={showNew ? "text" : "password"}
                      name="newPassword"
                      required
                      value={passwords.newPassword}
                      onChange={handleInputChange}
                      placeholder="••••••••"
                      className="w-full bg-zinc-950/60 border border-zinc-800 rounded-lg pl-9 pr-10 py-2 text-zinc-100 text-sm placeholder-zinc-700 transition-all duration-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew((prev) => !prev)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-zinc-500 hover:text-zinc-300 transition-colors"
                    >
                      {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Confirm New Password */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-mono font-medium text-zinc-400 uppercase tracking-wider">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-zinc-500">
                      <Lock className="w-4 h-4" />
                    </span>
                    <input
                      type={showConfirm ? "text" : "password"}
                      name="confirmPassword"
                      required
                      value={passwords.confirmPassword}
                      onChange={handleInputChange}
                      placeholder="••••••••"
                      className="w-full bg-zinc-950/60 border border-zinc-800 rounded-lg pl-9 pr-10 py-2 text-zinc-100 text-sm placeholder-zinc-700 transition-all duration-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((prev) => !prev)}
                      className="absolute inset-y-0 right-0 flex items-center pr-3 text-zinc-500 hover:text-zinc-300 transition-colors"
                    >
                      {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {formError && (
                  <div className="flex items-start gap-2 rounded-lg bg-red-950/30 border border-red-900/40 p-3 text-xs text-red-400 font-mono">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>{formError}</div>
                  </div>
                )}

                {successMessage && (
                  <div className="flex items-start gap-2 rounded-lg bg-emerald-950/30 border border-emerald-900/40 p-3 text-xs text-emerald-400 font-mono">
                    <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>{successMessage}</div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isUpdating}
                  className="w-full rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs tracking-wider font-semibold py-2.5 transition-all duration-200 active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(79,70,229,0.15)]"
                >
                  {isUpdating ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                      UPDATING HASH...
                    </>
                  ) : (
                    <>
                      UPDATE PASSWORD <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
