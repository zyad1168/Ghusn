import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { Link, useParams } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import LoaderScreen from "../LoaderScreen/LoaderScreen";
import PostCard from "../postCard/PostCard";
import type { IPost, User } from "../../interface/PostInterface";

interface ProfileUser extends User {
  id?: string;
  email?: string;
  dateOfBirth?: string;
  gender?: string;
  cover?: string;
  createdAt?: string;
  followersCount?: number;
  followingCount?: number;
  bookmarksCount?: number;
}

const DEFAULT_AVATAR =
  "https://pub-3cba56bacf9f4965bbb0989e07dada12.r2.dev/linkedPosts/default-profile.png";

const SAVED_POSTS_STORAGE_KEY = "ghusn_saved_posts";

function readSavedPosts(): string[] {
  try {
    const raw = localStorage.getItem(SAVED_POSTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export default function Profile() {
  const { userId } = useParams<{ userId?: string }>();
  const { userToken } = useContext(AuthContext);
  const token = userToken || localStorage.getItem("userToken");
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<"my-posts" | "saved">("my-posts");
  const [savedPostIds, setSavedPostIds] = useState<string[]>(() =>
    readSavedPosts(),
  );

  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const photoPreviewUrl = useMemo(() => {
    if (!selectedPhoto) return "";
    return URL.createObjectURL(selectedPhoto);
  }, [selectedPhoto]);

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
    };
  }, [photoPreviewUrl]);

  useEffect(() => {
    setSelectedPhoto(null);
    setActiveTab("my-posts");
  }, [userId]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_POSTS_STORAGE_KEY, JSON.stringify(savedPostIds));
    } catch {}
  }, [savedPostIds]);

  const { data: meData } = useQuery({
    queryKey: ["getProfileData"],
    queryFn: () =>
      axios.get("https://route-posts.routemisr.com/users/profile-data", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }),
    enabled: !!token,
  });

  const currentLoggedUser: ProfileUser | undefined =
    meData?.data?.data?.user ?? meData?.data?.user;
  const loggedUserId = String(
    currentLoggedUser?._id || currentLoggedUser?.id || "",
  );
  const isOwnProfile =
    !userId || (!!loggedUserId && String(userId) === loggedUserId);

  const {
    data: viewedUserData,
    isLoading: isViewedUserLoading,
    isError: isViewedUserError,
  } = useQuery({
    queryKey: ["getOtherUserProfile", userId],
    queryFn: () =>
      axios.get(`https://route-posts.routemisr.com/users/${userId}/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }),
    enabled: !!token && !!userId && !isOwnProfile,
  });

  const user: ProfileUser | undefined = isOwnProfile
    ? currentLoggedUser
    : viewedUserData?.data?.data?.user ||
      viewedUserData?.data?.user ||
      viewedUserData?.data?.data;

  const targetUserId = String(user?._id || user?.id || userId || "");

  const { data: postsData, isLoading: isPostsLoading } = useQuery({
    queryKey: ["getAllPosts"],
    queryFn: () =>
      axios.get("https://route-posts.routemisr.com/posts", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }),
    enabled: !!token && !!targetUserId,
  });

  const { mutate: uploadPhotoMutate, isPending: isUploadingPhoto } = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("photo", file);

      return axios.put(
        "https://route-posts.routemisr.com/users/upload-photo",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
    },
    onSuccess: () => {
      setSelectedPhoto(null);
      if (photoInputRef.current) {
        photoInputRef.current.value = "";
      }
      queryClient.invalidateQueries({ queryKey: ["getProfileData"] });
      queryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
      queryClient.invalidateQueries({ queryKey: ["getHomeFeed"] });
      toast.success("Profile photo updated", {
        position: "bottom-right",
        duration: 2500,
      });
    },
    onError: (err) => {
      toast.error(
        axios.isAxiosError(err)
          ? err.response?.data?.message || "Failed to upload photo"
          : "Failed to upload photo",
        { position: "bottom-right", duration: 2500 },
      );
    },
  });

  function handleSelectPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;
    setSelectedPhoto(file);
  }

  function handleCancelPhotoSelection() {
    setSelectedPhoto(null);
    if (photoInputRef.current) {
      photoInputRef.current.value = "";
    }
  }

  function handleToggleSavePost(postId: string) {
    setSavedPostIds((prev) =>
      prev.includes(postId)
        ? prev.filter((id) => id !== postId)
        : [...prev, postId],
    );
  }

  const isLoadingProfile = isOwnProfile
    ? !currentLoggedUser && !!token
    : isViewedUserLoading;
  const isErrorProfile = !isOwnProfile && isViewedUserError;

  if (isLoadingProfile) {
    return <LoaderScreen />;
  }

  if (isErrorProfile || !user) {
    return (
      <div className="min-h-screen bg-[#f4f5f7] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-2 max-w-sm w-full">
          <p className="text-sm font-bold text-slate-800">
            Something went wrong while loading profile.
          </p>
        </div>
      </div>
    );
  }

  const rawPosts =
    postsData?.data?.data?.posts ??
    postsData?.data?.posts ??
    (Array.isArray(postsData?.data?.data) ? postsData.data.data : []);
  const allPosts: IPost[] = Array.isArray(rawPosts) ? rawPosts : [];

  const userPosts = allPosts.filter((post) => {
    const p = post as IPost & { id?: string; userId?: string };
    const authorId = String(
      p.user?._id || (p.user as { id?: string } | undefined)?.id || p.userId || "",
    );
    return authorId && targetUserId && authorId === targetUserId;
  });

  const savedPosts = allPosts.filter((post) => {
    const p = post as IPost & { id?: string };
    return savedPostIds.includes(String(p._id || p.id || ""));
  });

  const displayedPosts =
    !isOwnProfile || activeTab === "my-posts" ? userPosts : savedPosts;
  const displayedCount =
    !isOwnProfile || activeTab === "my-posts"
      ? userPosts.length
      : savedPosts.length;

  const activePhotoSrc =
    (isOwnProfile && photoPreviewUrl) || user?.photo || DEFAULT_AVATAR;
  const handle =
    user?.username ||
    (user?.name || "user").toLowerCase().replace(/\s+/g, "");

  return (
    <div className="min-h-screen bg-[#f4f5f7] py-5">
      <div className="max-w-5xl mx-auto px-3 sm:px-6 space-y-4">
        <section className="bg-white rounded-3xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
          <div className="relative h-44 sm:h-52 w-full bg-linear-to-r from-[#081627] via-[#0e2e4a] to-[#194c70]">
            {user?.cover && (
              <img
                src={user.cover}
                alt="cover"
                className="w-full h-full object-cover"
              />
            )}

            {isOwnProfile && (
              <Link
                to="/change-password"
                className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/90 hover:bg-white text-slate-800 text-xs font-semibold shadow-xs transition-colors"
              >
                <i className="fa-solid fa-gear text-xs"></i>
                <span>Settings</span>
              </Link>
            )}
          </div>

          <div className="px-4 sm:px-7 pb-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 mb-6">
              <div className="flex flex-col sm:flex-row sm:items-end gap-4 min-w-0">
                <div className="flex flex-col items-start gap-2 shrink-0 -mt-12 sm:-mt-14">
                  <div className="relative w-24 h-24 sm:w-28 sm:h-28">
                    <img
                      src={activePhotoSrc}
                      alt={user?.name}
                      className="w-full h-full rounded-full object-cover border-4 border-white shadow-sm bg-white"
                    />

                    {isOwnProfile && (
                      <>
                        <input
                          ref={photoInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleSelectPhoto}
                          className="hidden"
                        />

                        <button
                          type="button"
                          onClick={() => setPreviewOpen(true)}
                          title="Expand photo"
                          aria-label="Expand photo"
                          className="hidden sm:flex absolute bottom-1 left-1 w-6 h-6 rounded-full bg-white hover:bg-slate-100 text-slate-600 border border-slate-200/90 shadow-2xs items-center justify-center cursor-pointer transition-colors"
                        >
                          <i className="fa-solid fa-up-right-and-down-left-from-center text-[10px]"></i>
                        </button>

                        <button
                          type="button"
                          disabled={isUploadingPhoto}
                          onClick={() => photoInputRef.current?.click()}
                          title="Upload profile photo"
                          aria-label="Upload profile photo"
                          className="absolute bottom-0.5 right-0.5 w-8 h-8 rounded-full bg-[#1d6ef2] hover:bg-[#165bd0] disabled:opacity-60 text-white border-2 border-white shadow-sm flex items-center justify-center cursor-pointer transition-colors"
                        >
                          {isUploadingPhoto ? (
                            <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                          ) : (
                            <i className="fa-solid fa-camera text-xs"></i>
                          )}
                        </button>
                      </>
                    )}
                  </div>

                  {isOwnProfile && selectedPhoto && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isUploadingPhoto}
                        onClick={() => uploadPhotoMutate(selectedPhoto)}
                        className="px-3 py-1 rounded-lg bg-[#1d6ef2] hover:bg-[#165bd0] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer transition-colors"
                      >
                        {isUploadingPhoto ? "Uploading..." : "Save photo"}
                      </button>
                      <button
                        type="button"
                        disabled={isUploadingPhoto}
                        onClick={handleCancelPhotoSelection}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5 min-w-0 pt-2 sm:pt-3">
                  <h1 className="text-2xl font-extrabold text-slate-900 truncate leading-tight">
                    {user?.name}
                  </h1>
                  <p className="text-sm text-slate-500 truncate">@{handle}</p>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#eef4ff] text-[#1d6ef2] text-xs font-semibold">
                    <i className="fa-solid fa-seedling text-[11px]"></i>
                    <span>Ghusn community</span>
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 sm:gap-3 pt-2 lg:pt-4 shrink-0">
                <div className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-center min-w-24">
                  <p className="text-[10px] font-bold tracking-wider uppercase text-slate-400">
                    FOLLOWERS
                  </p>
                  <p className="text-lg font-extrabold text-slate-900 mt-0.5">
                    {user?.followersCount ?? 0}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-center min-w-24">
                  <p className="text-[10px] font-bold tracking-wider uppercase text-slate-400">
                    FOLLOWING
                  </p>
                  <p className="text-lg font-extrabold text-slate-900 mt-0.5">
                    {user?.followingCount ?? 0}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-center min-w-24">
                  <p className="text-[10px] font-bold tracking-wider uppercase text-slate-400">
                    BOOKMARKS
                  </p>
                  <p className="text-lg font-extrabold text-slate-900 mt-0.5">
                    {user?.bookmarksCount ??
                      (isOwnProfile ? savedPostIds.length : 0)}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              <div className="lg:col-span-8 rounded-2xl border border-slate-200/80 bg-[#fafbfd] p-4 sm:p-5 flex flex-col justify-center space-y-2.5">
                <h2 className="text-sm font-bold text-slate-900">About</h2>
                {user?.email && (
                  <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-600">
                    <i className="fa-regular fa-envelope text-slate-400 w-4 text-center shrink-0"></i>
                    <span className="truncate">{user.email}</span>
                  </div>
                )}
                <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-600">
                  <i className="fa-solid fa-sparkles text-slate-400 w-4 text-center shrink-0"></i>
                  <span>Member of Ghusn</span>
                </div>
                {user?.gender && (
                  <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-600">
                    <i className="fa-regular fa-user text-slate-400 w-4 text-center shrink-0"></i>
                    <span className="capitalize">{user.gender}</span>
                  </div>
                )}
                {user?.createdAt && (
                  <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-600">
                    <i className="fa-regular fa-calendar text-slate-400 w-4 text-center shrink-0"></i>
                    <span>Joined {user.createdAt.slice(0, 10)}</span>
                  </div>
                )}
              </div>

              <div className="lg:col-span-4 flex flex-col gap-3">
                <div className="flex-1 rounded-2xl border border-slate-200/80 bg-[#f6f9ff] px-4 py-3 flex flex-col justify-center">
                  <span className="text-[11px] font-bold tracking-wider uppercase text-[#1d6ef2]">
                    {isOwnProfile ? "MY POSTS" : "POSTS"}
                  </span>
                  <span className="text-xl font-extrabold text-slate-900 mt-0.5">
                    {userPosts.length}
                  </span>
                </div>

                {isOwnProfile && (
                  <div className="flex-1 rounded-2xl border border-slate-200/80 bg-[#f6f9ff] px-4 py-3 flex flex-col justify-center">
                    <span className="text-[11px] font-bold tracking-wider uppercase text-[#1d6ef2]">
                      SAVED POSTS
                    </span>
                    <span className="text-xl font-extrabold text-slate-900 mt-0.5">
                      {savedPosts.length}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] px-4 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab("my-posts")}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                activeTab === "my-posts" || !isOwnProfile
                  ? "bg-[#eef4ff] text-[#1d6ef2]"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <i className="fa-regular fa-file-lines text-xs"></i>
              <span>{isOwnProfile ? "My Posts" : "Posts"}</span>
            </button>

            {isOwnProfile && (
              <button
                type="button"
                onClick={() => setActiveTab("saved")}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                  activeTab === "saved"
                    ? "bg-[#eef4ff] text-[#1d6ef2]"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <i className="fa-regular fa-bookmark text-xs"></i>
                <span>Saved</span>
              </button>
            )}
          </div>

          <span className="px-2.5 py-0.5 rounded-full bg-[#eef4ff] text-[#1d6ef2] text-xs font-bold">
            {displayedCount}
          </span>
        </div>

        {isPostsLoading ? (
          <LoaderScreen />
        ) : displayedPosts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center text-sm text-slate-500">
            {!isOwnProfile || activeTab === "my-posts"
              ? "No posts yet."
              : "No saved posts yet."}
          </div>
        ) : (
          <div className="space-y-4">
            {displayedPosts.map((post) => {
              const p = post as IPost & { id?: string };
              const postId = String(p._id || p.id || "");
              return (
                <PostCard
                  key={postId}
                  post={post}
                  isOwner={isOwnProfile && activeTab === "my-posts"}
                  isSaved={savedPostIds.includes(postId)}
                  onToggleSave={handleToggleSavePost}
                />
              );
            })}
          </div>
        )}
      </div>

      {isOwnProfile && previewOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="relative max-w-lg w-full bg-white rounded-2xl p-3 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              aria-label="Close preview"
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center ml-auto mb-2 cursor-pointer"
            >
              ×
            </button>
            <img
              src={activePhotoSrc}
              alt={user?.name}
              className="w-full max-h-[75vh] object-contain rounded-xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}