import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface CreatePostBoxProps {
  displayName: string;
  firstName: string;
  userPhoto?: string;
  isSubmitting: boolean;
  onCreatePost: (payload: {
    content: string;
    imageFile: File | null;
    onSuccessReset: () => void;
  }) => void;
}

export default function CreatePostBox({
  displayName,
  firstName,
  userPhoto,
  isSubmitting,
  onCreatePost,
}: CreatePostBoxProps) {
  const [postContent, setPostContent] = useState("");
  const [postImageFile, setPostImageFile] = useState<File | null>(null);
  const [privacy, setPrivacy] = useState<"Public" | "Followers">("Public");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const imagePreviewUrl = useMemo(() => {
    if (!postImageFile) return "";
    return URL.createObjectURL(postImageFile);
  }, [postImageFile]);

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
    };
  }, [imagePreviewUrl]);

  function clearSelectedImage() {
    setPostImageFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!postContent.trim() && !postImageFile) return;
    onCreatePost({
      content: postContent.trim(),
      imageFile: postImageFile,
      onSuccessReset: () => {
        setPostContent("");
        clearSelectedImage();
      },
    });
  }

  const canPublish = Boolean(postContent.trim() || postImageFile);

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className="w-full bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
    >
      <div className="flex items-center gap-3">
        <img
          src={
            userPhoto ||
            "https://pub-3cba56bacf9f4965bbb0989e07dada12.r2.dev/linkedPosts/default-profile.png"
          }
          alt={displayName}
          className="w-11 h-11 rounded-full object-cover shrink-0"
        />
        <div>
          <p className="font-bold text-sm sm:text-base text-slate-900 leading-tight">
            {displayName}
          </p>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() =>
              setPrivacy((prev) =>
                prev === "Public" ? "Followers" : "Public",
              )
            }
            className="mt-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200/80 text-xs font-medium text-slate-700 cursor-pointer transition-colors"
          >
            <i className="fa-solid fa-earth-americas text-[11px] text-slate-500"></i>
            <span>{privacy}</span>
            <i className="fa-solid fa-chevron-down text-[10px] text-slate-500"></i>
          </motion.button>
        </div>
      </div>

      <textarea
        rows={4}
        value={postContent}
        onChange={(e) => setPostContent(e.target.value)}
        placeholder={`What's on your mind, ${firstName}?`}
        className="w-full resize-none rounded-xl border border-slate-200/90 bg-white p-3.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-[#1d6ef2]/60 focus:ring-2 focus:ring-[#1d6ef2]/10 transition-all"
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0] ?? null;
          setPostImageFile(file);
        }}
      />

      <AnimatePresence>
        {imagePreviewUrl && (
          <motion.div
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.985 }}
            transition={{ duration: 0.2 }}
            className="relative rounded-2xl overflow-hidden border border-slate-200"
          >
            <button
              type="button"
              onClick={clearSelectedImage}
              aria-label="Remove media"
              className="absolute right-3 top-3 z-10 w-8 h-8 rounded-full bg-black/75 hover:bg-black text-white flex items-center justify-center cursor-pointer"
            >
              <i className="fa-solid fa-xmark text-sm"></i>
            </button>
            <img
              src={imagePreviewUrl}
              alt="Preview"
              className="w-full max-h-80 object-cover"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between pt-3 border-t border-slate-200/80">
        <div className="flex items-center gap-4 sm:gap-5">
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-700 hover:text-slate-900 cursor-pointer transition-colors"
          >
            <i className="fa-regular fa-image text-emerald-500 text-base"></i>
            <span className="hidden sm:inline">Photo/video</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            onClick={() =>
              setPostContent((prev) =>
                prev ? `${prev} 😊` : "Feeling good 😊",
              )
            }
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-700 hover:text-slate-900 cursor-pointer transition-colors"
          >
            <i className="fa-regular fa-face-smile text-amber-400 text-base"></i>
            <span className="hidden sm:inline">Feeling/activity</span>
          </motion.button>
        </div>

        <motion.button
          type="submit"
          whileHover={
            canPublish && !isSubmitting ? { scale: 1.02 } : undefined
          }
          whileTap={canPublish && !isSubmitting ? { scale: 0.96 } : undefined}
          disabled={!canPublish || isSubmitting}
          className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white transition-all ${
            canPublish && !isSubmitting
              ? "bg-[#1d6ef2] hover:bg-[#165bd0] cursor-pointer shadow-sm"
              : "bg-[#7aa7f5] cursor-not-allowed"
          }`}
        >
          <span>{isSubmitting ? "Posting..." : "Post"}</span>
          <i className="fa-regular fa-paper-plane text-xs"></i>
        </motion.button>
      </div>
    </motion.form>
  );
}