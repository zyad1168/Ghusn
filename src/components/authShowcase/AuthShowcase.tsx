import { motion } from "framer-motion";
import { Heart, MessageCircle, Repeat2, UserPlus } from "lucide-react";

export function GhusnLogo({ size = "md" }: { size?: "sm" | "md" }) {
  const boxSize = size === "sm" ? "w-8 h-8 rounded-xl" : "w-10 h-10 rounded-2xl";
  const textSize = size === "sm" ? "text-xl" : "text-2xl";

  return (
    <motion.div
      className="inline-flex items-center gap-2.5 select-none"
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 280, damping: 22 }}
      whileHover={{ scale: 1.03 }}
    >
      <motion.div
        className={`${boxSize} bg-[#1877F2] flex items-center justify-center shadow-md shadow-blue-500/25`}
        animate={{ rotate: [0, -3, 3, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      >
        <svg
          viewBox="0 0 24 24"
          className="w-5 h-5 text-white"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 21.5a1.25 1.25 0 0 1-1.25-1.25v-6.1C7.4 13.55 5 10.75 5 7.5a1.25 1.25 0 0 1 1.5-1.22c2.25.46 4.02 1.88 4.75 3.83.73-1.95 2.5-3.37 4.75-3.83A1.25 1.25 0 0 1 17.5 7.5c0 3.25-2.4 6.05-5.75 6.65v6.1A1.25 1.25 0 0 1 12 21.5Z" />
        </svg>
      </motion.div>
      <span
        className={`${textSize} font-extrabold tracking-tight text-slate-900 dark:text-white`}
      >
        Ghusn
      </span>
    </motion.div>
  );
}

export default function AuthShowcase() {
  return (
    <div className="hidden lg:flex flex-col justify-center max-w-xl mx-auto px-6 py-8 select-none">
      <GhusnLogo />

      <motion.h1
        className="mt-6 text-4xl xl:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.1 }}
      >
        Share the moments that{" "}
        <motion.span
          className="text-[#1877F2] inline-block"
          animate={{ opacity: [0.85, 1, 0.85] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        >
          matter.
        </motion.span>
      </motion.h1>

      <motion.p
        className="mt-4 text-base text-slate-500 dark:text-slate-400 leading-relaxed max-w-md"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.2 }}
      >
        Follow friends, post what you&apos;re up to and keep the conversation
        going, all in one place.
      </motion.p>

      {/* Mock Post Preview + Floating Badges */}
      <motion.div
        className="relative mt-10 w-full max-w-107.5 mx-auto"
        initial={{ opacity: 0, scale: 0.94, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 190, damping: 20, delay: 0.25 }}
      >
        {/* Top-right +128 Badge */}
        <motion.div
          className="absolute -top-4 -right-4 z-20 flex items-center gap-2 bg-white dark:bg-slate-800 px-3.5 py-2 rounded-2xl shadow-lg shadow-slate-900/10 border border-slate-100 dark:border-slate-700/70"
          animate={{ y: [0, -7, 0], rotate: [0, 2, 0] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
          whileHover={{ scale: 1.08 }}
        >
          <motion.span
            className="w-6 h-6 rounded-full bg-rose-500 text-white flex items-center justify-center"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          >
            <Heart className="w-3.5 h-3.5 fill-current" />
          </motion.span>
          <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
            +128
          </span>
        </motion.div>

        {/* Main Card */}
        <motion.div
          className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm rounded-3xl p-5 shadow-xl shadow-slate-900/5 border border-slate-100 dark:border-slate-700/60"
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="flex items-center gap-3">
            <motion.div
              className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/50 shrink-0"
              animate={{ opacity: [0.65, 1, 0.65] }}
              transition={{ duration: 2.4, repeat: Infinity }}
            />
            <div className="space-y-2 flex-1">
              <div className="h-2.5 w-28 rounded-full bg-slate-200 dark:bg-slate-700" />
              <div className="h-2 w-16 rounded-full bg-slate-100 dark:bg-slate-700/70" />
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-700/70" />
            <div className="h-2 w-4/5 rounded-full bg-slate-100 dark:bg-slate-700/70" />
          </div>

          <motion.div
            className="mt-4 h-36 rounded-2xl bg-blue-50/90 dark:bg-slate-900/60 border border-blue-100/80 dark:border-slate-700/50 flex items-center justify-center relative overflow-hidden"
            whileHover={{ scale: 1.01 }}
          >
            <motion.div
              className="absolute inset-0 bg-linear-to-r from-transparent via-white/35 dark:via-white/5 to-transparent -translate-x-full"
              animate={{ translateX: ["-100%", "200%"] }}
              transition={{ duration: 3.2, repeat: Infinity, repeatDelay: 2.5 }}
            />
            <svg
              viewBox="0 0 24 24"
              className="w-9 h-9 text-blue-300 dark:text-blue-500/60"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <rect x="3" y="3" width="18" height="18" rx="3" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <path d="m21 15-5-5L5 21" />
            </svg>
          </motion.div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/60 flex items-center gap-5 text-slate-400">
            <motion.div whileHover={{ scale: 1.25 }} whileTap={{ scale: 0.9 }}>
              <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
            </motion.div>
            <motion.div whileHover={{ scale: 1.25 }} whileTap={{ scale: 0.9 }}>
              <MessageCircle className="w-4 h-4" />
            </motion.div>
            <motion.div whileHover={{ scale: 1.25 }} whileTap={{ scale: 0.9 }}>
              <Repeat2 className="w-4 h-4" />
            </motion.div>
          </div>
        </motion.div>

        {/* Bottom-left New Follower Badge */}
        <motion.div
          className="absolute -bottom-4 -left-5 z-20 flex items-center gap-2.5 bg-white dark:bg-slate-800 px-3.5 py-2.5 rounded-2xl shadow-lg shadow-slate-900/10 border border-slate-100 dark:border-slate-700/70"
          animate={{ y: [0, 6, 0], x: [0, 3, 0] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
          whileHover={{ scale: 1.06 }}
        >
          <div className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-950 text-[#1877F2] flex items-center justify-center">
            <UserPlus className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-tight">
              New follower
            </p>
            <p className="text-[11px] text-slate-400">just now</p>
          </div>
        </motion.div>

        {/* Bottom-right Love this! Badge */}
        <motion.div
          className="absolute -bottom-5 right-2 z-20 flex items-center gap-1.5 bg-white dark:bg-slate-800 px-3.5 py-2 rounded-2xl shadow-lg shadow-slate-900/10 border border-slate-100 dark:border-slate-700/70"
          animate={{ y: [0, -6, 0], rotate: [0, -2, 0] }}
          transition={{ duration: 3.9, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
          whileHover={{ scale: 1.08 }}
        >
          <MessageCircle className="w-3.5 h-3.5 text-[#1877F2]" />
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
            Love this!
          </span>
        </motion.div>
      </motion.div>
    </div>
  );
}