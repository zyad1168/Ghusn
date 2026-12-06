import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { IPost } from "../../interface/PostInterface";

interface PostModalsProps {
  post: IPost;
  lightboxImage: string | null;
  shareModalOpen: boolean;
  isSharing: boolean;
  onCloseLightbox: () => void;
  onCloseShareModal: () => void;
  onConfirmShare: (note: string, onSuccessReset: () => void) => void;
}

export default function PostModals({
  post,
  lightboxImage,
  shareModalOpen,
  isSharing,
  onCloseLightbox,
  onCloseShareModal,
  onConfirmShare,
}: PostModalsProps) {
  const [shareNote, setShareNote] = useState("");

  useEffect(() => {
    if (!lightboxImage) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onCloseLightbox();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxImage, onCloseLightbox]);

  const authorName = post.user?.name || "User";
  const authorUsername =
    post.user?.username ||
    authorName.toLowerCase().replace(/\s+/g, "") ||
    "user";

  return (
    <>
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onCloseLightbox}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 sm:p-8"
          >
            <button
              type="button"
              onClick={onCloseLightbox}
              aria-label="Close image preview"
              className="fixed right-5 top-5 z-50 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center text-lg cursor-pointer transition-colors"
            >
              ×
            </button>

            <motion.img
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.18 }}
              src={lightboxImage}
              alt="Full view"
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] max-w-[92vw] object-contain rounded-lg shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {shareModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18 }}
              className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                <h3 className="text-base font-bold text-slate-900">
                  Share post
                </h3>
                <button
                  type="button"
                  onClick={onCloseShareModal}
                  aria-label="Close share modal"
                  className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onConfirmShare(shareNote, () => setShareNote(""));
                }}
                className="p-5 space-y-4"
              >
                <textarea
                  rows={3}
                  value={shareNote}
                  onChange={(e) => setShareNote(e.target.value)}
                  placeholder="Say something about this..."
                  className="w-full resize-none rounded-xl border border-slate-200 p-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-[#1d6ef2]"
                />

                <div className="rounded-2xl border border-slate-200/90 bg-slate-50/50 p-4 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={
                        post.user?.photo ||
                        "https://pub-3cba56bacf9f4965bbb0989e07dada12.r2.dev/linkedPosts/default-profile.png"
                      }
                      alt={authorName}
                      className="w-9 h-9 rounded-full object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {authorName}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        @{authorUsername}
                      </p>
                    </div>
                  </div>

                  {post.body && (
                    <p className="text-xs text-slate-700 line-clamp-3 whitespace-pre-line">
                      {post.body}
                    </p>
                  )}

                  {post.image && (
                    <img
                      src={post.image}
                      alt={authorName}
                      className="w-full max-h-48 object-cover rounded-xl"
                    />
                  )}
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={onCloseShareModal}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSharing}
                    className="px-4 py-2 rounded-xl bg-[#1d6ef2] hover:bg-[#165bd0] disabled:opacity-60 text-xs font-semibold text-white cursor-pointer"
                  >
                    {isSharing ? "Sharing..." : "Share now"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}