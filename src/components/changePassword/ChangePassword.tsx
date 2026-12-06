import { useContext, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import {  useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { AuthContext } from "../../context/AuthContext";

const changePasswordSchema = z
  .object({
    password: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Please re-enter your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;

export default function ChangePassword() {
  const { userToken, setUserToken } = useContext(AuthContext);
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const token = userToken || localStorage.getItem("userToken");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      password: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  function changePasswordRequest(values: ChangePasswordFormValues) {
    return axios.patch(
      "https://route-posts.routemisr.com/users/change-password",
      {
        password: values.password,
        newPassword: values.newPassword,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
  }

  const { mutate, isPending } = useMutation({
    mutationFn: changePasswordRequest,
    onSuccess: (response) => {
      setServerError("");
      setSuccessMsg("Password updated successfully.");

      const newToken =
        response?.data?.data?.token || response?.data?.token || "";
      if (newToken) {
        localStorage.setItem("userToken", newToken);
        if (typeof setUserToken === "function") {
          setUserToken(newToken);
        }
      }

      reset();
      navigate("/profile");
    },
    onError: (error: unknown) => {
      setSuccessMsg("");
      if (axios.isAxiosError(error)) {
        setServerError(
          error.response?.data?.message || "Failed to change password.",
        );
      } else {
        setServerError("Something went wrong.");
      }
    },
  });

  function onSubmit(values: ChangePasswordFormValues) {
    setServerError("");
    setSuccessMsg("");
    mutate(values);
  }

  return (
    <div className="min-h-screen bg-[#f4f5f7] py-7 px-3 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-3">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="flex justify-end"
        >
          
        </motion.div>

        <motion.section
          initial={{ opacity: 0, y: 18, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="bg-white rounded-3xl border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-6 sm:p-8"
        >
          <div className="flex items-start gap-4 mb-7">
            <motion.div
              initial={{ scale: 0.7, rotate: -18, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              whileHover={{ rotate: [0, -10, 10, 0], scale: 1.06 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="w-11 h-11 rounded-full bg-[#eaf2fe] text-[#1d6ef2] flex items-center justify-center shrink-0 mt-0.5 cursor-pointer"
            >
              <i className="fa-solid fa-key text-base"></i>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: 0.08 }}
            >
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight leading-snug">
                Change Password
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                Keep your account secure by using a strong password.
              </p>
            </motion.div>
          </div>

          <AnimatePresence mode="wait">
            {serverError && (
              <motion.div
                key="server-error"
                initial={{ opacity: 0, y: -8, x: -6 }}
                animate={{ opacity: 1, y: 0, x: [0, -6, 6, -4, 4, 0] }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.35 }}
                className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm font-medium text-rose-600"
              >
                {serverError}
              </motion.div>
            )}

            {successMsg && (
              <motion.div
                key="success-msg"
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3 }}
                className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm font-medium text-emerald-700"
              >
                {successMsg}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: 0.12 }}
              className="space-y-2"
            >
              <label
                htmlFor="current-password"
                className="block text-sm font-bold text-slate-800"
              >
                Current password
              </label>
              <motion.div
                whileFocus={{ scale: 1.005 }}
                transition={{ duration: 0.15 }}
              >
                <input
                  id="current-password"
                  type="password"
                  placeholder="Enter current password"
                  {...register("password")}
                  className={`w-full rounded-xl border px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-all duration-200 ${
                    errors.password
                      ? "border-rose-400 bg-rose-50/30 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10"
                      : "border-slate-200 bg-[#f8fafc]/70 hover:bg-white focus:bg-white focus:border-[#1d6ef2] focus:ring-4 focus:ring-[#1d6ef2]/10"
                  }`}
                />
              </motion.div>
              <AnimatePresence>
                {errors.password && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="text-xs font-medium text-rose-600"
                  >
                    {errors.password.message}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: 0.18 }}
              className="space-y-2"
            >
              <label
                htmlFor="new-password"
                className="block text-sm font-bold text-slate-800"
              >
                New password
              </label>
              <input
                id="new-password"
                type="password"
                placeholder="Enter new password"
                {...register("newPassword")}
                className={`w-full rounded-xl border px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-all duration-200 ${
                  errors.newPassword
                    ? "border-rose-400 bg-rose-50/30 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10"
                    : "border-slate-200 bg-[#f8fafc]/70 hover:bg-white focus:bg-white focus:border-[#1d6ef2] focus:ring-4 focus:ring-[#1d6ef2]/10"
                }`}
              />
              <p className="text-xs text-slate-500">
                At least 8 characters with uppercase, lowercase, number, and
                special character.
              </p>
              <AnimatePresence>
                {errors.newPassword && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="text-xs font-medium text-rose-600"
                  >
                    {errors.newPassword.message}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: 0.24 }}
              className="space-y-2"
            >
              <label
                htmlFor="confirm-new-password"
                className="block text-sm font-bold text-slate-800"
              >
                Confirm new password
              </label>
              <input
                id="confirm-new-password"
                type="password"
                placeholder="Re-enter new password"
                {...register("confirmPassword")}
                className={`w-full rounded-xl border px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-all duration-200 ${
                  errors.confirmPassword
                    ? "border-rose-400 bg-rose-50/30 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10"
                    : "border-slate-200 bg-[#f8fafc]/70 hover:bg-white focus:bg-white focus:border-[#1d6ef2] focus:ring-4 focus:ring-[#1d6ef2]/10"
                }`}
              />
              <AnimatePresence>
                {errors.confirmPassword && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="text-xs font-medium text-rose-600"
                  >
                    {errors.confirmPassword.message}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: 0.3 }}
              className="pt-1"
            >
              <motion.button
                type="submit"
                disabled={isPending}
                whileHover={{ scale: isPending ? 1 : 1.01 }}
                whileTap={{ scale: isPending ? 1 : 0.985 }}
                transition={{ type: "spring", stiffness: 450, damping: 26 }}
                className="w-full rounded-xl bg-[#8db9fc] hover:bg-[#1d6ef2] disabled:opacity-70 py-3.5 px-5 text-sm font-bold text-white shadow-xs hover:shadow-md cursor-pointer transition-colors duration-200 flex items-center justify-center gap-2"
              >
                {isPending && (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                )}
                <span>{isPending ? "Updating password..." : "Update password"}</span>
              </motion.button>
            </motion.div>
          </form>
        </motion.section>
      </div>
    </div>
  );
}