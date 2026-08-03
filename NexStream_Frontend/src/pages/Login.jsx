import React from "react";
import { Link } from "react-router-dom";
import { useLogin } from "../hooks/useLogin";
import { useSelector } from "react-redux";
import LoadingSpinner from "../components/common/LoadingSpinner";
import { ROUTES, APP_CONFIG } from "../constants/routes";

const Login = () => {
  const { isLoading } = useSelector((state) => state.auth);

  const {
    formData,
    errors,
    showPassword,
    setShowPassword,
    handleChange,
    handleSubmit,
  } = useLogin();
  return (
    // ⚡ विजुअल बग फिक्स: पैरेंट विड्थ को w-full किया और स्क्रीन अलाइनमेंट को फ्लुइड बनाया
    <div className="w-full min-h-[80vh] flex flex-col md:flex-row items-center justify-center bg-transparent text-gray-900 dark:text-gray-100 transition-all duration-200">
      {/* LEFT CONTAINER: Authentication Form Core Matrix */}
      <div className="w-full md:w-1/2 flex items-center justify-center md:p-4 sm:p-8">
        {/* main code for login form */}
        <div className="w-full full bg-white dark:bg-gray-900 p-6 sm:p-8 rounded-2xl border border-gray-150 dark:border-gray-800 shadow-xl dark:shadow-2xl transition-all">
          <h1 className="text-2xl sm:text-3xl font-black text-center mb-1 tracking-tight bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-purple-400">
            Welcome Back
          </h1>
          <p className="text-center text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-8">
            Access your streaming node
          </p>

          {/* Global Execution Exception Handler Alert */}
          {errors.general && (
            <div className="bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900 text-red-600 dark:text-red-400 p-3 rounded-xl text-xs font-bold text-center mb-5 animate-fadeIn">
              ⚠️ {errors.general}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* EMAIL NODE */}
            <div className="relative w-full">
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder=" " /* 👈 इसे खाली स्पेस ही रहने दें */
                className={`peer w-full px-4 py-3 border rounded-xl bg-transparent text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 transition-all block
    ${
      errors.email
        ? "border-red-500 focus:ring-red-500/40 focus:border-red-500"
        : "border-gray-200 dark:border-gray-800 focus:ring-indigo-500/40 focus:border-indigo-500"
    }`}
              />

              {/* ⚡ परफेक्ट फ्लोटिंग लेबल लॉजिक: टेक्स्ट रहने पर हमेशा ऊपर टिका रहेगा */}
              <label
                className="absolute left-4 px-1 text-gray-500 dark:text-gray-400 text-xs font-semibold rounded-md pointer-events-none transition-all duration-200
    -top-2.5 bg-white dark:bg-gray-900
    peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-sm peer-placeholder-shown:font-medium
    peer-focus:-top-2.5 peer-focus:text-xs peer-focus:text-indigo-600 dark:peer-focus:text-indigo-400"
              >
                Email Address
              </label>

              {errors.email && (
                <p className="text-[11px] font-bold text-red-500 mt-1 pl-1">
                  {errors.email}
                </p>
              )}
            </div>

            {/* PASSWORD NODE */}
            <div className="relative w-full">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder=" " /* 👈 इसे खाली स्पेस ही रहने दें */
                className={`peer w-full px-4 py-3 border rounded-xl bg-transparent text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 transition-all block pr-12
    ${
      errors.password
        ? "border-red-500 focus:ring-red-500/40 focus:border-red-500"
        : "border-gray-200 dark:border-gray-800 focus:ring-indigo-500/40 focus:border-indigo-500"
    }`}
              />

              {/* ⚡ बैकग्राउंड को फॉर्म के कार्ड कलर से मैच किया ताकि बॉर्डर लाइन टेक्स्ट को न काटे */}
              <label
                className="absolute left-4 px-1 text-gray-500 dark:text-gray-400 text-xs font-semibold rounded-md pointer-events-none transition-all duration-200
    -top-2.5 bg-white dark:bg-gray-900
    peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-sm peer-placeholder-shown:font-medium
    peer-focus:-top-2.5 peer-focus:text-xs peer-focus:text-indigo-600 dark:peer-focus:text-indigo-400"
              >
                Password
              </label>

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-3.5 text-xs font-bold text-gray-400 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors z-10"
              >
                {showPassword ? "HIDE" : "SHOW"}
              </button>

              {errors.password && (
                <p className="text-[11px] font-bold text-red-500 mt-1 pl-1">
                  {errors.password}
                </p>
              )}
              {/* Forgot password link */}
              <div className="flex justify-end mt-2">
                <Link to={ROUTES.FORGOT_PASSWORD} className="text-sm text-indigo-600 dark:text-indigo-400 font-medium hover:underline">
                  Forgot password?
                </Link>
              </div>
            </div>

            {/* SUBMIT EXECUTION BUTTON */}
            <button
              disabled={isLoading}
              className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm tracking-wide shadow-lg shadow-indigo-600/10 hover:bg-indigo-700 active:scale-[0.99] disabled:opacity-50 disabled:shadow-none disabled:cursor-not-allowed transition-all mt-2"
            >
              {isLoading ? <LoadingSpinner size="sm" /> : "Login"}
            </button>
          </form>

          {/* ROUTE REDIRECT NAVIGATION ANCHOR */}
          <p className="text-center mt-6 text-sm text-gray-500 dark:text-gray-400 font-medium">
            Don’t have an account?{" "}
            <Link
              to={ROUTES.REGISTER}
              className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
            >
              Register
            </Link>
          </p>
        </div>
      </div>

      {/* RIGHT CONTAINER: Cybernetic Rebranded Showcase Matrix */}
      <div className="hidden md:flex w-1/2 self-stretch bg-gradient-to-tr from-indigo-950 via-gray-900 to-purple-950 items-center justify-center p-8 border-l border-gray-100 dark:border-gray-800 relative overflow-hidden rounded-r-2xl">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(139,92,246,0.1),transparent_50%)]" />

        <div className="text-center max-w-sm z-10 animate-fadeIn">
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Welcome to {APP_CONFIG.BRAND_NAME}
          </h2>
          <p className="mt-3 text-xs sm:text-sm font-medium text-indigo-200/60 leading-relaxed">
            Experience advanced ultra-low latency distributed video asset
            routing pipelines. Beyond boundaries.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
