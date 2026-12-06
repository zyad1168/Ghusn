import axios from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useContext, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import type { IPost } from "../../interface/PostInterface";
import { AuthContext } from "../../context/AuthContext";
import PostCard from "../postCard/PostCard";
import CreatePostBox from "../createPostBox/CreatePostBox";
import { FeedSkeletonList } from "../postSkeleton/PostSkeleton";
import {
  HomeSidebarDesktop,
  HomeSidebarMobile,
  type FeedSection,
} from "../homeSidebar/HomeSidebar";
import {
  SuggestedFriendsDesktop,
  SuggestedFriendsMobile,
  type SuggestedUser,
} from "../suggestedFriendsPanel/SuggestedFriendsPanel";

interface PostAuthorLike {
  _id?: string;
  id?: string;
  userId?: string;
  name?: string;
  username?: string;
  email?: string;
  photo?: string;
}

const SAVED_POSTS_STORAGE_KEY = "ghusn_saved_posts";

function readSavedPostsFromStorage(): string[] {
  try {
    const raw = localStorage.getItem(SAVED_POSTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function readStoredUserName(): string {
  const directKeys = ["userName", "username", "name"];
  for (const key of directKeys) {
    const val = localStorage.getItem(key);
    if (val && val.trim()) return val.trim();
  }

  const objectKeys = ["user", "userData", "profile"];
  for (const key of objectKeys) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as PostAuthorLike | null;
      const nameVal = parsed?.name || parsed?.username;
      if (nameVal && nameVal.trim()) return nameVal.trim();
    } catch {
      // ignore invalid JSON
    }
  }

  return "";
}

export default function Home() {
  const { userToken } = useContext(AuthContext);
  const token = userToken || localStorage.getItem("userToken");
  const queryClient = useQueryClient();

  const [activeSection, setActiveSection] = useState<FeedSection>("feed");
  const [page, setPage] = useState(1);
  const [accumulatedSuggestions, setAccumulatedSuggestions] = useState<
    SuggestedUser[]
  >([]);
  const [hasMoreSuggestions, setHasMoreSuggestions] = useState(true);
  const [followedIds, setFollowedIds] = useState<string[]>([]);
  const [savedPostIds, setSavedPostIds] = useState<string[]>(() =>
    readSavedPostsFromStorage(),
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        SAVED_POSTS_STORAGE_KEY,
        JSON.stringify(savedPostIds),
      );
    } catch {
      // ignore storage errors
    }
  }, [savedPostIds]);

  const isFeedMode = activeSection === "feed";

  function getFeedPosts() {
    return axios.get(
      "https://route-posts.routemisr.com/posts/feed?only=following&limit=10",
      { headers: { Authorization: `Bearer ${token}` } },
    );
  }

  function getAllPosts() {
    return axios.get("https://route-posts.routemisr.com/posts", {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  function getProfileData() {
    return axios.get("https://route-posts.routemisr.com/users/profile-data", {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async function getSuggestionsByPage(pageNum: number): Promise<SuggestedUser[]> {
    try {
      const res = await axios.get(
        `https://route-posts.routemisr.com/users/suggestions?page=${pageNum}&limit=10`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      const list =
        res?.data?.data?.suggestions ??
        res?.data?.data?.users ??
        res?.data?.suggestions ??
        res?.data?.users ??
        [];
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }

  const {
    data: postsRes,
    isError,
    isLoading: isLoadingPosts,
    isFetching: isFetchingPosts,
    refetch: refetchPosts,
  } = useQuery({
    queryKey: isFeedMode ? ["getHomeFeed"] : ["getAllPosts"],
    queryFn: isFeedMode ? getFeedPosts : getAllPosts,
    enabled: Boolean(token),
  });

  const { data: profileRes } = useQuery({
    queryKey: ["getProfileData"],
    queryFn: getProfileData,
    enabled: Boolean(token),
  });

  const {
    data: batchData,
    isFetching: isFetchingSuggestions,
    isLoading: isLoadingSuggestions,
  } = useQuery({
    queryKey: ["getFollowSuggestions", page],
    queryFn: () => getSuggestionsByPage(page),
    enabled: Boolean(token),
  });

  useEffect(() => {
    if (!Array.isArray(batchData)) return;
    if (batchData.length === 0) {
      setHasMoreSuggestions(false);
      return;
    }

    setAccumulatedSuggestions((prev) => {
      const safePrev = Array.isArray(prev) ? prev : [];
      if (page === 1) return batchData;
      const existingIds = new Set(
        safePrev.map((u) => String(u?._id || u?.id || "")),
      );
      const uniqueNew = batchData.filter(
        (u) => !existingIds.has(String(u?._id || u?.id || "")),
      );
      if (uniqueNew.length === 0) {
        setHasMoreSuggestions(false);
        return safePrev;
      }
      return [...safePrev, ...uniqueNew];
    });

    if (batchData.length < 10) {
      setHasMoreSuggestions(false);
    }
  }, [batchData, page]);

  const { mutate: mutateFollow, isPending: isFollowingPending } = useMutation({
    mutationFn: (targetUserId: string) =>
      axios.put(
        `https://route-posts.routemisr.com/users/${targetUserId}/follow`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      ),
    onSuccess: (_res, targetUserId) => {
      setFollowedIds((prev) =>
        prev.includes(targetUserId)
          ? prev.filter((id) => id !== targetUserId)
          : [...prev, targetUserId],
      );
      queryClient.invalidateQueries({ queryKey: ["getProfileData"] });
      queryClient.invalidateQueries({ queryKey: ["getHomeFeed"] });
    },
    onError: (err) => console.error(err),
  });

  const { mutate: mutateCreatePost, isPending: isCreatingPost } = useMutation({
    mutationFn: async ({
      content,
      imageFile,
    }: {
      content: string;
      imageFile: File | null;
      onSuccessReset: () => void;
    }) => {
      const formData = new FormData();
      if (content) formData.append("body", content);
      if (imageFile) formData.append("image", imageFile);

      return axios.post("https://route-posts.routemisr.com/posts", formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
    },
    onSuccess: (_res, vars) => {
      vars.onSuccessReset();
      queryClient.invalidateQueries({ queryKey: ["getAllPosts"] });
      queryClient.invalidateQueries({ queryKey: ["getHomeFeed"] });
      toast.success("Post added successfully", {
        position: "bottom-right",
        duration: 3000,
      });
    },
    onError: (err) => {
      console.error(err);
      toast.error(
        axios.isAxiosError(err)
          ? err.response?.data?.message || "An error occurred"
          : "An error occurred",
        { position: "bottom-right", duration: 3000 },
      );
    },
  });

  function handleToggleSavePost(targetPostId: string) {
    const exists = savedPostIds.includes(targetPostId);
    setSavedPostIds((prev) =>
      exists
        ? prev.filter((id) => id !== targetPostId)
        : [...prev, targetPostId],
    );
    toast.success(exists ? "Removed from saved" : "Post saved", {
      position: "bottom-right",
      duration: 2000,
    });
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-[#f4f5f7] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-3 max-w-sm w-full">
          <p className="text-sm font-bold text-slate-800">
            Something went wrong while loading posts.
          </p>
          <button
            type="button"
            onClick={() => refetchPosts()}
            className="px-4 py-2 rounded-xl bg-[#1d6ef2] hover:bg-[#165bd0] text-white text-xs font-semibold cursor-pointer"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const currentUser: PostAuthorLike | undefined =
    profileRes?.data?.data?.user ?? profileRes?.data?.user;

  const currentUserId = String(
    currentUser?._id ||
      currentUser?.id ||
      currentUser?.userId ||
      localStorage.getItem("userId") ||
      "",
  );
  const currentUsername = String(
    currentUser?.username || localStorage.getItem("username") || "",
  ).toLowerCase();
  const currentName = String(
    currentUser?.name || localStorage.getItem("userName") || "",
  ).toLowerCase();

  function checkIsPostOwner(post: IPost): boolean {
    const postUserObj: PostAuthorLike | undefined =
      typeof post.user === "object" && post.user !== null
        ? (post.user as PostAuthorLike)
        : undefined;

    const postUserId = String(
      postUserObj?._id ||
        postUserObj?.id ||
        postUserObj?.userId ||
        (typeof post.user === "string" ? post.user : "") ||
        "",
    );

    if (currentUserId && postUserId && postUserId === currentUserId) {
      return true;
    }

    const postUsername = (postUserObj?.username || "").toLowerCase();
    if (currentUsername && postUsername && postUsername === currentUsername) {
      return true;
    }

    const postName = (postUserObj?.name || "").toLowerCase();
    if (currentName && postName && postName === currentName) {
      return true;
    }

    return false;
  }

  const rawPosts =
    postsRes?.data?.data?.posts ??
    postsRes?.data?.posts ??
    (Array.isArray(postsRes?.data?.data) ? postsRes.data.data : []);

  const allPosts: IPost[] = Array.isArray(rawPosts) ? rawPosts : [];

  const filteredPosts = allPosts.filter((post) => {
    const id = String(post._id || post.id || "");
    if (activeSection === "saved") {
      return Boolean(id && savedPostIds.includes(id));
    }
    if (activeSection === "my-posts") {
      return checkIsPostOwner(post);
    }
    return true;
  });

  const resolvedUserName = (
    currentUser?.name ||
    currentUser?.username ||
    readStoredUserName() ||
    ""
  ).trim();
  const displayName = resolvedUserName || "User";
  const firstName = resolvedUserName
    ? resolvedUserName.split(/\s+/)[0]
    : "there";

  const showPostsSkeleton =
    isLoadingPosts || (isFetchingPosts && allPosts.length === 0);

  return (
    <div className="min-h-screen bg-[#f4f5f7] py-5">
      <div className="max-w-360 mx-auto px-3 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <HomeSidebarDesktop
          activeSection={activeSection}
          onSelectSection={setActiveSection}
        />

        <main className="lg:col-span-7 w-full space-y-4">
          <HomeSidebarMobile
            activeSection={activeSection}
            onSelectSection={setActiveSection}
          />

          <SuggestedFriendsMobile suggestions={accumulatedSuggestions} />

          <CreatePostBox
            displayName={displayName}
            firstName={firstName}
            userPhoto={currentUser?.photo}
            isSubmitting={isCreatingPost}
            onCreatePost={(payload) => mutateCreatePost(payload)}
          />

          {showPostsSkeleton ? (
            <FeedSkeletonList count={3} />
          ) : filteredPosts.length === 0 ? (
            <div className="w-full bg-white rounded-2xl border border-slate-200/80 p-8 text-center text-sm text-slate-500">
              {activeSection === "my-posts"
                ? "You haven't published any posts yet."
                : activeSection === "saved"
                  ? "No saved posts yet."
                  : activeSection === "feed"
                    ? "No posts from people you follow yet."
                    : "No posts to show here yet."}
            </div>
          ) : (
            <div className="w-full space-y-4 *:w-full *:max-w-none">
              {filteredPosts.map((post: IPost) => {
                const pId = String(post._id || post.id || "");
                return (
                  <PostCard
                    key={pId}
                    post={post}
                    isSaved={Boolean(pId && savedPostIds.includes(pId))}
                    isOwner={checkIsPostOwner(post)}
                    onToggleSave={handleToggleSavePost}
                  />
                );
              })}
            </div>
          )}
        </main>

        <SuggestedFriendsDesktop
          suggestions={accumulatedSuggestions}
          followedIds={followedIds}
          isLoading={isLoadingSuggestions}
          isLoadingMore={isFetchingSuggestions && page > 1}
          isFollowingPending={isFollowingPending}
          hasMore={hasMoreSuggestions}
          onFollowToggle={(id) => mutateFollow(id)}
          onShowMore={() => setPage((prev) => prev + 1)}
        />
      </div>
    </div>
  );
}