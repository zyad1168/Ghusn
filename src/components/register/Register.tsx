import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";
import { Eye, EyeOff, Moon, Sun } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import * as zod from "zod";
import AuthShowcase, { GhusnLogo } from "../authShowcase/AuthShowcase";


const registerSchema = zod
  .object({
    name: zod
      .string()
      .nonempty("Name is required")
      .min(3, "At least 3 characters")
      .max(50, "At most 50 characters"),
    username: zod
      .string()
      .nonempty("Username is required")
      .min(3, "At least 3 characters")
      .max(50, "At most 50 characters"),
    email: zod
      .string()
      .nonempty("Email is required")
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
    rePassword: zod
      .string()
      .nonempty("Password confirmation is required")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&^#()_\-+=])[A-Za-z\d@$!%*?&^#()_\-+=]{8,}$/,
        "Should start with capital letter and include letters, numbers & symbols",
      ),
    dateOfBirth: zod
      .string()
      .nonempty("Birthday is required")
      .refine((userDate) => {
        const birth = new Date(userDate);
        if (Number.isNaN(birth.getTime())) return false;
        const today = new Date();
        let age = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();
        if (
          monthDiff < 0 ||
          (monthDiff === 0 && today.getDate() < birth.getDate())
        ) {
          age--;
        }
        return age >= 18;
      }, "Age should be greater than or equal to 18"),
    gender: zod
      .string()
      .nonempty("Please choose a gender")
      .regex(/^(male|female)$/, "Invalid gender choice"),
  })
  .refine((obj) => obj.password === obj.rePassword, {
    path: ["rePassword"],
    message: "Password and confirmation do not match",
  });

type RegisterFormValues = zod.infer<typeof registerSchema>;

