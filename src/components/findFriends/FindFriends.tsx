import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { Button, Card, CardBody } from "@heroui/react";
import { Link } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import LoaderScreen from "../LoaderScreen/LoaderScreen";
import type { User } from "../../interface/PostInterface";
import { toast } from "react-hot-toast";

interface SuggestedUser extends User {
  id?: string;
  followersCount?: number;
  followingCount?: number;
}

export default function FindFriends() {
  const { userToken } = useContext(AuthContext);
  const token = userToken || localStorage.getItem("userToken");
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState("");
  const [followedIds, setFollowedIds] = useState<string[]>([]);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [allPeople, setAllPeople] = useState<SuggestedUser[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const { data: profileRes } = useQuery({
    queryKey: ["getProfileData"],
    queryFn: () =>
      axios.get("https://route-posts.routemisr.com/users/profile-data", {
        headers: { Authorization: `Bearer ${token}` },
      }),
    enabled: !!token,
  });

  const { data: batchRes, isLoading, isFetching } = useQuery({
    queryKey: ["findFriendsSuggestions", page],
    queryFn: async () => {
      try {
        const res = await axios.get(
          `https://route-posts.routemisr.com/users/suggestions?page=${page}&limit=12`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        return res.data;
      } catch {
        return null;
      }
    },
    enabled: !!token,
  });

  useEffect(() => {
    if (!batchRes) {
      if (page > 1) setHasMore(false);
      return;
    }

    const list: SuggestedUser[] =
      batchRes?.data?.suggestions ??
      batchRes?.data?.users ??
      batchRes?.suggestions ??
      batchRes?.users ??
      [];

    if (list.length === 0) {
      setHasMore(false);
      return;
    }

    setAllPeople((prev) => {
      if (page === 1) return list;
      const existing = new Set(prev.map((p) => p._id || p.id));
      const fresh = list.filter((p) => !existing.has(p._id || p.id));
      if (fresh.length === 0) {
        setHasMore(false);
        return prev;
      }
      return [...prev, ...fresh];
    });

    const totalPages =
      batchRes?.data?.pagination?.totalPages ??
      batchRes?.pagination?.totalPages ??
      batchRes?.totalPages;

    if (typeof totalPages === "number") {
      if (page >= totalPages) setHasMore(false);
    } else if (list.length < 12) {
      setHasMore(false);
    }
  }, [batchRes, page]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore || isFetching || searchTerm.trim()) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setPage((prev) => prev + 1);
        }
      },
      { rootMargin: "120px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, isFetching, searchTerm]);

  const { mutate: mutateFollow, isPending: isFollowingPending } = useMutation({
    mutationFn: (targetUserId: string) =>
      axios.put(
        `https://route-posts.routemisr.com/users/${targetUserId}/follow`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      ),
    onSuccess: (_res, targetUserId) => {
      setFollowedIds((prev) =>
        prev.includes(targetUserId)
          ? prev.filter((id) => id !== targetUserId)
          : [...prev, targetUserId],
      );
      queryClient.invalidateQueries({ queryKey: ["getProfileData"] });
      queryClient.invalidateQueries({ queryKey: ["getFollowSuggestions"] });
    },
    onError: (err) => {
      console.log(err);
    },
  });

  const currentUser: SuggestedUser | undefined = profileRes?.data?.data?.user;

  const filteredPeople = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return allPeople.filter((person) => {
      const id = person._id || person.id || "";
      if (!id || dismissedIds.includes(id)) return false;
      if (!q) return true;
      const nameMatch = person.name?.toLowerCase().includes(q);
      const usernameMatch = person.username?.toLowerCase().includes(q);
      return Boolean(nameMatch || usernameMatch);
    });
  }, [allPeople, searchTerm, dismissedIds]);

  function handleInviteClick() {
    navigator.clipboard?.writeText(window.location.origin);
    toast.success("Ghusn invite link copied", {
      position: "bottom-right",
      duration: 2500,
    });
  }

  if (isLoading && allPeople.length === 0) {
    return <LoaderScreen />;
  }

  return (
    <div className="min-h-screen bg-[#f5f6f8] py-6">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="hidden lg:block lg:col-span-3 sticky top-20 space-y-5">
          <div className="bg-white rounded-2xl border border-default-200/80 p-4 space-y-4">
            <Link to="/profile" className="flex items-center gap-3">
              <img
                src={
                  currentUser?.photo ||
                  "https://pub-3cba56bacf9f4965bbb0989e07dada12.r2.dev/linkedPosts/default-profile.png"
                }
                alt={currentUser?.name || "User"}
                className="w-12 h-12 rounded-full object-cover"
              />
              <div className="min-w-0">
                <p className="font-bold text-sm text-default-900 truncate">
                  {currentUser?.name || "zyad"}
                </p>
                <p className="text-xs text-default-500 truncate">
                  @{currentUser?.username || "zozzzzz"}
                </p>
              </div>
            </Link>

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-default-200/70">
              <div>
                <p className="font-bold text-sm text-default-900">
                  {currentUser?.followingCount ?? 0}
                </p>
                <p className="text-xs text-default-500">Following</p>
              </div>
              <div>
                <p className="font-bold text-sm text-default-900">
                  {currentUser?.followersCount ?? 0}
                </p>
                <p className="text-xs text-default-500">Followers</p>
              </div>
            </div>
          </div>

          <nav className="px-2 space-y-1">
            <Link
              to="/"
              className="flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-default-700 font-medium text-sm hover:bg-white/70 transition-colors"
            >
              <i className="fa-solid fa-house w-4 text-base"></i>
              <span>Home</span>
            </Link>
            <Link
              to="/"
              className="flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-default-700 font-medium text-sm hover:bg-white/70 transition-colors"
            >
              <i className="fa-regular fa-compass w-4 text-base"></i>
              <span>Explore</span>
            </Link>
            <Link
              to="/find-friends"
              className="flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-default-900 font-semibold text-sm bg-white/80 transition-colors"
            >
              <i className="fa-solid fa-user-group w-4 text-base"></i>
              <span>Find friends</span>
            </Link>
            <Link
              to="/profile"
              className="flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-default-700 font-medium text-sm hover:bg-white/70 transition-colors"
            >
              <i className="fa-regular fa-bookmark w-4 text-base"></i>
              <span>Bookmarks</span>
            </Link>
          </nav>

          <p className="text-xs text-default-400 px-5">© 2026 Ghusn</p>
        </aside>

        <main className="lg:col-span-6 space-y-4">
          <div className="bg-white rounded-2xl border border-default-200/80 p-5 space-y-4">
            <div>
              <h1 className="text-xl font-bold text-default-900">
                Find friends
              </h1>
              <p className="text-sm text-default-500 mt-0.5">
                Follow people to fill your feed with what they share
              </p>
            </div>

            <div className="relative">
              <i className="fa-solid fa-magnifying-glass text-default-400 text-sm absolute left-4 top-1/2 -translate-y-1/2"></i>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search people by name or username"
                className="w-full bg-[#f3f4f6] text-default-900 placeholder:text-default-500 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-base font-bold text-default-900 px-1">
              People you may know
            </h2>

            {filteredPeople.length === 0 ? (
              <Card className="shadow-none border border-default-200/80 bg-white">
                <CardBody className="p-8 text-center text-default-500 text-sm">
                  No people match your search.
                </CardBody>
              </Card>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {filteredPeople.map((person) => {
                    const personId = person._id || person.id || "";
                    const isFollowed = followedIds.includes(personId);

                    return (
                      <div
                        key={personId}
                        className="bg-white rounded-2xl border border-default-200/80 overflow-hidden flex flex-col justify-between"
                      >
                        <div className="relative h-44 w-full bg-default-100">
                          <button
                            type="button"
                            onClick={() =>
                              setDismissedIds((prev) => [...prev, personId])
                            }
                            aria-label="Dismiss suggestion"
                            className="absolute right-2.5 top-2.5 z-10 w-7 h-7 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center cursor-pointer transition-colors"
                          >
                            <i className="fa-solid fa-xmark text-xs"></i>
                          </button>
                          <Link
                            to={personId ? `/profile/${personId}` : "/profile"}
                            className="block w-full h-full"
                          >
                            <img
                              src={
                                person.photo ||
                                "https://pub-3cba56bacf9f4965bbb0989e07dada12.r2.dev/linkedPosts/default-profile.png"
                              }
                              alt={person.name}
                              className="w-full h-full object-cover"
                            />
                          </Link>
                        </div>

                        <div className="p-3.5 space-y-3 flex-1 flex flex-col justify-between">
                          <div>
                            <Link
                              to={personId ? `/profile/${personId}` : "/profile"}
                              className="font-bold text-sm text-default-900 truncate block hover:underline"
                            >
                              {person.name}
                            </Link>
                            <p className="text-xs text-default-500 mt-0.5">
                              {person.followersCount ?? 0} followers
                            </p>
                          </div>

                          <Button
                            size="sm"
                            radius="full"
                            isDisabled={isFollowingPending || !personId}
                            onPress={() => personId && mutateFollow(personId)}
                            className={
                              isFollowed
                                ? "w-full bg-default-100 text-default-800 font-semibold"
                                : "w-full bg-[#1d6ef2] text-white font-semibold"
                            }
                          >
                            {isFollowed ? "Following" : "Follow"}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div
                  ref={sentinelRef}
                  className="py-4 flex items-center justify-center min-h-10"
                >
                  {isFetching && hasMore && (
                    <span className="w-5 h-5 border-2 border-[#1d6ef2] border-t-transparent rounded-full animate-spin"></span>
                  )}
                </div>
              </>
            )}
          </div>
        </main>

        <aside className="hidden lg:block lg:col-span-3 sticky top-20 space-y-4">
          <div className="bg-white rounded-2xl border border-default-200/80 p-4 space-y-3">
            <h2 className="font-bold text-base text-default-900">
              Invite friends
            </h2>
            <p className="text-xs text-default-500 leading-relaxed">
              Ghusn is better with friends. Send them a link to join.
            </p>
            <Button
              type="button"
              onPress={handleInviteClick}
              className="w-full bg-[#e8f0fe] hover:bg-[#d8e6fd] text-[#1d6ef2] font-semibold rounded-xl"
            >
              <i className="fa-solid fa-user-plus text-xs"></i>
              <span>Invite friends</span>
            </Button>
          </div>

          <p className="text-xs text-default-400 px-2 leading-relaxed">
            © 2026 Ghusn · Connect with friends and the world around you.
          </p>
        </aside>
      </div>
    </div>
  );
}