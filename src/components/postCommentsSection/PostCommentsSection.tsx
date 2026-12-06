import { useEffect, useMemo, useRef, useState } from "react";

export interface CommentCreator {
  _id?: string;
  id?: string;
  userId?: string;
  name?: string;
  username?: string;
  email?: string;
  photo?: string;
}

export interface CommentItem {
  _id?: string;
  id?: string;
  content?: string;
  image?: string;
  createdAt?: string;
  commentCreator?: CommentCreator;
  user?: CommentCreator;
}

interface PostCommentsSectionProps {
  comments: CommentItem[];
  showComments: boolean;
  currentUserName?: string;
  currentUserPhoto?: string;
  isAddingComment: boolean;
  isUpdatingComment: boolean;
  isDeletingComment: boolean;
  checkIsCommentOwner: (c: CommentItem) => boolean;
  onAddComment: (payload: {
    content: string;
    image: File | null;
    previewUrl: string;
    onSuccessReset: () => void;
  }) => void;
  onUpdateComment: (payload: {
    commentId: string;
    newContent: string;
    newImage: File | null;
    previewUrl: string;
    onSuccessReset: () => void;
  }) => void;
  onDeleteComment: (commentId: string) => void;
  onOpenImage: (imageUrl: string) => void;
  onOpenUserProfile?: (userId?: string) => void;
}

