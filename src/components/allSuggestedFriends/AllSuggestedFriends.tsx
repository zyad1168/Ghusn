import { useContext, useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { Link } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";

export interface SuggestedFriendUser {
  _id?: string;
  id?: string;
  name?: string;
  username?: string;
  photo?: string;
  followersCount?: number;
}

export default function AllSuggestedFriends() {
  const { userToken } = useContext(AuthContext);
  const token = userToken || localStorage.getItem("userToken");
  const queryClient = useQueryClient();

  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [suggestions, setSuggestions] = useState<SuggestedFriendUser[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [followedIds, setFollowedIds] = useState<string[]>([]);

  const { data: batchRes, isLoading, isFetching } = useQuery({
    queryKey: ["allSuggestedFriendsRoute", page],
    queryFn: async () => {
      const res = await axios.get(
        `https://route-posts.routemisr.com/users/suggestions?page=${page}&limit=10`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      return res.data;
    },
    enabled: Boolean(token),
  });

  useEffect(() => {
    if (!batchRes) return;

    const rawList =
      batchRes?.data?.suggestions ??
      batchRes?.data?.users ??
      batchRes?.suggestions ??
      batchRes?.users ??
      [];

    const list: SuggestedFriendUser[] = Array.isArray(rawList) ? rawList : [];

    if (list.length === 0) {
      setHasMore(false);
      return;
    }

    setSuggestions((prev) => {
      const safePrev = Array.isArray(prev) ? prev : [];
      if (page === 1) return list;
      const existingIds = new Set(
        safePrev.map((u) => String(u?._id || u?.id || "")),
      );
      const fresh = list.filter(
        (u) => !existingIds.has(String(u?._id || u?.id || "")),
      );
      if (fresh.length === 0) {
        setHasMore(false);
        return safePrev;
      }
      return [...safePrev, ...fresh];
    });

    const totalPages =
      batchRes?.data?.pagination?.totalPages ??
      batchRes?.pagination?.totalPages ??
      batchRes?.totalPages;

    if (typeof totalPages === "number") {
      if (page >= totalPages) setHasMore(false);
    } else if (list.length < 10) {
      setHasMore(false);
    }
  }, [batchRes, page]);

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
      queryClient.invalidateQueries({ queryKey: ["getFollowSuggestions"] });
    },
  });

  const filteredFriends = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return suggestions;
    return suggestions.filter(
      (person) =>
        person?.name?.toLowerCase().includes(q) ||
        person?.username?.toLowerCase().includes(q),
    );
  }, [suggestions, searchQuery]);

  const badgeCount =
    batchRes?.data?.pagination?.total ??
    batchRes?.pagination?.total ??
    suggestions.length;

  return (
    <div className="min-h-screen bg-[#f4f5f7] py-6">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 space-y-4">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors"
          >
            <i className="fa-solid fa-arrow-left text-xs text-slate-600"></i>
            <span>Back to feed</span>
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] p-4 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <i className="fa-solid fa-user-group text-[#1d6ef2] text-base"></i>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900">
                All Suggested Friends
              </h1>
            </div>

            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
              {badgeCount}
            </span>
          </div>

          <div className="relative">
            <i className="fa-solid fa-magnifying-glass text-slate-400 text-xs absolute left-4 top-1/2 -translate-y-1/2"></i>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name or username..."
              className="w-full rounded-xl border border-slate-200/90 bg-white pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:border-[#1d6ef2] transition-colors"
            />
          </div>

          {isLoading && suggestions.length === 0 ? (
            <div className="py-12 flex justify-center">
              <span className="w-6 h-6 border-2 border-[#1d6ef2] border-t-transparent rounded-full animate-spin"></span>
            </div>
          ) : filteredFriends.length === 0 ? (
            <p className="py-10 text-center text-xs sm:text-sm text-slate-400">
              No friends found
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredFriends.map((person, index) => {
                const personId = String(person?._id || person?.id || "");
                const isFollowed = personId
                  ? followedIds.includes(personId)
                  : false;
                const handle =
                  person?.username ||
                  (person?.name || "user").toLowerCase().replace(/\s+/g, "");
                const profilePath = personId ? `/profile/${personId}` : "/profile";

                return (
                  <div
                    key={personId || `friend-${index}`}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 hover:bg-slate-50/40 transition-colors"
                  >
                    <Link
                      to={profilePath}
                      className="flex items-start gap-3 min-w-0 flex-1 group"
                    >
                      <img
                        src={
                          person?.photo ||
                          "https://pub-3cba56bacf9f4965bbb0989e07dada12.r2.dev/linkedPosts/default-profile.png"
                        }
                        alt={person?.name || "User"}
                        className="w-12 h-12 rounded-full object-cover shrink-0 border border-slate-100"
                      />
                      <div className="min-w-0 space-y-1.5">
                        <div className="leading-snug">
                          <p className="text-sm font-bold text-slate-900 truncate group-hover:text-[#1d6ef2] group-hover:underline transition-colors">
                            {person?.name || "Unknown User"}
                          </p>
                          <p className="text-xs text-slate-400 truncate">
                            @{handle}
                          </p>
                        </div>
                        <span className="inline-block rounded-lg bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                          {person?.followersCount ?? 0} followers
                        </span>
                      </div>
                    </Link>

                    <button
                      type="button"
                      disabled={isFollowingPending || !personId}
                      onClick={() => personId && mutateFollow(personId)}
                      className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                        isFollowed
                          ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
                          : "bg-[#eaf2fe] text-[#1d6ef2] hover:bg-[#dce8fd]"
                      }`}
                    >
                      <i
                        className={`fa-solid ${
                          isFollowed ? "fa-check" : "fa-user-plus"
                        } text-xs`}
                      ></i>
                      <span>{isFollowed ? "Following" : "Follow"}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {!searchQuery.trim() && hasMore && (
            <div className="pt-1">
              <button
                type="button"
                disabled={isFetching && page > 1}
                onClick={() => setPage((prev) => prev + 1)}
                className="w-full rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 disabled:opacity-60 py-2.5 text-xs sm:text-sm font-semibold text-[#1d6ef2] cursor-pointer transition-colors"
              >
                {isFetching && page > 1 ? "Loading..." : "Show more"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}