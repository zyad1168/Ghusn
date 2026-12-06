import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { IPost } from "../../interface/PostInterface";
import { formatPostTime } from "../../utils/formatRelativeTime";

interface PostHeaderAndBodyProps {
  post: IPost;
  formattedTime?: string;
  isSaved: boolean;
  canManagePost: boolean;
  isDeleting: boolean;
  isUpdatingPost: boolean;
  onToggleSave: () => void;
  onDeletePost: () => void;
  onUpdatePost: (payload: {
    body: string;
    image: File | null;
    onSuccessReset: () => void;
  }) => void;
  onOpenImage: (imageUrl: string) => void;
  onOpenUserProfile?: (userId?: string) => void;
}

export default function PostHeaderAndBody({
  post,
  formattedTime,
  isSaved,
  canManagePost,
  isDeleting,
  isUpdatingPost,
  onToggleSave,
  onDeletePost,
  onUpdatePost,
  onOpenImage,
  onOpenUserProfile,
}: PostHeaderAndBodyProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editBody, setEditBody] = useState(post.body || "");
  const [editImage, setEditImage] = useState<File | null>(null);
  const editFileRef = useRef<HTMLInputElement | null>(null);

  const editImagePreviewUrl = useMemo(() => {
    if (!editImage) return "";
    return URL.createObjectURL(editImage);
  }, [editImage]);

  useEffect(() => {
    return () => {
      if (editImagePreviewUrl) {
        URL.revokeObjectURL(editImagePreviewUrl);
      }
    };
  }, [editImagePreviewUrl]);

  function resetEditState() {
    setIsEditing(false);
    setEditImage(null);
    if (editFileRef.current) {
      editFileRef.current.value = "";
    }
  }

  function handleOpenEdit() {
    setMenuOpen(false);
    setEditBody(post.body || "");
    setEditImage(null);
    if (editFileRef.current) {
      editFileRef.current.value = "";
    }
    setIsEditing(true);
  }

  const authorId = String(post.user?._id || "");
  const authorName = post.user?.name || "User";
  const authorUsername =
    post.user?.username ||
    authorName.toLowerCase().replace(/\s+/g, "") ||
    "user";
  const createdLabel =
    formattedTime || formatPostTime(post.createdAt) || "Just now";

  return (
    <>
      <div className="flex items-center justify-between gap-3 p-4 sm:px-5">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={
              post.user?.photo ||
              "https://pub-3cba56bacf9f4965bbb0989e07dada12.r2.dev/linkedPosts/default-profile.png"
            }
            alt={authorName}
            onClick={() => onOpenUserProfile?.(authorId || undefined)}
            className="w-11 h-11 rounded-full object-cover shrink-0 border border-slate-100 cursor-pointer hover:opacity-90 transition-opacity"
          />
          <div className="min-w-0">
            <p
              onClick={() => onOpenUserProfile?.(authorId || undefined)}
              className="font-bold text-sm text-slate-900 truncate cursor-pointer hover:underline"
            >
              {authorName}
            </p>
            <div className="flex items-center gap-1.5 text-xs text-slate-400 flex-wrap">
              <span>@{authorUsername}</span>
              <span>·</span>
              <span>{createdLabel}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 text-slate-500">
                <i className="fa-solid fa-earth-americas text-[10px]"></i>
                <span>Public</span>
                <i className="fa-solid fa-chevron-down text-[9px]"></i>
              </span>
            </div>
          </div>
        </div>

        <div className="relative">
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Post options"
            className="w-9 h-9 rounded-full hover:bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center cursor-pointer transition-colors"
          >
            <i className="fa-solid fa-ellipsis text-base"></i>
          </motion.button>

          <AnimatePresence>
            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setMenuOpen(false)}
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -4 }}
                  transition={{ duration: 0.16, ease: "easeOut" }}
                  className="absolute right-0 top-10 z-30 w-48 rounded-2xl bg-white border border-slate-200/90 shadow-lg py-1.5"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onToggleSave();
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer transition-colors text-left"
                  >
                    <i
                      className={`${
                        isSaved
                          ? "fa-solid fa-bookmark text-[#1d6ef2]"
                          : "fa-regular fa-bookmark text-slate-500"
                      } w-4 text-center`}
                    ></i>
                    <span>{isSaved ? "Unsave post" : "Save post"}</span>
                  </button>

                  {canManagePost && (
                    <>
                      <button
                        type="button"
                        onClick={handleOpenEdit}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer transition-colors text-left"
                      >
                        <i className="fa-solid fa-pen text-slate-500 text-xs w-4 text-center"></i>
                        <span>Edit post</span>
                      </button>

                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => {
                          setMenuOpen(false);
                          onDeletePost();
                        }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50/70 disabled:opacity-60 cursor-pointer transition-colors text-left"
                      >
                        <i className="fa-regular fa-trash-can text-rose-600 w-4 text-center"></i>
                        <span>{isDeleting ? "Deleting..." : "Delete post"}</span>
                      </button>
                    </>
                  )}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      {isEditing ? (
        <div className="px-4 sm:px-5 pb-4 space-y-3 border-b border-slate-100">
          <textarea
            rows={3}
            value={editBody}
            onChange={(e) => setEditBody(e.target.value)}
            className="w-full resize-none rounded-xl border border-slate-200 p-3 text-sm text-slate-800 outline-none focus:border-[#1d6ef2]"
          />

          {(editImagePreviewUrl || post.image) && (
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
              {editImagePreviewUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setEditImage(null);
                    if (editFileRef.current) editFileRef.current.value = "";
                  }}
                  aria-label="Remove new photo"
                  className="absolute right-2.5 top-2.5 z-10 w-7 h-7 rounded-full bg-black/75 hover:bg-black text-white flex items-center justify-center text-xs cursor-pointer"
                >
                  ×
                </button>
              )}
              <img
                src={editImagePreviewUrl || post.image}
                alt="Post preview"
                className="w-full max-h-80 object-cover"
              />
            </div>
          )}

          <input
            ref={editFileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => setEditImage(e.target.files?.[0] ?? null)}
          />

          <div className="flex items-center justify-between gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => editFileRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <i className="fa-regular fa-image text-emerald-500"></i>
              <span>{editImage ? editImage.name : "Change photo"}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={resetEditState}
                className="px-3.5 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isUpdatingPost || (!editBody.trim() && !editImage)}
                onClick={() =>
                  onUpdatePost({
                    body: editBody.trim(),
                    image: editImage,
                    onSuccessReset: resetEditState,
                  })
                }
                className="px-4 py-1.5 rounded-lg bg-[#1d6ef2] hover:bg-[#165bd0] disabled:opacity-60 text-xs font-semibold text-white cursor-pointer"
              >
                {isUpdatingPost ? "Saving..." : "Save changes"}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          {post.body && (
            <div className="px-4 sm:px-5 pb-3 text-sm text-slate-800 whitespace-pre-line wrap-break-word">
              {post.body}
            </div>
          )}

          {post.image && (
            <div className="w-full bg-slate-100 overflow-hidden">
              <img
                src={post.image}
                alt={authorName}
                onClick={() => onOpenImage(post.image || "")}
                className="w-full max-h-130 object-cover cursor-pointer hover:opacity-95 transition-opacity"
              />
            </div>
          )}
        </>
      )}
    </>
  );
}