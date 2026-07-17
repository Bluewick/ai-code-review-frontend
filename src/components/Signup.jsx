import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, User, ArrowRight, AlertCircle } from "lucide-react";

export default function Signup() {  
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    remember: false,
  });

  const [submitError, setSubmitError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    let tempErrors = {};

    if (!formData.fullName.trim())
      tempErrors.fullName = "Full name is required.";
    if (!formData.email.trim()) tempErrors.email = "Email address is required.";
    if (!formData.password) tempErrors.password = "Password is required.";
    if (!formData.confirmPassword)
      tempErrors.confirmPassword = "Please confirm your password.";

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const name = formData.fullName.trim();

    const hasNumber = /\d/.test(name);

    if (hasNumber) {
      tempErrors.fullName = "Invalid characters in Full Name."
    }

    if (formData.email && !emailRegex.test(formData.email)) {
      tempErrors.email = "Please enter a valid email address.";
    }

    if (formData.password && formData.password.length < 6) {
      tempErrors.password = "Password must be at least 6 characters long.";
    }

    if (
      formData.password &&
      formData.confirmPassword &&
      formData.password !== formData.confirmPassword
    ) {
      tempErrors.confirmPassword = "Passwords do not match.";
    }

    if (!formData.remember) {
      tempErrors.remember = "You must agree to the Terms & Conditions.";
    }

    setErrors(tempErrors);

    return Object.keys(tempErrors).length === 0;
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setSubmitError("");

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: formData.fullName,
          email: formData.email,
          password: formData.password,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Something went wrong.");
      }

      navigate("/login");
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-zinc-950 text-zinc-100 font-sans relative overflow-hidden p-4">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />
      
      {/* Grid overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293708_1px,transparent_1px),linear-gradient(to_bottom,#1f293708_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

      {/* Main card */}
      <div className="w-full max-w-md bg-zinc-900/40 backdrop-blur-xl border border-zinc-800/80 rounded-2xl p-8 shadow-[0_0_50px_rgba(0,0,0,0.3)] relative z-10 hover:border-zinc-800 transition-all duration-300">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="h-10 w-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(79,70,229,0.4)] border border-indigo-400/25 mb-4">
            <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="m18 16 4-4-4-4M6 8l-4 4 4 4M14.5 4l-5 16"/>
            </svg>
          </div>
          <span className="font-mono tracking-widest text-xs font-bold text-indigo-400 uppercase mb-2">
            Create a new account
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100 font-sans">
            Sign Up
          </h1>
          <p className="text-xs text-zinc-400 font-mono mt-1.5">
            Configure your profile details to access the AI Code Review.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSignup} className="flex flex-col gap-4">
          
          {/* Full Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-mono font-medium text-zinc-400 uppercase tracking-wider">
              Full Name
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-zinc-500">
                <User className="w-4.5 h-4.5" />
              </span>
              <input
                type="text"
                name="fullName"
                required
                value={formData.fullName}
                onChange={handleChange}
                placeholder="John Doe"
                className={`w-full bg-zinc-950/60 border rounded-lg pl-10 pr-4 py-2.5 text-zinc-100 text-sm placeholder-zinc-600 transition-all duration-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/20 ${
                  errors.fullName
                    ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/20"
                    : "border-zinc-800 focus:border-indigo-500 focus:ring-indigo-500/20"
                }`}
              />
            </div>
            {errors.fullName && (
              <span className="text-[11px] text-red-400 font-mono mt-0.5 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.fullName}
              </span>
            )}
          </div>

          {/* Email Address */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-mono font-medium text-zinc-400 uppercase tracking-wider">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-zinc-500">
                <Mail className="w-4.5 h-4.5" />
              </span>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="developer@intellicode.ai"
                className={`w-full bg-zinc-950/60 border rounded-lg pl-10 pr-4 py-2.5 text-zinc-100 text-sm placeholder-zinc-600 transition-all duration-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/20 ${
                  errors.email
                    ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/20"
                    : "border-zinc-800 focus:border-indigo-500 focus:ring-indigo-500/20"
                }`}
              />
            </div>
            {errors.email && (
              <span className="text-[11px] text-red-400 font-mono mt-0.5 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.email}
              </span>
            )}
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-mono font-medium text-zinc-400 uppercase tracking-wider">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-zinc-500">
                <Lock className="w-4.5 h-4.5" />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className={`w-full bg-zinc-950/60 border rounded-lg pl-10 pr-12 py-2.5 text-zinc-100 text-sm placeholder-zinc-600 transition-all duration-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/20 ${
                  errors.password
                    ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/20"
                    : "border-zinc-800 focus:border-indigo-500 focus:ring-indigo-500/20"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
              </button>
            </div>
            {errors.password && (
              <span className="text-[11px] text-red-400 font-mono mt-0.5 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.password}
              </span>
            )}
          </div>

          {/* Confirm Password */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-mono font-medium text-zinc-400 uppercase tracking-wider">
              Confirm Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-zinc-500">
                <Lock className="w-4.5 h-4.5" />
              </span>
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                className={`w-full bg-zinc-950/60 border rounded-lg pl-10 pr-12 py-2.5 text-zinc-100 text-sm placeholder-zinc-600 transition-all duration-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/20 ${
                  errors.confirmPassword
                    ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/20"
                    : "border-zinc-800 focus:border-indigo-500 focus:ring-indigo-500/20"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                {showConfirmPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
              </button>
            </div>
            {errors.confirmPassword && (
              <span className="text-[11px] text-red-400 font-mono mt-0.5 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.confirmPassword}
              </span>
            )}
          </div>

          {/* Terms & Conditions Checkbox */}
          <div className="flex flex-col gap-1 pt-1">
            <label className="flex items-center gap-2.5 text-xs text-zinc-400 cursor-pointer select-none">
              <input
                type="checkbox"
                name="remember"
                checked={formData.remember}
                onChange={handleChange}
                className="h-4 w-4 bg-zinc-950 border border-zinc-800 rounded checked:bg-indigo-600 checked:border-indigo-600 focus:ring-0 focus:ring-offset-0 text-indigo-600 transition duration-150 cursor-pointer"
              />
              I agree to the Terms & Conditions
            </label>
            {errors.remember && (
              <span className="text-[11px] text-red-400 font-mono mt-0.5 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {errors.remember}
              </span>
            )}
          </div>

          {submitError && (
            <div className="flex items-start gap-2 rounded-lg bg-red-950/30 border border-red-900/40 p-3 text-xs text-red-400 font-mono">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>{submitError}</div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-sm tracking-wider font-semibold py-3 mt-2 transition-all duration-200 active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(79,70,229,0.2)] hover:shadow-[0_0_25px_rgba(79,70,229,0.35)]"
          >
            {isLoading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                CREATING ACCOUNT...
              </>
            ) : (
              <>
                CREATE ACCOUNT <ArrowRight className="w-4.5 h-4.5" />
              </>
            )}
          </button>
        </form>

        {/* Footer info */}
        <div className="mt-6 text-center text-xs font-mono text-zinc-500 border-t border-zinc-900 pt-6">
          Already registered?{" "}
          <button
            onClick={() => navigate("/login")}
            type="button"
            className="font-semibold text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer"
          >
            Log In
          </button>
        </div>

        <div className="mt-8 text-center text-[10px] font-mono text-zinc-600 tracking-wider">
          © 2026 INTELLICODE SECURE GATEWAY. ALL RIGHTS RESERVED.
        </div>
      </div>
    </div>
  );
}
