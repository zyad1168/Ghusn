import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-[#f4f5f7] overflow-hidden flex items-center justify-center px-4 py-10 select-none">
      <motion.div
        animate={{ rotate: [0, 8, -6, 0], y: [0, -10, 6, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute top-14 left-[10%] text-slate-300/80 text-3xl font-black -rotate-12"
      >
        ?/!
      </motion.div>

      <motion.div
        animate={{ rotate: [0, -12, 10, 0], x: [0, 12, -8, 0] }}
        transition={{ duration: 8.5, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute bottom-16 right-[12%] text-slate-300/80 text-4xl font-black rotate-12"
      >
        #404
      </motion.div>

      <motion.div
        animate={{ scale: [1, 1.08, 0.96, 1], rotate: [0, 180, 360] }}
        transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
        className="pointer-events-none absolute top-24 right-[18%] w-16 h-16 rounded-2xl border-2 border-dashed border-[#1d6ef2]/25"
      />

      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="relative z-10 max-w-xl w-full bg-white rounded-3xl border border-slate-200/90 shadow-[0_10px_35px_rgba(15,23,42,0.06)] p-7 sm:p-10 text-center overflow-hidden"
      >
        <div className="relative inline-flex items-center justify-center mb-4">
          <motion.span
            animate={{
              x: [-3, 4, -2, 3, -3],
              y: [1, -2, 2, -1, 1],
              opacity: [0.65, 0.9, 0.55, 0.85, 0.65],
            }}
            transition={{ duration: 0.32, repeat: Infinity, repeatDelay: 1.4 }}
            className="absolute text-7xl sm:text-8xl font-black tracking-tighter text-[#1d6ef2]/45 pointer-events-none"
          >
            404
          </motion.span>

          <motion.span
            animate={{
              x: [3, -4, 2, -3, 3],
              y: [-1, 2, -2, 1, -1],
              opacity: [0.6, 0.85, 0.5, 0.8, 0.6],
            }}
            transition={{ duration: 0.28, repeat: Infinity, repeatDelay: 1.6 }}
            className="absolute text-7xl sm:text-8xl font-black tracking-tighter text-rose-500/40 pointer-events-none"
          >
            404
          </motion.span>

          <motion.h1
            animate={{
              skewX: [0, -7, 6, -3, 0],
              x: [0, -2, 2, 0],
            }}
            transition={{ duration: 0.4, repeat: Infinity, repeatDelay: 2.1 }}
            className="relative text-7xl sm:text-8xl font-black tracking-tighter text-slate-900"
          >
            404
          </motion.h1>

          <motion.div
            animate={{
              scaleX: [0.6, 1.15, 0.75, 1.05, 0.6],
              x: [-6, 8, -4, 5, -6],
            }}
            transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 space-y-2"
          >
            <div className="h-[2.5px] w-full bg-slate-900/75 -rotate-3 rounded-full" />
            <div className="h-0.5 w-4/5 mx-auto bg-[#1d6ef2]/80 rotate-2 rounded-full" />
            <div className="h-0.5 w-11/12 ml-auto bg-rose-500/70 -rotate-1 rounded-full" />
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.3 }}
          className="space-y-2 mt-2"
        >
          <p className="text-lg sm:text-xl font-extrabold text-slate-900">
            This branch got tangled or lost
          </p>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
            The page you are looking for does not exist, was moved, or the link
            went sideways.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.3 }}
          className="mt-7 flex items-center justify-center gap-3 flex-wrap"
        >
          <motion.button
            type="button"
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-700 cursor-pointer transition-colors"
          >
            <i className="fa-solid fa-arrow-left text-xs"></i>
            <span>Go back</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03, y: -1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1d6ef2] hover:bg-[#165bd0] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm cursor-pointer transition-colors"
          >
            <i className="fa-solid fa-seedling text-xs"></i>
            <span>Back to Ghusn</span>
          </motion.button>
        </motion.div>
      </motion.div>
    </div>
  );
}