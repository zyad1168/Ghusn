import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";
import { AtSign, Eye, EyeOff, Moon, Sun } from "lucide-react";
import { useContext, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import * as zod from "zod";
import { AuthContext } from "../../context/AuthContext";
import AuthShowcase, { GhusnLogo } from "../authShowcase/AuthShowcase";


const loginSchema = zod.object({
  email: zod
    .string()
    .nonempty("Email or username is required")
    .regex(
      /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/,
      "Invalid email format",
    ),
  password: zod
    .string()
    .nonempty("Password is required")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&^#()_\-+=])[A-Za-z\d@$!%*?&^#()_\-+=]{8,}$/,
      "Should start with capital letter and include letters, numbers & symbols",
    ),
});

type LoginFormValues = zod.infer<typeof loginSchema>;

export default function Login() {
  const { setUserToken } = useContext(AuthContext);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isResponseSuccess, setIsResponseSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const navigate = useNavigate();

  const {
    handleSubmit,
    register,
    formState: { errors, touchedFields },
  } = useForm<LoginFormValues>({
    defaultValues: {
      email: "",
      password: "",
    },
    mode: "onBlur",
    resolver: zodResolver(loginSchema),
  });

  function handleLogin(values: LoginFormValues) {
    setIsLoading(true);
    setErrorMessage(null);

    axios
      .post("https://route-posts.routemisr.com/users/signin", values)
      .then((res) => {
        const token = res.data?.data?.token;
        if (token) {
          localStorage.setItem("userToken", token);
          setUserToken(token);
        }
        setIsResponseSuccess(true);
        setTimeout(() => {
          setIsResponseSuccess(false);
          navigate("/");
        }, 900);
      })
      .catch((error) => {
        const msg =
          error?.response?.data?.message || "Invalid email or password";
        setErrorMessage(msg);
        setTimeout(() => {
          setErrorMessage(null);
        }, 3000);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }

  return (
    <div className={darkMode ? "dark" : ""}>
      <div className="min-h-screen w-full bg-[#F3F5F8] dark:bg-slate-950 text-slate-900 dark:text-slate-100 relative overflow-x-hidden flex flex-col justify-between transition-colors duration-300">
        {/* Subtle Animated Background Orbs */}
        <motion.div
          className="pointer-events-none fixed -top-24 -left-24 w-80 h-80 rounded-full bg-blue-400/10 blur-3xl"
          animate={{ scale: [1, 1.15, 1], x: [0, 20, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="pointer-events-none fixed bottom-10 right-1/4 w-96 h-96 rounded-full bg-indigo-400/10 blur-3xl"
          animate={{ scale: [1.1, 0.95, 1.1], y: [0, -25, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Top-right Theme Toggle */}
        <div className="w-full flex justify-end p-5 z-20">
          <motion.button
            type="button"
            onClick={() => setDarkMode((prev) => !prev)}
            whileHover={{ scale: 1.08, rotate: 12 }}
            whileTap={{ scale: 0.9 }}
            aria-label="Toggle theme"
            className="w-10 h-10 rounded-full bg-white/80 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 shadow-sm cursor-pointer"
          >
            <AnimatePresence mode="wait" initial={false}>
              {darkMode ? (
                <motion.span
                  key="sun"
                  initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
                  transition={{ duration: 0.2 }}
                >
                  <Sun className="w-4 h-4 text-amber-400" />
                </motion.span>
              ) : (
                <motion.span
                  key="moon"
                  initial={{ rotate: 90, opacity: 0, scale: 0.6 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: -90, opacity: 0, scale: 0.6 }}
                  transition={{ duration: 0.2 }}
                >
                  <Moon className="w-4 h-4" />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>

        {/* Main Content Grid */}
        <main className="w-full max-w-6xl mx-auto px-4 sm:px-8 pb-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center z-10 my-auto">
          <div className="lg:col-span-7">
            <AuthShowcase />
          </div>

          <div className="lg:col-span-5 flex flex-col items-center">
            <motion.div
              className="w-full max-w-107.5 bg-white dark:bg-slate-900 rounded-3xl p-7 sm:p-8 shadow-xl shadow-slate-900/5 border border-slate-100 dark:border-slate-800"
              initial={{ opacity: 0, y: 28, scale: 0.97 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
                x: errorMessage ? [0, -8, 8, -6, 6, 0] : 0,
              }}
              transition={{
                duration: errorMessage ? 0.35 : 0.5,
                type: errorMessage ? "tween" : "spring",
                stiffness: 220,
                damping: 24,
              }}
            >
              <div className="lg:hidden mb-5">
                <GhusnLogo size="sm" />
              </div>

              <motion.h2
                className="text-2xl font-bold text-slate-900 dark:text-white"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.12 }}
              >
                Log in to Ghusn
              </motion.h2>
              <motion.p
                className="text-sm text-slate-500 dark:text-slate-400 mt-1"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.18 }}
              >
                Welcome back! Your friends have been busy.
              </motion.p>

              <AnimatePresence>
                {errorMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: "auto" }}
                    exit={{ opacity: 0, y: -8, height: 0 }}
                    className="mt-4 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-300"
                  >
                    {errorMessage}
                  </motion.div>
                )}

                {isResponseSuccess && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: "auto" }}
                    exit={{ opacity: 0, y: -8, height: 0 }}
                    className="mt-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-3.5 py-2.5 text-xs font-medium text-emerald-600 dark:text-emerald-300"
                  >
                    Welcome back! Redirecting...
                  </motion.div>
                )}
              </AnimatePresence>

              <form
                onSubmit={handleSubmit(handleLogin)}
                className="mt-6 space-y-4"
                noValidate
              >
                {/* Email or username */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.22 }}
                >
                  <label
                    htmlFor="login-email"
                    className={`block text-xs font-semibold mb-1.5 ${
                      touchedFields.email && errors.email
                        ? "text-rose-500"
                        : "text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    Email or username
                  </label>
                  <div className="relative">
                    <AtSign className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-email"
                      type="email"
                      placeholder="you@example.com"
                      {...register("email")}
                      className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl text-sm bg-slate-50/70 dark:bg-slate-800/70 border outline-none transition-all duration-200 ${
                        touchedFields.email && errors.email
                          ? "border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                          : "border-slate-200 dark:border-slate-700 focus:border-[#1877F2] focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-[#1877F2]/20"
                      }`}
                    />
                  </div>
                  <AnimatePresence>
                    {touchedFields.email && errors.email && (
                      <motion.p
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="mt-1 text-xs text-rose-500"
                      >
                        {errors.email.message}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </motion.div>

                {/* Password */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.28 }}
                >
                  <label
                    htmlFor="login-password"
                    className={`block text-xs font-semibold mb-1.5 ${
                      touchedFields.password && errors.password
                        ? "text-rose-500"
                        : "text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      {...register("password")}
                      className={`w-full pl-3.5 pr-10 py-2.5 rounded-xl text-sm bg-slate-50/70 dark:bg-slate-800/70 border outline-none transition-all duration-200 ${
                        touchedFields.password && errors.password
                          ? "border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                          : "border-slate-200 dark:border-slate-700 focus:border-[#1877F2] focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-[#1877F2]/20"
                      }`}
                    />
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.85 }}
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label="Toggle password visibility"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </motion.button>
                  </div>
                  <AnimatePresence>
                    {touchedFields.password && errors.password && (
                      <motion.p
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="mt-1 text-xs text-rose-500"
                      >
                        {errors.password.message}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </motion.div>

                {/* Primary Submit Button */}
                <motion.button
                  type="submit"
                  disabled={isLoading}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.34 }}
                  whileHover={{ scale: 1.015, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#1877F2] hover:bg-[#1565D8] disabled:opacity-70 text-white font-semibold text-sm shadow-md shadow-blue-500/25 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <motion.span
                        className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full"
                        animate={{ rotate: 360 }}
                        transition={{
                          duration: 0.8,
                          repeat: Infinity,
                          ease: "linear",
                        }}
                      />
                      <span>Logging in...</span>
                    </>
                  ) : (
                    "Log in"
                  )}
                </motion.button>
              </form>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-200/80 dark:bg-slate-800" />
                <span className="text-xs text-slate-400">New to Ghusn?</span>
                <div className="h-px flex-1 bg-slate-200/80 dark:bg-slate-800" />
              </div>

              <motion.div whileHover={{ scale: 1.015 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/register"
                  className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold text-sm flex items-center justify-center transition-colors"
                >
                  Create new account
                </Link>
              </motion.div>
            </motion.div>

            <motion.p
              className="mt-5 text-xs text-slate-400"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.45 }}
            >
              © 2026 Ghusn
            </motion.p>
          </div>
        </main>

        <div className="h-2" />
      </div>
    </div>
  );
}