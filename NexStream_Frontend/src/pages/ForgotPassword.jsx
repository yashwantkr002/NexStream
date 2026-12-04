import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { forgotPassword } from "../store/slices/authSlice";

const ForgotPassword = () => {
  const dispatch = useDispatch();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setMessage("");
    setLoading(true);

    try {
      await dispatch(forgotPassword({ email })).unwrap();
      setMessage(
        "If an account exists for this email, a reset link will be sent."
      );
    } catch (err) {
      const errorObj = {
        message: err?.message || err || "❌ Failed to send reset email.",
        statusCode: err?.statusCode || err?.response?.status || null,
      };
      setError(errorObj);
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 px-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-gray-800 w-full max-w-md p-8 rounded-2xl shadow-xl border dark:border-gray-700"
      >
        <h2 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white text-center">
          🔑 Forgot Password
        </h2>

        {message && (
          <div className="mb-4 p-2 bg-green-100 text-green-700 text-sm rounded-md text-center">
            {message}
          </div>
        )}
        {error && (
          <div className={`mb-4 p-2 text-sm rounded-md text-center ${error.statusCode === 404
              ? "bg-orange-100 text-orange-700"
              : "bg-red-100 text-red-600"
            }`}>
            {error.message}
          </div>
        )}

        <input
          type="email"
          className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none mb-4"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition duration-300 disabled:opacity-50"
        >
          {loading ? "Sending..." : "Send Reset Link"}
        </button>
      </form>
    </div>
  );
};

export default ForgotPassword;
