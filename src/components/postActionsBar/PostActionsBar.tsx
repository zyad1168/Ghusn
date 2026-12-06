import { motion } from "framer-motion";

interface PostActionsBarProps {
  liked: boolean;
  likesCount: number;
  sharesCount: number;
  commentsCount: number;
  showComments: boolean;
  isPageDetails: boolean;
  onLike: () => void;
  onToggleComments: () => void;
  onOpenComments: () => void;
  onOpenShare: () => void;
  onViewDetails: () => void;
}

export default function PostActionsBar({
  liked,
  likesCount,
  sharesCount,
  commentsCount,
  showComments,
  isPageDetails,
  onLike,
  onToggleComments,
  onOpenComments,
  onOpenShare,
  onViewDetails,
}: PostActionsBarProps) {
  return (
    <>
      <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-2.5 text-xs text-slate-500 border-t border-slate-100">
        <div className="flex items-center gap-1.5">
          <span className="w-5 h-5 rounded-full bg-[#1d6ef2] text-white inline-flex items-center justify-center text-[10px]">
            <i className="fa-solid fa-thumbs-up"></i>
          </span>
          <span>{likesCount} likes</span>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <span className="inline-flex items-center gap-1">
            <i className="fa-solid fa-repeat text-[11px] text-slate-400"></i>
            <span>{sharesCount} shares</span>
          </span>
          <button
            type="button"
            onClick={onOpenComments}
            className="hover:underline cursor-pointer"
          >
            {commentsCount} comments
          </button>
          {!isPageDetails && (
            <button
              type="button"
              onClick={onViewDetails}
              className="font-semibold text-[#1d6ef2] hover:underline cursor-pointer"
            >
              View details
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 p-3 sm:px-5 border-t border-slate-100">
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={onLike}
          className={`flex items-center justify-center gap-2 py-2 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
            liked
              ? "bg-[#e8f0fe] text-[#1d6ef2]"
              : "bg-slate-100/80 hover:bg-slate-200/70 text-slate-700"
          }`}
        >
          <i
            className={`${liked ? "fa-solid" : "fa-regular"} fa-thumbs-up`}
          ></i>
          <span>Like</span>
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={onToggleComments}
          className={`flex items-center justify-center gap-2 py-2 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${
            showComments
              ? "bg-[#e8f0fe] text-[#1d6ef2]"
              : "bg-slate-100/80 hover:bg-slate-200/70 text-slate-700"
          }`}
        >
          <i className="fa-regular fa-comment"></i>
          <span>Comment</span>
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={onOpenShare}
          className="flex items-center justify-center gap-2 py-2 rounded-xl bg-slate-100/80 hover:bg-slate-200/70 text-slate-700 text-xs sm:text-sm font-semibold cursor-pointer transition-colors"
        >
          <i className="fa-solid fa-share-nodes"></i>
          <span>Share</span>
        </motion.button>
      </div>
    </>
  );
}