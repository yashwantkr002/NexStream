import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { useRegister } from "../hooks/useRegister"; // Path synced with your tree
import { useSelector } from "react-redux";
import LoadingSpinner from "../components/common/LoadingSpinner";
import { ROUTES } from "../constants/routes";

const Register = () => {
  const fileRef = useRef(null);

  const {
    formData,
    errors,
    isSubmitting,
    avatarPreview,
    handleChange,
    handleAvatar,
    handleSubmit,
  } = useRegister();

  // एंटरप्राइज प्रोविजनिंग फील्ड्स डिप्लॉयमेंट मैट्रिक्स
  const fields = [
    { name: "fullName", label: "Full Name", type: "text" },
    { name: "username", label: "Username / Handle", type: "text" },
    { name: "email", label: "Email Address", type: "email" },
    { name: "password", label: "Secure Password", type: "password" },
    { name: "confirmPassword", label: "Confirm Password", type: "password" },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-200">
      <div className="w-full max-w-md sm:max-w-lg bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-xl dark:shadow-2xl p-6 sm:p-8 transition-all">
        <h1 className="text-2xl sm:text-3xl font-black text-center mb-1 tracking-tight bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-purple-400">
          Create NexStream Account
        </h1>
        <p className="text-center text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-6">
          Initialize your creator node
        </p>

        {/* ================= AVATAR UPLOAD MATRIX ================= */}
        <div className="flex flex-col items-center mb-6">
          <div
            onClick={() => fileRef.current.click()}
            className="group relative w-24 h-24 rounded-2xl overflow-hidden cursor-pointer border-2 border-dashed border-gray-300 dark:border-gray-700 hover:border-indigo-500 dark:hover:border-indigo-400 transition-all duration-300 bg-gray-50 dark:bg-gray-850 flex items-center justify-center shadow-inner"
            title="Upload profile identity avatar"
          >
            {avatarPreview ? (
              <img
                src={avatarPreview}
                alt="Avatar preview"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="text-gray-400 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors flex flex-col items-center gap-1">
                {/* Rebranded Professional Vector Icon Node */}
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                <span className="text-[10px] font-bold uppercase tracking-wider">
                  Identity
                </span>
              </div>
            )}

            <div className="absolute inset-0 bg-gray-950/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-bold tracking-wide transition-opacity duration-200">
              MODIFY
            </div>
          </div>

          {errors.avatar && (
            <p className="text-[11px] font-bold text-red-500 mt-2 text-center">
              ⚠️ {errors.avatar}
            </p>
          )}
        </div>

        <input
          type="file"
          ref={fileRef}
          hidden
          accept="image/*"
          onChange={(e) => handleAvatar(e.target.files[0])}
        />

        {/* Global Exception Context Alert */}
        {errors.message && (
          <div className="mb-5 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900 text-red-600 dark:text-red-400 p-3 rounded-xl text-xs font-bold text-center animate-fadeIn">
            ⚠️ {errors.message}
          </div>
        )}

        {/* ================= FORM ARCHITECTURE MAP ================= */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {fields.map((field) => (
            <div key={field.name} className="relative">
              <input
                name={field.name}
                type={field.type}
                value={formData[field.name]}
                onChange={handleChange}
                placeholder=" "
                className={`peer w-full px-4 pt-5 pb-2 border rounded-xl bg-gray-50 dark:bg-gray-850 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:bg-white dark:focus:bg-gray-900 transition-all
      ${
        errors[field.name]
          ? "border-red-500 focus:ring-red-500/40 focus:border-red-500"
          : "border-gray-200 dark:border-gray-800 focus:ring-indigo-500/40 focus:border-indigo-500"
      }`}
              />

              {/* ⚡ CSS CONFLICT FIXED: bg-white और bg-gray-50 का टकराव पूरी तरह साफ़ किया */}
              <label
                className="absolute left-4 px-1 text-gray-400 dark:text-gray-500 text-xs font-medium rounded-md
      peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-sm peer-placeholder-shown:bg-transparent
      peer-focus:-top-2.5 peer-focus:text-xs peer-focus:text-indigo-600 dark:peer-focus:text-indigo-400 peer-focus:bg-white dark:peer-focus:bg-gray-900
      -top-2.5 bg-gray-50 dark:bg-gray-850 pointer-events-none transition-all duration-200"
              >
                {field.label}
              </label>

              {errors[field.name] && (
                <p className="text-[11px] font-bold text-red-500 mt-1 pl-1">
                  {errors[field.name]}
                </p>
              )}
            </div>
          ))}

          {/* SUBMIT DEPLOYMENT BUTTON */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm tracking-wide shadow-lg shadow-indigo-600/10 active:scale-[0.99] disabled:opacity-50 disabled:shadow-none disabled:cursor-not-allowed transition-all"
          >
            {isSubmitting ? (
              <LoadingSpinner size="sm" />
            ) : (
              "Deploy Account Node"
            )}
          </button>
        </form>

        {/* REDIRECT ANCHOR NAVIGATION */}
        <p className="text-center text-sm font-medium text-gray-500 dark:text-gray-400 mt-6">
          Already have an account?{" "}
          <Link
            to={ROUTES.LOGIN}
            className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
          >
            Authenticate Session
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