export default function PostCommentsSection({
  comments,
  showComments,
  currentUserName,
  currentUserPhoto,
  isAddingComment,
  isUpdatingComment,
  isDeletingComment,
  checkIsCommentOwner,
  onAddComment,
  onUpdateComment,
  onDeleteComment,
  onOpenImage,
  onOpenUserProfile,
}: PostCommentsSectionProps) {
  const [sortOrder, setSortOrder] = useState<"relevant" | "newest">("relevant");
  const [openCommentMenuId, setOpenCommentMenuId] = useState<string | null>(
    null,
  );
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingCommentText, setEditingCommentText] = useState("");
  const [editingCommentImage, setEditingCommentImage] = useState<File | null>(
    null,
  );
  const editCommentFileRef = useRef<HTMLInputElement | null>(null);

  const [commentText, setCommentText] = useState("");
  const [commentImage, setCommentImage] = useState<File | null>(null);
  const commentFileRef = useRef<HTMLInputElement | null>(null);

  const commentPreviewUrl = useMemo(() => {
    if (!commentImage) return "";
    return URL.createObjectURL(commentImage);
  }, [commentImage]);

  const editingCommentPreviewUrl = useMemo(() => {
    if (!editingCommentImage) return "";
    return URL.createObjectURL(editingCommentImage);
  }, [editingCommentImage]);

  useEffect(() => {
    return () => {
      if (commentPreviewUrl) URL.revokeObjectURL(commentPreviewUrl);
    };
  }, [commentPreviewUrl]);

  useEffect(() => {
    return () => {
      if (editingCommentPreviewUrl) URL.revokeObjectURL(editingCommentPreviewUrl);
    };
  }, [editingCommentPreviewUrl]);

  function resetAddForm() {
    setCommentText("");
    setCommentImage(null);
    if (commentFileRef.current) commentFileRef.current.value = "";
  }

  function resetEditCommentForm() {
    setEditingCommentId(null);
    setEditingCommentText("");
    setEditingCommentImage(null);
    if (editCommentFileRef.current) editCommentFileRef.current.value = "";
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!commentText.trim() && !commentImage) return;
    onAddComment({
      content: commentText.trim(),
      image: commentImage,
      previewUrl: commentPreviewUrl,
      onSuccessReset: resetAddForm,
    });
  }

  const sortedComments = [...comments].sort((a, b) => {
    if (sortOrder === "newest") {
      return (
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime()
      );
    }
    return 0;
  });

  const topComment = sortedComments[0];
  const visibleComments = showComments
    ? sortedComments
    : topComment
      ? [topComment]
      : [];

  const canSendComment = Boolean(commentText.trim() || commentImage);

  return (
    <>
      {visibleComments.length > 0 && (
        <div className="border-t border-slate-100 bg-slate-50/40 p-4 sm:px-5 space-y-3">
          {showComments && (
            <div className="flex items-center justify-between gap-2 rounded-2xl bg-white border border-slate-200/80 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-900">
                  Comments
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#e8f0fe] text-[#1d6ef2] text-xs font-bold">
                  {comments.length}
                </span>
              </div>

              <select
                value={sortOrder}
                onChange={(e) =>
                  setSortOrder(e.target.value as "relevant" | "newest")
                }
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none cursor-pointer"
              >
                <option value="relevant">Most relevant</option>
                <option value="newest">Newest</option>
              </select>
            </div>
          )}

          <input
            ref={editCommentFileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => setEditingCommentImage(e.target.files?.[0] ?? null)}
          />

          <div className="space-y-3">
            {visibleComments.map((c, idx) => {
              const cId = c._id || c.id || `comment-${idx}`;
              const creator = c.commentCreator || c.user;
              const creatorId = String(
                creator?._id || creator?.id || creator?.userId || "",
              );
              const cUser = creator?.name || "User";
              const cHandle =
                creator?.username || cUser.toLowerCase().replace(/\s+/g, "");
              const cPhoto =
                creator?.photo ||
                "https://pub-3cba56bacf9f4965bbb0989e07dada12.r2.dev/linkedPosts/default-profile.png";
              const cDate = c.createdAt
                ? new Date(c.createdAt).toLocaleDateString()
                : "";
              const isMyComment = checkIsCommentOwner(c);
              const isEditingThis = editingCommentId === cId;

              return (
                <div key={cId} className="flex items-start gap-2.5">
                  <img
                    src={cPhoto}
                    alt={cUser}
                    onClick={() => onOpenUserProfile?.(creatorId || undefined)}
                    className="w-8 h-8 rounded-full object-cover shrink-0 mt-1 cursor-pointer hover:opacity-90 transition-opacity"
                  />
                  <div className="flex-1 space-y-1 min-w-0">
                    <div className="relative rounded-2xl bg-slate-100/90 px-3.5 py-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap min-w-0">
                          <span
                            onClick={() =>
                              onOpenUserProfile?.(creatorId || undefined)
                            }
                            className="text-xs font-bold text-slate-900 cursor-pointer hover:underline"
                          >
                            {cUser}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            @{cHandle}
                          </span>
                          {cDate && (
                            <span className="text-[11px] text-slate-400">
                              · {cDate}
                            </span>
                          )}
                        </div>

                        {isMyComment && (
                          <div className="relative shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenCommentMenuId((prev) =>
                                  prev === cId ? null : cId,
                                )
                              }
                              aria-label="Comment options"
                              className="w-7 h-7 rounded-full hover:bg-slate-200/80 text-slate-500 hover:text-slate-800 flex items-center justify-center cursor-pointer transition-colors"
                            >
                              <i className="fa-solid fa-ellipsis text-xs"></i>
                            </button>

                            {openCommentMenuId === cId && (
                              <>
                                <div
                                  className="fixed inset-0 z-10"
                                  onClick={() => setOpenCommentMenuId(null)}
                                />
                                <div className="absolute right-0 top-7 z-20 w-32 rounded-xl bg-white border border-slate-200 shadow-md py-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOpenCommentMenuId(null);
                                      setEditingCommentId(cId);
                                      setEditingCommentText(c.content || "");
                                      setEditingCommentImage(null);
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer text-left"
                                  >
                                    <i className="fa-solid fa-pen text-[11px] text-slate-500"></i>
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isDeletingComment}
                                    onClick={() => {
                                      setOpenCommentMenuId(null);
                                      onDeleteComment(cId);
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer text-left"
                                  >
                                    <i className="fa-regular fa-trash-can text-xs text-rose-600"></i>
                                    <span>
                                      {isDeletingComment
                                        ? "Deleting..."
                                        : "Delete"}
                                    </span>
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        )}
                      </div>

                      {isEditingThis ? (
                        <div className="mt-2 space-y-2">
                          <input
                            type="text"
                            value={editingCommentText}
                            onChange={(e) =>
                              setEditingCommentText(e.target.value)
                            }
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs sm:text-sm text-slate-800 outline-none focus:border-[#1d6ef2]"
                          />

                          {(editingCommentPreviewUrl || c.image) && (
                            <div className="relative inline-block">
                              {editingCommentPreviewUrl && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingCommentImage(null);
                                    if (editCommentFileRef.current)
                                      editCommentFileRef.current.value = "";
                                  }}
                                  aria-label="Remove new comment photo"
                                  className="absolute -top-1.5 -right-1.5 z-10 w-5 h-5 rounded-full bg-black text-white text-[10px] flex items-center justify-center cursor-pointer"
                                >
                                  ×
                                </button>
                              )}
                              <img
                                src={editingCommentPreviewUrl || c.image}
                                alt="Comment preview"
                                className="h-24 rounded-xl object-cover"
                              />
                            </div>
                          )}

                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <button
                              type="button"
                              onClick={() =>
                                editCommentFileRef.current?.click()
                              }
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                              <i className="fa-regular fa-image text-emerald-500"></i>
                              <span>
                                {editingCommentImage
                                  ? editingCommentImage.name
                                  : "Change photo"}
                              </span>
                            </button>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={resetEditCommentForm}
                                className="px-2.5 py-1 rounded-lg bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                disabled={
                                  isUpdatingComment ||
                                  (!editingCommentText.trim() &&
                                    !editingCommentImage)
                                }
                                onClick={() =>
                                  onUpdateComment({
                                    commentId: cId,
                                    newContent: editingCommentText.trim(),
                                    newImage: editingCommentImage,
                                    previewUrl: editingCommentPreviewUrl,
                                    onSuccessReset: resetEditCommentForm,
                                  })
                                }
                                className="px-3 py-1 rounded-lg bg-[#1d6ef2] hover:bg-[#165bd0] disabled:opacity-60 text-xs font-semibold text-white cursor-pointer"
                              >
                                {isUpdatingComment ? "Saving..." : "Save"}
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <>
                          {c.content && (
                            <p className="text-xs sm:text-sm text-slate-700 mt-1 wrap-break-word">
                              {c.content}
                            </p>
                          )}
                          {c.image && (
                            <img
                              src={c.image}
                              alt="Comment attachment"
                              onClick={() => onOpenImage(c.image || "")}
                              className="mt-2 rounded-xl max-h-60 object-cover cursor-pointer hover:opacity-95 transition-opacity"
                            />
                          )}
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-3 px-2 text-[11px] text-slate-400">
                      <span>Like (0)</span>
                      <span>Reply</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {showComments && (
        <div className="border-t border-slate-100 bg-slate-50/40 p-4 sm:px-5">
          <form onSubmit={handleSubmit} className="flex items-start gap-2.5">
            <img
              src={
                currentUserPhoto ||
                "https://pub-3cba56bacf9f4965bbb0989e07dada12.r2.dev/linkedPosts/default-profile.png"
              }
              alt={currentUserName || "zyad"}
              className="w-9 h-9 rounded-full object-cover shrink-0 mt-1"
            />
            <div className="flex-1 rounded-2xl bg-slate-100/80 border border-slate-200/80 p-3 space-y-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={`Comment as ${currentUserName?.split(" ")[0] || "zyad"}...`}
                className="w-full bg-transparent text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 outline-none"
              />

              {commentPreviewUrl && (
                <div className="relative inline-block">
                  <img
                    src={commentPreviewUrl}
                    alt="Comment preview"
                    className="h-20 rounded-xl object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setCommentImage(null);
                      if (commentFileRef.current)
                        commentFileRef.current.value = "";
                    }}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-black text-white text-[10px] flex items-center justify-center cursor-pointer"
                  >
                    ×
                  </button>
                </div>
              )}

              <input
                ref={commentFileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setCommentImage(e.target.files?.[0] ?? null)}
              />

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-3 text-slate-400">
                  <button
                    type="button"
                    onClick={() => commentFileRef.current?.click()}
                    className="hover:text-slate-600 cursor-pointer"
                  >
                    <i className="fa-regular fa-image text-sm"></i>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCommentText((prev) => (prev ? `${prev} 😊` : "😊"))
                    }
                    className="hover:text-slate-600 cursor-pointer"
                  >
                    <i className="fa-regular fa-face-smile text-sm"></i>
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={!canSendComment || isAddingComment}
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-white transition-colors ${
                    canSendComment && !isAddingComment
                      ? "bg-[#1d6ef2] hover:bg-[#165bd0] cursor-pointer"
                      : "bg-[#9ec0fa] cursor-not-allowed"
                  }`}
                >
                  <i className="fa-regular fa-paper-plane text-xs"></i>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </>
  );
}