import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { User } from "../../interface/PostInterface";

export interface SuggestedUser extends User {
  id?: string;
  followersCount?: number;
}

interface SuggestedFriendsMobileProps {
  suggestions: SuggestedUser[];
}

interface SuggestedFriendsDesktopProps {
  suggestions: SuggestedUser[];
  followedIds: string[];
  isLoading: boolean;
  isLoadingMore: boolean;
  isFollowingPending: boolean;
  hasMore: boolean;
  onFollowToggle: (targetUserId: string) => void;
  onShowMore: () => void;
}

export function SuggestedFriendsMobile({
  suggestions,
}: SuggestedFriendsMobileProps) {
  const safeSuggestions = Array.isArray(suggestions) ? suggestions : [];
  const badgeCount = Math.min(safeSuggestions.length, 5);

  return (
    <div className="lg:hidden bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] px-4 py-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <i className="fa-solid fa-user-group text-[#1d6ef2] text-sm shrink-0"></i>
        <h2 className="text-sm font-bold text-slate-900 truncate">
          Suggested Friends
        </h2>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
          {badgeCount}
        </span>
        <Link
          to="/suggestions"
          className="text-xs font-semibold text-[#1d6ef2] hover:underline"
        >
          Show
        </Link>
      </div>
    </div>
  );
}

export function SuggestedFriendsDesktop({
  suggestions,
  followedIds,
  isLoading,
  isLoadingMore,
  isFollowingPending,
  hasMore,
  onFollowToggle,
  onShowMore,
}: SuggestedFriendsDesktopProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const safeSuggestions = Array.isArray(suggestions) ? suggestions : [];

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return safeSuggestions.slice(0, 5);
    return safeSuggestions
      .filter(
        (person) =>
          person.name?.toLowerCase().includes(q) ||
          person.username?.toLowerCase().includes(q),
      )
      .slice(0, 5);
  }, [safeSuggestions, searchQuery]);

  const badgeCount = Math.min(safeSuggestions.length, 5);

  return (
    <aside className="hidden lg:block lg:col-span-3 sticky top-20">
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] p-4 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <i className="fa-solid fa-user-group text-[#1d6ef2] text-sm"></i>
            <h2 className="text-[15px] font-bold text-slate-900">
              Suggested Friends
            </h2>
          </div>

          <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
            {badgeCount}
          </span>
        </div>

        <div className="relative">
          <i className="fa-solid fa-magnifying-glass text-slate-400 text-xs absolute left-3.5 top-1/2 -translate-y-1/2"></i>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search friends..."
            className="w-full rounded-xl border border-slate-200/90 bg-white pl-9 pr-3.5 py-2 text-xs text-slate-800 placeholder:text-slate-400 outline-none focus:border-[#1d6ef2] transition-colors"
          />
        </div>

        <div className="space-y-2.5">
          {isLoading && safeSuggestions.length === 0 ? (
            <div className="py-8 flex justify-center">
              <span className="w-5 h-5 border-2 border-[#1d6ef2] border-t-transparent rounded-full animate-spin"></span>
            </div>
          ) : filteredList.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">
              No friends found
            </p>
          ) : (
            filteredList.map((person) => {
              const personId = String(person._id || person.id || "");
              const isFollowed = followedIds.includes(personId);
              const handle =
                person.username ||
                (person.name || "user").toLowerCase().replace(/\s+/g, "");
              const profilePath = personId ? `/profile/${personId}` : "/profile";

              return (
                <div
                  key={personId}
                  className="flex items-center justify-between gap-2.5 rounded-2xl border border-slate-200/80 bg-white px-3 py-2.5 hover:bg-slate-50/50 transition-colors"
                >
                  <Link
                    to={profilePath}
                    className="flex items-center gap-2.5 min-w-0 flex-1 group"
                  >
                    <img
                      src={
                        person.photo ||
                        "https://pub-3cba56bacf9f4965bbb0989e07dada12.r2.dev/linkedPosts/default-profile.png"
                      }
                      alt={person.name}
                      className="w-10 h-10 rounded-full object-cover shrink-0 border border-slate-100"
                    />
                    <div className="min-w-0 leading-tight">
                      <p className="text-xs font-bold text-slate-900 truncate group-hover:text-[#1d6ef2] group-hover:underline transition-colors">
                        {person.name}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        @{handle}
                      </p>
                    </div>
                  </Link>

                  <button
                    type="button"
                    disabled={isFollowingPending || !personId}
                    onClick={() => personId && onFollowToggle(personId)}
                    className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                      isFollowed
                        ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        : "bg-[#eaf2fe] text-[#1d6ef2] hover:bg-[#dce8fd]"
                    }`}
                  >
                    <i
                      className={`fa-solid ${
                        isFollowed ? "fa-check" : "fa-user-plus"
                      } text-[11px]`}
                    ></i>
                    <span>{isFollowed ? "Following" : "Follow"}</span>
                  </button>
                </div>
              );
            })
          )}
        </div>

        {(hasMore || safeSuggestions.length > 5) && (
          <Link
            to="/suggestions"
            onClick={onShowMore}
            className="block w-full text-center rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 py-2.5 text-xs font-semibold text-slate-800 transition-colors"
          >
            {isLoadingMore ? "Loading..." : "View more"}
          </Link>
        )}
      </div>
    </aside>
  );
}