export default function Register() {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isResponseSuccess, setIsResponseSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showRePassword, setShowRePassword] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const navigate = useNavigate();

  const {
    handleSubmit,
    register,
    setValue,
    watch,
    formState: { errors, touchedFields },
  } = useForm<RegisterFormValues>({
    defaultValues: {
      name: "",
      username: "",
      email: "",
      password: "",
      rePassword: "",
      dateOfBirth: "",
      gender: "",
    },
    mode: "onBlur",
    resolver: zodResolver(registerSchema),
  });

  const selectedGender = watch("gender");

  function handleRegister(values: RegisterFormValues) {
    setIsLoading(true);
    setErrorMessage(null);

    axios
      .post("https://route-posts.routemisr.com/users/signup", values)
      .then((res) => {
        if (res.data?.data?.token) {
          localStorage.setItem("pendingToken", res.data.data.token);
        }
        setIsResponseSuccess(true);
        setTimeout(() => {
          setIsResponseSuccess(false);
          navigate("/login");
        }, 1200);
      })
      .catch((error) => {
        const msg =
          error?.response?.data?.message || "Could not create account";
        setErrorMessage(msg);
        setTimeout(() => {
          setErrorMessage(null);
        }, 3000);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }

  const fieldClass = (hasError?: boolean) =>
    `w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-50/70 dark:bg-slate-800/70 border outline-none transition-all duration-200 ${
      hasError
        ? "border-rose-400 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
        : "border-slate-200 dark:border-slate-700 focus:border-[#1877F2] focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-[#1877F2]/20"
    }`;

  return (
    <div className={darkMode ? "dark" : ""}>
      <div className="min-h-screen w-full bg-[#F3F5F8] dark:bg-slate-950 text-slate-900 dark:text-slate-100 relative overflow-x-hidden flex flex-col justify-between transition-colors duration-300">
        {/* Subtle Animated Glows */}
        <motion.div
          className="pointer-events-none fixed -top-24 -left-24 w-80 h-80 rounded-full bg-blue-400/10 blur-3xl"
          animate={{ scale: [1, 1.18, 1], x: [0, 18, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="pointer-events-none fixed bottom-10 right-1/4 w-96 h-96 rounded-full bg-sky-400/10 blur-3xl"
          animate={{ scale: [1.1, 0.94, 1.1], y: [0, -22, 0] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Top-right Theme Button */}
        <div className="w-full flex justify-end p-5 z-20">
          <motion.button
            type="button"
            onClick={() => setDarkMode((prev) => !prev)}
            whileHover={{ scale: 1.08, rotate: 12 }}
            whileTap={{ scale: 0.9 }}
            aria-label="Toggle theme"
            className="w-10 h-10 rounded-full bg-white/80 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 shadow-sm cursor-pointer"
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </motion.button>
        </div>

        {/* Main Content Grid */}
        <main className="w-full max-w-6xl mx-auto px-4 sm:px-8 pb-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center z-10 my-auto">
          <div className="lg:col-span-7">
            <AuthShowcase/>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center">
            <motion.div
              className="w-full max-w-110 bg-white dark:bg-slate-900 rounded-3xl p-7 sm:p-8 shadow-xl shadow-slate-900/5 border border-slate-100 dark:border-slate-800"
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
              <div className="lg:hidden mb-4">
                <GhusnLogo size="sm" />
              </div>

              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                Create your account
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Join Ghusn and start sharing right away.
              </p>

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
                    Account created successfully! Taking you to login...
                  </motion.div>
                )}
              </AnimatePresence>

              <form
                onSubmit={handleSubmit(handleRegister)}
                className="mt-5 space-y-3.5"
                noValidate
              >
                {/* Name */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 }}
                >
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Full name
                  </label>
                  <input
                    type="text"
                    placeholder="Your name"
                    {...register("name")}
                    className={fieldClass(
                      Boolean(touchedFields.name && errors.name),
                    )}
                  />
                  {touchedFields.name && errors.name && (
                    <p className="mt-1 text-xs text-rose-500">
                      {errors.name.message}
                    </p>
                  )}
                </motion.div>

                {/* Username */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.13 }}
                >
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Username
                  </label>
                  <input
                    type="text"
                    placeholder="Choose a unique username"
                    {...register("username")}
                    className={fieldClass(
                      Boolean(touchedFields.username && errors.username),
                    )}
                  />
                  {touchedFields.username && errors.username && (
                    <p className="mt-1 text-xs text-rose-500">
                      {errors.username.message}
                    </p>
                  )}
                </motion.div>

                {/* Email */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.18 }}
                >
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Email address
                  </label>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    {...register("email")}
                    className={fieldClass(
                      Boolean(touchedFields.email && errors.email),
                    )}
                  />
                  {touchedFields.email && errors.email && (
                    <p className="mt-1 text-xs text-rose-500">
                      {errors.email.message}
                    </p>
                  )}
                </motion.div>

                {/* Password */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.23 }}
                >
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Create a password"
                      {...register("password")}
                      className={`${fieldClass(
                        Boolean(touchedFields.password && errors.password),
                      )} pr-10`}
                    />
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.85 }}
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label="Toggle password"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </motion.button>
                  </div>
                  {touchedFields.password && errors.password && (
                    <p className="mt-1 text-xs text-rose-500">
                      {errors.password.message}
                    </p>
                  )}
                </motion.div>

                {/* Confirm Password */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.28 }}
                >
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Confirm password
                  </label>
                  <div className="relative">
                    <input
                      type={showRePassword ? "text" : "password"}
                      placeholder="Type it again"
                      {...register("rePassword")}
                      className={`${fieldClass(
                        Boolean(touchedFields.rePassword && errors.rePassword),
                      )} pr-10`}
                    />
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.85 }}
                      onClick={() => setShowRePassword((prev) => !prev)}
                      aria-label="Toggle confirm password"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      {showRePassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </motion.button>
                  </div>
                  {touchedFields.rePassword && errors.rePassword && (
                    <p className="mt-1 text-xs text-rose-500">
                      {errors.rePassword.message}
                    </p>
                  )}
                </motion.div>

                {/* Birthday & Gender Row */}
                <motion.div
                  className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.33 }}
                >
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Birthday
                    </label>
                    <input
                      type="date"
                      {...register("dateOfBirth")}
                      className={fieldClass(
                        Boolean(touchedFields.dateOfBirth && errors.dateOfBirth),
                      )}
                    />
                    {touchedFields.dateOfBirth && errors.dateOfBirth && (
                      <p className="mt-1 text-xs text-rose-500">
                        {errors.dateOfBirth.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Gender
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(["male", "female"] as const).map((option) => {
                        const active = selectedGender === option;
                        return (
                          <motion.button
                            key={option}
                            type="button"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.96 }}
                            onClick={() =>
                              setValue("gender", option, {
                                shouldValidate: true,
                                shouldTouch: true,
                              })
                            }
                            className={`py-2.5 px-3 rounded-xl text-xs font-semibold capitalize border transition-all cursor-pointer ${
                              active
                                ? "bg-[#1877F2] text-white border-[#1877F2] shadow-sm shadow-blue-500/25"
                                : "bg-slate-50/70 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                            }`}
                          >
                            {option}
                          </motion.button>
                        );
                      })}
                    </div>
                    {touchedFields.gender && errors.gender && (
                      <p className="mt-1 text-xs text-rose-500">
                        {errors.gender.message}
                      </p>
                    )}
                  </div>
                </motion.div>

                <p className="text-[11px] text-slate-400 leading-relaxed pt-0.5">
                  People on Ghusn can find you by your name and username. You can
                  change your photo and password later in Settings.
                </p>

                <motion.button
                  type="submit"
                  disabled={isLoading}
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
                      <span>Creating account...</span>
                    </>
                  ) : (
                    "Sign up"
                  )}
                </motion.button>
              </form>

              <p className="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="text-[#1877F2] font-semibold hover:underline"
                >
                  Log in
                </Link>
              </p>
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