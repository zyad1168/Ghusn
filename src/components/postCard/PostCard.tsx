import { useContext, useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import type { IPost } from "../../interface/PostInterface";
import { AuthContext } from "../../context/AuthContext";
import { formatPostTime } from "../../utils/formatRelativeTime";
import PostHeaderAndBody from "../postHeaderAndBody/PostHeaderAndBody";
import PostActionsBar from "../postActionsBar/PostActionsBar";
import PostCommentsSection, {
  type CommentCreator,
  type CommentItem,
} from "../postCommentsSection/PostCommentsSection";
import PostModals from "../postModals/PostModals";

interface PostCardProps {
  post: IPost;
  isSaved?: boolean;
  isOwner?: boolean;
  isPageDetails?: boolean;
  allComments?: CommentItem[];
  onToggleSave?: (postId: string) => void;
}

function readStoredComments(postId: string): CommentItem[] {
  if (!postId) return [];
  try {
    const raw = localStorage.getItem(`ghusn_comments_${postId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredComments(postId: string, comments: CommentItem[]) {
  if (!postId) return;
  try {
    localStorage.setItem(`ghusn_comments_${postId}`, JSON.stringify(comments));
  } catch {
    // ignore storage quota errors
  }
}

function getCommentKey(c: CommentItem, idx = 0): string {
  return c._id || c.id || `${c.content ?? ""}-${c.createdAt ?? ""}-${idx}`;
}

export default function PostCard({
  post,
  isSaved = false,
  isOwner = false,
  isPageDetails = false,
  allComments,
  onToggleSave,
}: PostCardProps) {
  const { userToken } = useContext(AuthContext);
  const token = userToken || localStorage.getItem("userToken");
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const postId = String(post._id || post.id || "");
  const formattedPostTime = formatPostTime(post.createdAt);

  const initialLikesCount =
    typeof post.likesCount === "number"
      ? post.likesCount
      : Array.isArray(post.likes)
        ? post.likes.length
        : 0;

  const initialSharesCount =
    typeof post.sharesCount === "number" ? post.sharesCount : 0;

  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState<number>(initialLikesCount);
  const [sharesCount, setSharesCount] = useState<number>(initialSharesCount);
  const [showComments, setShowComments] = useState<boolean>(isPageDetails);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  const [localComments, setLocalComments] = useState<CommentItem[]>(() => {
    const fromProp = Array.isArray(allComments) ? allComments : [];
    const fromPost = post.topComment
      ? [post.topComment as unknown as CommentItem]
      : [];
    const fromStorage = readStoredComments(postId);
    const map = new Map<string, CommentItem>();
    [...fromPost, ...fromProp, ...fromStorage].forEach((item, i) => {
      map.set(getCommentKey(item, i), item);
    });
    return Array.from(map.values());
  });

  const { data: fetchedCommentsRes } = useQuery({
    queryKey: ["getPostComments", postId],
    queryFn: async () => {
      const res = await axios.get(
        `https://route-posts.routemisr.com/posts/${postId}/comments`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const list: CommentItem[] =
        res?.data?.data?.comments ??
        res?.data?.comments ??
        (Array.isArray(res?.data?.data) ? res.data.data : []);
      return Array.isArray(list) ? list : [];
    },
    enabled: Boolean(token && postId) && !Array.isArray(allComments),
    staleTime: 1000 * 30,
  });

  useEffect(() => {
    const fromProp = Array.isArray(allComments) ? allComments : [];
    const fromPost = post.topComment
      ? [post.topComment as unknown as CommentItem]
      : [];
    const fromApi = Array.isArray(fetchedCommentsRes) ? fetchedCommentsRes : [];
    const fromStorage = readStoredComments(postId);

    if (
      fromProp.length === 0 &&
      fromPost.length === 0 &&
      fromApi.length === 0 &&
      fromStorage.length === 0
    ) {
      return;
    }

    setLocalComments((prev) => {
      const map = new Map<string, CommentItem>();
      const sourceList =
        fromProp.length > 0
          ? fromProp
          : fromApi.length > 0
            ? fromApi
            : fromPost;

      sourceList.forEach((item, i) => {
        map.set(getCommentKey(item, i), item);
      });

      fromStorage.forEach((item, i) => {
        const key = getCommentKey(item, i);
        if (!map.has(key)) {
          map.set(key, item);
        }
      });

      prev.forEach((item, i) => {
        const key = getCommentKey(item, i);
        if (!map.has(key) && String(item._id || "").startsWith("temp-")) {
          map.set(key, item);
        }
      });

      const merged = Array.from(map.values());
      writeStoredComments(postId, merged);
      return merged;
    });
  }, [allComments, post.topComment, fetchedCommentsRes, postId]);

  const { data: profileRes } = useQuery({
    queryKey: ["getProfileData"],
    queryFn: () =>
      axios.get("https://route-posts.routemisr.com/users/profile-data", {
        headers: { Authorization: `Bearer ${token}` },
      }),
    enabled: Boolean(token),
  });

  const currentUser: CommentCreator | undefined =
    profileRes?.data?.data?.user ?? profileRes?.data?.user;

  const currentUserId =
    currentUser?._id ||
    currentUser?.id ||
    currentUser?.userId ||
    localStorage.getItem("userId") ||
    "";
  const currentUsername = (
    currentUser?.username ||
    localStorage.getItem("username") ||
    ""
  ).toLowerCase();
  const currentName = (
    currentUser?.name ||
    localStorage.getItem("userName") ||
    ""
  ).toLowerCase();
  const currentEmail = (
    currentUser?.email ||
    localStorage.getItem("userEmail") ||
    ""
  ).toLowerCase();

  useEffect(() => {
    const postWithLikes = post as IPost & {
      isLiked?: boolean;
      liked?: boolean;
      likes?: Array<string | { _id?: string; id?: string }>;
    };

    if (typeof postWithLikes.isLiked === "boolean") {
      setLiked(postWithLikes.isLiked);
    } else if (typeof postWithLikes.liked === "boolean") {
      setLiked(postWithLikes.liked);
    } else if (Array.isArray(postWithLikes.likes) && currentUserId) {
      const hasLiked = postWithLikes.likes.some((entry) => {
        if (typeof entry === "string") {
          return String(entry) === String(currentUserId);
        }
        const likeObj = entry as
          | { _id?: string; id?: string }
          | null
          | undefined;
        return String(likeObj?._id || likeObj?.id || "") === String(currentUserId);
      });
      setLiked(hasLiked);
    }
  }, [post, currentUserId]);

  useEffect(() => {
    setLikesCount(initialLikesCount);
  }, [initialLikesCount, postId]);

  const postAuthorId = useMemo(() => {
    const postUserObj =
      typeof post.user === "object" && post.user !== null
        ? (post.user as unknown as CommentCreator)
        : undefined;
    return String(
      postUserObj?._id ||
        postUserObj?.id ||
        postUserObj?.userId ||
        (typeof post.user === "string" ? post.user : "") ||
        "",
    );
  }, [post.user]);

  const canManagePost = useMemo(() => {
    if (isOwner) return true;
    const postUserObj =
      typeof post.user === "object" && post.user !== null
        ? (post.user as unknown as CommentCreator)
        : undefined;

    if (
      currentUserId &&
      postAuthorId &&
      String(postAuthorId) === String(currentUserId)
    ) {
      return true;
    }
    const pUsername = postUserObj?.username?.toLowerCase();
    if (currentUsername && pUsername && pUsername === currentUsername) {
      return true;
    }
    const pName = postUserObj?.name?.toLowerCase();
    if (currentName && pName && pName === currentName) {
      return true;
    }
    const pEmail = postUserObj?.email?.toLowerCase();
    if (currentEmail && pEmail && pEmail === currentEmail) {
      return true;
    }
    return false;
  }, [
    isOwner,
    post.user,
    postAuthorId,
    currentUserId,
    currentUsername,
    currentName,
    currentEmail,
  ]);

  function handleOpenUserProfile(targetId?: string) {
    const resolvedId = String(targetId || postAuthorId || "");
    if (!resolvedId) return;
    if (currentUserId && resolvedId === String(currentUserId)) {
      navigate("/profile");
      return;
    }
    navigate(`/profile/${resolvedId}`);
  }

  function checkIsCommentOwner(c: CommentItem): boolean {
    const creator = c.commentCreator || c.user;
    const creatorId = creator?._id || creator?.id || creator?.userId;
    if (
      currentUserId &&
      creatorId &&
      String(creatorId) === String(currentUserId)
    ) {
      return true;
    }
    const creatorUsername = creator?.username?.toLowerCase();
    if (
      currentUsername &&
      creatorUsername &&
      creatorUsername === currentUsername
    ) {
      return true;
    }
    const creatorName = creator?.name?.toLowerCase();
    if (currentName && creatorName && creatorName === currentName) {
      return true;
    }
    const creatorEmail = creator?.email?.toLowerCase();
    if (currentEmail && creatorEmail && creatorEmail === currentEmail) {
      return true;
    }
    return false;
  }

  const { mutate: toggleLikeMutate, isPending: isTogglingLike } = useMutation({
    mutationFn: () =>
      axios.put(
        `https://route-posts.routemisr.com/posts/${postId}/like`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      ),
    onMutate: () => {
      const prevLiked = liked;
      const prevCount = likesCount;
      const nextLiked = !prevLiked;
      const nextCount = nextLiked ? prevCount + 1 : Math.max(0, prevCount - 1);

      setLiked(nextLiked);
      setLikesCount(nextCount);

      return { prevLiked, prevCount };
    },
    onSuccess: (res) => {
      const payload = res?.data?.data ?? res?.data;
      if (typeof payload?.liked === "boolean") {
        setLiked(payload.liked);
      } else if (typeof payload?.isLiked === "boolean") {
        setLiked(payload.isLiked);
      }
      if (typeof payload?.likesCount === "number") {
        setLikesCount(payload.likesCount);
      } else if (Array.isArray(payload?.likes)) {
        setLikesCount(payload.likes.length);
      }

      queryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
      queryClient.invalidateQueries({ queryKey: ["getHomeFeed"] });
      queryClient.invalidateQueries({ queryKey: ["getPostDetails", postId] });
    },
    onError: (err, _vars, context) => {
      if (context) {
        setLiked(context.prevLiked);
        setLikesCount(context.prevCount);
      }
      console.log(err);
      toast.error(
        axios.isAxiosError(err)
          ? err.response?.data?.message || "Failed to update like"
          : "Failed to update like",
        { position: "bottom-right", duration: 2000 },
      );
    },
  });

  const { mutate: deletePostMutate, isPending: isDeleting } = useMutation({
    mutationFn: () =>
      axios.delete(`https://route-posts.routemisr.com/posts/${postId}`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
    onSuccess: () => {
      localStorage.removeItem(`ghusn_comments_${postId}`);

      const removePostFromCache = (oldData: unknown) => {
        if (!oldData || typeof oldData !== "object") return oldData;
        const dataObj = oldData as {
          data?: { posts?: IPost[] } | IPost[];
          posts?: IPost[];
        };

        const filterList = (list?: IPost[]) =>
          Array.isArray(list)
            ? list.filter((p) => String(p._id || p.id || "") !== postId)
            : list;

        if (Array.isArray(dataObj.posts)) {
          return { ...dataObj, posts: filterList(dataObj.posts) };
        }
        if (Array.isArray(dataObj.data)) {
          return { ...dataObj, data: filterList(dataObj.data) };
        }
        if (
          dataObj.data &&
          typeof dataObj.data === "object" &&
          Array.isArray(dataObj.data.posts)
        ) {
          return {
            ...dataObj,
            data: {
              ...dataObj.data,
              posts: filterList(dataObj.data.posts),
            },
          };
        }
        return oldData;
      };

      queryClient.setQueryData(["getAllPosts"], removePostFromCache);
      queryClient.setQueryData(["getHomeFeed"], removePostFromCache);

      queryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
      queryClient.invalidateQueries({ queryKey: ["getHomeFeed"] });

      toast.success("Post deleted successfully", {
        position: "bottom-right",
        duration: 2500,
      });

      if (isPageDetails) {
        navigate(-1);
      }
    },
    onError: (err) => {
      console.log(err);
      toast.error(
        axios.isAxiosError(err)
          ? err.response?.data?.message || "Failed to delete post"
          : "Failed to delete post",
        { position: "bottom-right", duration: 2500 },
      );
    },
  });

  const { mutate: editPostMutate, isPending: isUpdatingPost } = useMutation({
    mutationFn: async ({
      body,
      image,
    }: {
      body: string;
      image: File | null;
      onSuccessReset: () => void;
    }) => {
      const formData = new FormData();
      if (body) formData.append("body", body);
      if (image) formData.append("image", image);
      return axios.put(
        `https://route-posts.routemisr.com/posts/${postId}`,
        formData,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
    },
    onSuccess: (_res, vars) => {
      vars.onSuccessReset();
      queryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
      queryClient.invalidateQueries({ queryKey: ["getHomeFeed"] });
      queryClient.invalidateQueries({ queryKey: ["getPostDetails", postId] });
      toast.success("Post updated successfully", {
        position: "bottom-right",
        duration: 2500,
      });
    },
    onError: (err) => {
      console.log(err);
      toast.error(
        axios.isAxiosError(err)
          ? err.response?.data?.message || "Failed to update post"
          : "Failed to update post",
        { position: "bottom-right", duration: 2500 },
      );
    },
  });

  const { mutate: addCommentMutate, isPending: isAddingComment } = useMutation({
    mutationFn: async ({
      content,
      image,
      previewUrl,
    }: {
      content: string;
      image: File | null;
      previewUrl: string;
      onSuccessReset: () => void;
    }) => {
      const formData = new FormData();
      if (content) formData.append("content", content);
      if (image) formData.append("image", image);

      const res = await axios.post(
        `https://route-posts.routemisr.com/posts/${postId}/comments`,
        formData,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      return { res, content, previewUrl };
    },
    onSuccess: ({ res, content, previewUrl }, vars) => {
      vars.onSuccessReset();

      const serverComment: CommentItem | undefined =
        res?.data?.data?.comment ??
        res?.data?.comment ??
        (res?.data?.data &&
        typeof res.data.data === "object" &&
        !Array.isArray(res.data.data)
          ? res.data.data
          : undefined);

      const fallbackComment: CommentItem = {
        _id: `temp-${Date.now()}`,
        content,
        image: previewUrl || undefined,
        createdAt: new Date().toISOString(),
        commentCreator: {
          _id: currentUser?._id || currentUser?.id,
          name: currentUser?.name || "zyad",
          username:
            currentUser?.username ||
            (currentUser?.name || "zyad").toLowerCase().replace(/\s+/g, ""),
          photo:
            currentUser?.photo ||
            "https://pub-3cba56bacf9f4965bbb0989e07dada12.r2.dev/linkedPosts/default-profile.png",
        },
      };

      const createdComment: CommentItem = {
        ...fallbackComment,
        ...(serverComment || {}),
        content: serverComment?.content || fallbackComment.content,
        image: serverComment?.image || fallbackComment.image,
        commentCreator:
          serverComment?.commentCreator ||
          serverComment?.user ||
          fallbackComment.commentCreator,
        createdAt: serverComment?.createdAt || fallbackComment.createdAt,
      };

      setLocalComments((prev) => {
        const next = [...prev, createdComment];
        writeStoredComments(postId, next);
        return next;
      });
      setShowComments(true);

      queryClient.invalidateQueries({ queryKey: ["getPostComments", postId] });
      queryClient.invalidateQueries({ queryKey: ["getPostDetails", postId] });
      queryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
      queryClient.invalidateQueries({ queryKey: ["getHomeFeed"] });
      toast.success("Comment added", {
        position: "bottom-right",
        duration: 2000,
      });
    },
    onError: (err) => {
      console.log(err);
      toast.error(
        axios.isAxiosError(err)
          ? err.response?.data?.message || "Failed to add comment"
          : "Failed to add comment",
        { position: "bottom-right", duration: 2000 },
      );
    },
  });

  const { mutate: updateCommentMutate, isPending: isUpdatingComment } =
    useMutation({
      mutationFn: async ({
        commentId,
        newContent,
        newImage,
        previewUrl,
      }: {
        commentId: string;
        newContent: string;
        newImage: File | null;
        previewUrl: string;
        onSuccessReset: () => void;
      }) => {
        let updatedImageUrl = previewUrl;
        if (!commentId.startsWith("temp-")) {
          const formData = new FormData();
          formData.append("content", newContent);
          if (newImage) formData.append("image", newImage);

          const res = await axios.put(
            `https://route-posts.routemisr.com/posts/${postId}/comments/${commentId}`,
            formData,
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );
          const serverImg =
            res?.data?.data?.comment?.image ??
            res?.data?.comment?.image ??
            res?.data?.data?.image;
          if (serverImg) {
            updatedImageUrl = serverImg;
          }
        }
        return { commentId, newContent, updatedImageUrl };
      },
      onSuccess: ({ commentId, newContent, updatedImageUrl }, vars) => {
        vars.onSuccessReset();
        setLocalComments((prev) => {
          const next = prev.map((item) => {
            const id = item._id || item.id || "";
            if (id !== commentId) return item;
            return {
              ...item,
              content: newContent,
              ...(updatedImageUrl ? { image: updatedImageUrl } : {}),
            };
          });
          writeStoredComments(postId, next);
          return next;
        });

        queryClient.invalidateQueries({ queryKey: ["getPostComments", postId] });
        queryClient.invalidateQueries({ queryKey: ["getPostDetails", postId] });
        queryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getHomeFeed"] });
        toast.success("Comment updated", {
          position: "bottom-right",
          duration: 2000,
        });
      },
      onError: (err) => {
        console.log(err);
        toast.error("Failed to update comment", {
          position: "bottom-right",
          duration: 2000,
        });
      },
    });

  const { mutate: deleteCommentMutate, isPending: isDeletingComment } =
    useMutation({
      mutationFn: async (commentId: string) => {
        if (!commentId.startsWith("temp-")) {
          await axios.delete(
            `https://route-posts.routemisr.com/posts/${postId}/comments/${commentId}`,
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );
        }
        return commentId;
      },
      onSuccess: (commentId) => {
        setLocalComments((prev) => {
          const next = prev.filter(
            (item) => (item._id || item.id || "") !== commentId,
          );
          writeStoredComments(postId, next);
          return next;
        });

        queryClient.invalidateQueries({ queryKey: ["getPostComments", postId] });
        queryClient.invalidateQueries({ queryKey: ["getPostDetails", postId] });
        queryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getHomeFeed"] });
        toast.success("Comment deleted", {
          position: "bottom-right",
          duration: 2000,
        });
      },
      onError: (err) => {
        console.log(err);
        toast.error("Failed to delete comment", {
          position: "bottom-right",
          duration: 2000,
        });
      },
    });

  async function handleConfirmShare(note: string, onSuccessReset: () => void) {
    if (!postId) return;
    setIsSharing(true);
    try {
      const trimmedNote = note.trim();
      const authorUsername =
        post.user?.username ||
        (post.user?.name || "user").toLowerCase().replace(/\s+/g, "");

      if (trimmedNote) {
        const formData = new FormData();
        formData.append(
          "body",
          `${trimmedNote}\n\nShared from @${authorUsername}: ${post.body || ""}`.trim(),
        );
        await axios.post("https://route-posts.routemisr.com/posts", formData, {
          headers: { Authorization: `Bearer ${token}` },
        });
        queryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
        queryClient.invalidateQueries({ queryKey: ["getHomeFeed"] });
      }
      navigator.clipboard?.writeText(window.location.href);
      setSharesCount((prev) => prev + 1);
      onSuccessReset();
      setShareModalOpen(false);
      toast.success("Post shared", {
        position: "bottom-right",
        duration: 2000,
      });
    } catch {
      toast.error("Failed to share post", {
        position: "bottom-right",
        duration: 2000,
      });
    } finally {
      setIsSharing(false);
    }
  }

  function handleLike() {
    if (!postId || !token || isTogglingLike) return;
    toggleLikeMutate();
  }

  const displayedCommentsCount = Math.max(
    localComments.length,
    typeof post.commentsCount === "number" ? post.commentsCount : 0,
  );

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: "easeOut" }}
      className="relative w-full bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-visible"
    >
      <PostHeaderAndBody
        post={post}
        formattedTime={formattedPostTime}
        isSaved={isSaved}
        canManagePost={canManagePost}
        isDeleting={isDeleting}
        isUpdatingPost={isUpdatingPost}
        onToggleSave={() => onToggleSave && postId && onToggleSave(postId)}
        onDeletePost={() => postId && deletePostMutate()}
        onUpdatePost={(payload) => editPostMutate(payload)}
        onOpenImage={(url) => setLightboxImage(url || null)}
        onOpenUserProfile={() => handleOpenUserProfile(postAuthorId)}
      />

      <PostActionsBar
        liked={liked}
        likesCount={likesCount}
        sharesCount={sharesCount}
        commentsCount={displayedCommentsCount}
        showComments={showComments}
        isPageDetails={isPageDetails}
        onLike={handleLike}
        onToggleComments={() => setShowComments((prev) => !prev)}
        onOpenComments={() => setShowComments(true)}
        onOpenShare={() => setShareModalOpen(true)}
        onViewDetails={() => postId && navigate(`/post-details/${postId}`)}
      />

      <PostCommentsSection
        comments={localComments}
        showComments={showComments}
        currentUserName={currentUser?.name}
        currentUserPhoto={currentUser?.photo}
        isAddingComment={isAddingComment}
        isUpdatingComment={isUpdatingComment}
        isDeletingComment={isDeletingComment}
        checkIsCommentOwner={checkIsCommentOwner}
        onAddComment={(payload) => addCommentMutate(payload)}
        onUpdateComment={(payload) => updateCommentMutate(payload)}
        onDeleteComment={(commentId) => deleteCommentMutate(commentId)}
        onOpenImage={(url) => setLightboxImage(url || null)}
        onOpenUserProfile={(commenterId) => handleOpenUserProfile(commenterId)}
      />

      <PostModals
        post={post}
        lightboxImage={lightboxImage}
        shareModalOpen={shareModalOpen}
        isSharing={isSharing}
        onCloseLightbox={() => setLightboxImage(null)}
        onCloseShareModal={() => setShareModalOpen(false)}
        onConfirmShare={handleConfirmShare}
      />
    </motion.article>
  );
}