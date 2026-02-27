import Layout from "../Layout";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useState } from "react";
import FrostedGlassCard from "../../../components/FrostedGlassCard";

const SignIn = () => {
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
      const res = await fetch("http://localhost:8000/sign-in.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();

      if (result.success) {
        localStorage.setItem("user", JSON.stringify(result.user));
        navigate("/");
      } else {
        setError(result.message || "Sign in failed");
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
      <div className="relative w-[50%] flex flex-col items-center pointer-events-auto">
        <h1 className="pointer-events-auto text-white text-6xl font-bold mb-8 relative z-10 text-center w-full">
          Sign In
        </h1>

        <FrostedGlassCard />

        {error && (
          <p className="relative z-10 text-red-400 bg-red-900/30 border border-red-500/50 rounded-lg px-4 py-2 mb-4 w-full text-center text-sm">
            {error}
          </p>
        )}

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="relative z-10 w-full flex flex-col items-center justify-center gap-2 text-2xl"
        >
          <input
            type="text"
            placeholder="Username"
            className="pointer-events-auto w-full border-2 border-white rounded-lg p-2 focus:outline-none"
            {...register("username", { required: "Username is required " })}
          />
          {errors.username && (
            <p className="text-red-500 text-sm">{errors.username.message}</p>
          )}

          <input
            type="password"
            placeholder="Password"
            className="pointer-events-auto w-full border-2 border-white rounded-lg p-2 focus:outline-none"
            {...register("password", {
              required: "Password is required ",
              minLength: {
                value: 6,
                message: "Password must be at least 6 characters long",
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
            {loading ? "Signing In..." : "Sign In"}
          </button>
          <p className="pointer-events-auto">
            Don't have an account?{" "}
            <Link to="/sign-up" className="text-[#F0F0F0]">
              Sign Up
            </Link>
          </p>
        </form>
      </div>
      </div>
    </Layout>
  );
};

export default SignIn;
