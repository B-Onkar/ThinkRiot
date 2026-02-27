import Layout from "../Layout";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useState } from "react";

const SignUp = () => {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/sign-up.php", {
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
          <h1 className="pointer-events-auto text-white text-6xl font-bold mb-8 relative z-10 text-center w-full">
            Sign Up
          </h1>
          {/* Frosted glass 3D panel (background) */}
          <div
            className="absolute -inset-8 pointer-events-none z-0"
            style={{
              borderRadius: "30px",
              background: "rgba(255, 255, 255, 0.25)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
              border: "1px solid rgba(255, 255, 255, 0.35)",
              boxShadow:
                "0 8px 32px rgba(0, 0, 0, 0.08), 0 2px 8px rgba(0, 0, 0, 0.04)",
            }}
          />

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
              className="pointer-events-auto w-full border-2 border-white rounded-lg p-2 focus:outline-none"
              {...register("fullName", { required: "Full name is required" })}
            />
            {errors.fullName && (
              <p className="text-red-500 text-sm">{errors.fullName.message}</p>
            )}

            <input
              type="email"
              placeholder="Email"
              className="pointer-events-auto w-full border-2 border-white rounded-lg p-2 focus:outline-none"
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
              className="pointer-events-auto w-full border-2 border-white rounded-lg p-2 focus:outline-none"
              {...register("username", { required: "Username is required" })}
            />
            {errors.username && (
              <p className="text-red-500 text-sm">{errors.username.message}</p>
            )}

            <input
              type="password"
              placeholder="Password"
              className="pointer-events-auto w-full border-2 border-white rounded-lg p-2 focus:outline-none"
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
            {errors.password && (
              <p className="text-red-500 text-sm">{errors.password.message}</p>
            )}

            <button
              className="pointer-events-auto cursor-pointer w-full bg-white text-gray-500 rounded-lg p-2 mt-8 mb-8 disabled:opacity-50"
              type="submit"
              disabled={loading}
            >
              {loading ? "Signing Up..." : "Sign Up"}
            </button>
            <p className="pointer-events-auto">
              Already have an account?{" "}
              <Link to="/sign-in" className="text-[#F0F0F0]">
                Sign In
              </Link>
            </p>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default SignUp;
