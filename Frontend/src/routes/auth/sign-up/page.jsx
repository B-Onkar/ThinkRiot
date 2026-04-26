import Layout from "../Layout";
import { BASE_URL } from "../../../config";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useState } from "react";
import FrostedGlassCard from "../../../components/FrostedGlassCard";
import BottomGlassCard from "../../../components/BottomGlassCard";

const SignUp = () => {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/sign-up.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();

      if (result.success) {
        localStorage.setItem("user", JSON.stringify(result.user));
        navigate("/");
      } else {
        setError(result.message || "Sign up failed");
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="flex flex-col items-center justify-center w-full h-screen bg-transparent absolute right-0 top-0 pointer-events-none lg:w-1/2">
        {/* Wrapper for the glass panel + form */}
        <div className="relative w-[50%] flex flex-col items-center pointer-events-auto">
          <h1 className="pointer-events-auto text-white text-6xl font-bold text-shadow-lg mb-8 relative z-10 text-center w-full">Sign Up</h1>
          {/* Frosted glass 3D panel (background) */}
          
          <FrostedGlassCard />

          {error && (
            <p className="relative z-10 text-red-400 bg-red-900/30 border border-red-500/50 rounded-lg px-4 py-2 mb-4 w-full text-center text-sm">
              {error}
            </p>
          )}

          {/* Form content */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="relative z-10 w-full flex flex-col items-center justify-center gap-2 text-2xl"
          >
            <input
              type="text"
              placeholder="Full Name"
              className="pointer-events-auto w-full border-2 border-white text-gray-600 placeholder-gray-100::placeholder inset-shadow-sm inset-shadow-gray-400/70 rounded-lg p-2 focus:outline-none"
              {...register("fullName", { required: "Full name is required" })}
            />
            {errors.fullName && (
              <p className="text-red-500 text-sm">{errors.fullName.message}</p>
            )}

            <input
              type="email"
              placeholder="Email"
              className="pointer-events-auto w-full border-2 border-white text-gray-600 placeholder-gray-100::placeholder inset-shadow-sm inset-shadow-gray-400/70 rounded-lg p-2 focus:outline-none"
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Please enter a valid email",
                },
              })}
            />
            {errors.email && (
              <p className="text-red-500 text-sm">{errors.email.message}</p>
            )}

            <input
              type="text"
              placeholder="Username"
              className="pointer-events-auto w-full border-2 border-white text-gray-600 placeholder-gray-100::placeholder inset-shadow-sm inset-shadow-gray-400/70 rounded-lg p-2 focus:outline-none"
              {...register("username", { required: "Username is required" })}
            />
            {errors.username && (
              <p className="text-red-500 text-sm">{errors.username.message}</p>
            )}

            <div className="relative w-full pointer-events-auto">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                className="w-full border-2 border-white text-gray-600 placeholder-gray-100::placeholder inset-shadow-sm inset-shadow-gray-400/70 rounded-lg p-2 pr-10 focus:outline-none"
                {...register("password", {
                  required: "Password is required",
                  minLength: {
                    value: 8,
                    message: "Password must be at least 8 characters long",
                  },
                  pattern: {
                    value:
                      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
                    message:
                      "Must contain uppercase, lowercase, number, and special character",
                  },
                })}
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                )}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-500 text-sm">{errors.password.message}</p>
            )}

            <button
              className="pointer-events-auto cursor-pointer w-full bg-white text-gray-500 rounded-lg shadow-md hover:shadow-lg active:shadow-inner p-2 mt-8 mb-8 disabled:opacity-50 transition-transform active:scale-95"
              type="submit"
              disabled={loading}
            >
              {loading ? "Signing Up..." : "Sign Up"}
            </button>
            <p className="pointer-events-auto text-[#44424270]">
              Already have an account?{" "}
              <Link to="/sign-in" className="text-[#646262]">Sign In</Link>
            </p>
          </form>
        </div>
      </div>
      <BottomGlassCard />
    </Layout>
  );
};

export default SignUp;