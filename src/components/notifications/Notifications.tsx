import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useContext, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import LoaderScreen from "../LoaderScreen/LoaderScreen";

interface NotificationActor {
  _id?: string;
  id?: string;
  name?: string;
  username?: string;
  photo?: string;
}

interface NotificationItem {
  _id?: string;
  id?: string;
  type?: string;
  message?: string;
  content?: string;
  comment?: { content?: string } | string;
  post?: string | { _id?: string; id?: string };
  postId?: string;
  isRead?: boolean;
  read?: boolean;
  createdAt?: string;
  actor?: NotificationActor;
  sender?: NotificationActor;
  user?: NotificationActor;
}

const DEFAULT_AVATAR =
  "https://pub-3cba56bacf9f4965bbb0989e07dada12.r2.dev/linkedPosts/default-profile.png";

function formatShortTime(dateStr?: string): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "";

  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.max(1, Math.floor(diffMs / 60000));
  if (diffMins < 60) return `${diffMins}m`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d`;

  const diffWeeks = Math.floor(diffDays / 7);
  return `${diffWeeks}w`;
}

function resolveActor(item: NotificationItem): NotificationActor {
  return item.actor || item.sender || item.user || {};
}

function resolveIsRead(item: NotificationItem): boolean {
  if (typeof item.isRead === "boolean") return item.isRead;
  if (typeof item.read === "boolean") return item.read;
  return false;
}

function resolveActionText(item: NotificationItem): string {
  const actorName = resolveActor(item).name || "Someone";
  const t = (item.type || "").toLowerCase();

  if (item.message) return item.message;
  if (t.includes("comment")) return `${actorName} commented on your post`;
  if (t.includes("like")) return `${actorName} liked your post`;
  if (t.includes("share")) return `${actorName} shared your post`;
  if (t.includes("follow")) return `${actorName} started following you`;
  return `${actorName} interacted with your post`;
}

function resolveSubText(item: NotificationItem): string {
  if (typeof item.comment === "string") return item.comment;
  if (item.comment && typeof item.comment === "object" && item.comment.content) {
    return item.comment.content;
  }
  if (item.content) return item.content;
  return "";
}

function resolvePostId(item: NotificationItem): string {
  if (typeof item.post === "string") return item.post;
  if (item.post && typeof item.post === "object") {
    return String(item.post._id || item.post.id || "");
  }
  return item.postId ? String(item.postId) : "";
}

function resolveIconClass(item: NotificationItem): string {
  const t = (item.type || "").toLowerCase();
  if (t.includes("like")) return "fa-regular fa-heart text-rose-500";
  if (t.includes("share")) return "fa-solid fa-share text-sky-500";
  if (t.includes("follow")) return "fa-solid fa-user-plus text-emerald-500";
  return "fa-regular fa-comment text-[#1d6ef2]";
}

function extractNotificationsList(payload: unknown): NotificationItem[] {
  const root = payload as {
    data?:
      | NotificationItem[]
      | {
          notifications?: NotificationItem[];
          items?: NotificationItem[];
          data?: NotificationItem[];
        };
    notifications?: NotificationItem[];
    items?: NotificationItem[];
  };

  const candidates = [
    root?.data && !Array.isArray(root.data) ? root.data.notifications : null,
    root?.data && !Array.isArray(root.data) ? root.data.items : null,
    root?.notifications,
    root?.items,
    root?.data && !Array.isArray(root.data) ? root.data.data : null,
    Array.isArray(root?.data) ? root.data : null,
  ];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      return candidate;
    }
  }

  return [];
}

export default function Notifications() {
  const { userToken } = useContext(AuthContext);
  const token = userToken || localStorage.getItem("userToken");
  const queryClient = useQueryClient();

  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data, isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: ["getNotifications", filter, page, limit],
    queryFn: () =>
      axios.get("https://route-posts.routemisr.com/notifications", {
        params: {
          ...(filter === "unread" ? { unread: true } : {}),
          page,
          limit,
        },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }),
    enabled: !!token,
  });

  const { mutate: markAllAsRead, isPending: isMarkingAll } = useMutation({
    mutationFn: () =>
      axios.patch(
        "https://route-posts.routemisr.com/notifications/read-all",
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["getNotifications"] });
    },
  });

  const { mutate: markSingleAsRead } = useMutation({
    mutationFn: (notificationId: string) =>
      axios.patch(
        `https://route-posts.routemisr.com/notifications/${notificationId}/read`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["getNotifications"] });
    },
  });

  const notifications: NotificationItem[] = useMemo(() => {
    const list = extractNotificationsList(data?.data);
    if (filter === "unread") {
      return list.filter((item) => !resolveIsRead(item));
    }
    return list;
  }, [data, filter]);

  if (isLoading) {
    return <LoaderScreen />;
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-[#f4f5f7] py-6 px-3 sm:px-6">
        <div className="max-w-5xl mx-auto bg-white rounded-3xl border border-slate-200/80 p-8 text-center space-y-3">
          <p className="text-sm font-bold text-slate-800">
            Failed to load notifications.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#eef4ff] hover:bg-[#dfeaff] px-4 py-2 text-xs font-bold text-[#1d6ef2] cursor-pointer transition-colors"
          >
            <i className="fa-solid fa-rotate-right text-xs"></i>
            <span>Try again</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f5f7] py-6 px-3 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-4">
        <section className="bg-white rounded-3xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Notifications
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Realtime updates for likes, comments, shares, and follows.
              </p>
            </div>

            <button
              type="button"
              disabled={isMarkingAll || notifications.length === 0}
              onClick={() => markAllAsRead()}
              className="self-start inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white hover:bg-slate-50 disabled:opacity-60 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer transition-colors shrink-0"
            >
              <i className="fa-solid fa-check text-xs text-slate-500"></i>
              <span>{isMarkingAll ? "Marking..." : "Mark all as read"}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setFilter("all");
                setPage(1);
              }}
              className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                filter === "all"
                  ? "bg-[#1d6ef2] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/80"
              }`}
            >
              All
            </button>

            <button
              type="button"
              onClick={() => {
                setFilter("unread");
                setPage(1);
              }}
              className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                filter === "unread"
                  ? "bg-[#1d6ef2] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200/80"
              }`}
            >
              Unread
            </button>
          </div>
        </section>

        {notifications.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] px-6 py-12 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#eef4ff] text-[#1d6ef2] flex items-center justify-center mx-auto mb-4">
              <i className="fa-regular fa-bell text-xl"></i>
            </div>

            <h3 className="text-base font-extrabold text-slate-900">
              {filter === "unread"
                ? "No unread notifications"
                : "No notifications yet"}
            </h3>

            <p className="text-sm text-slate-500 mt-1.5 max-w-md mx-auto leading-relaxed">
              {filter === "unread"
                ? "You're all caught up — there are no unread updates right now."
                : "When someone likes, comments on, or shares your posts, updates will appear here."}
            </p>

            <button
              type="button"
              disabled={isFetching}
              onClick={() => refetch()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#eef4ff] hover:bg-[#dfeaff] disabled:opacity-60 px-4 py-2 text-xs font-bold text-[#1d6ef2] cursor-pointer transition-colors"
            >
              <i
                className={`fa-solid fa-rotate-right text-xs ${
                  isFetching ? "animate-spin" : ""
                }`}
              ></i>
              <span>{isFetching ? "Checking..." : "Check again"}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((item, idx) => {
              const id = String(item._id || item.id || idx);
              const actor = resolveActor(item);
              const isRead = resolveIsRead(item);
              const actionText = resolveActionText(item);
              const subText = resolveSubText(item);
              const postId = resolvePostId(item);
              const timeLabel = formatShortTime(item.createdAt);

              return (
                <div
                  key={id}
                  onClick={() => {
                    if (!isRead && (item._id || item.id)) {
                      markSingleAsRead(String(item._id || item.id));
                    }
                  }}
                  className={`rounded-2xl border px-4 sm:px-5 py-4 transition-colors ${
                    isRead
                      ? "bg-white border-slate-200/80"
                      : "bg-[#f8fbff] border-[#cfe0fc]"
                  } ${!isRead ? "cursor-pointer" : ""}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <img
                        src={actor.photo || DEFAULT_AVATAR}
                        alt={actor.name || "User"}
                        className="w-11 h-11 rounded-full object-cover shrink-0 border border-slate-100 mt-0.5"
                      />

                      <div className="min-w-0 space-y-1">
                        <p className="text-sm text-slate-800 leading-snug">
                          {item.message ? (
                            <span className="font-semibold text-slate-900">
                              {actionText}
                            </span>
                          ) : (
                            <>
                              <span className="font-extrabold text-slate-900">
                                {actor.name || "Someone"}
                              </span>{" "}
                              <span className="text-slate-600">
                                {actionText.replace(
                                  `${actor.name || "Someone"} `,
                                  "",
                                )}
                              </span>
                            </>
                          )}
                        </p>

                        {subText && (
                          <p className="text-sm text-slate-600 wrap-break-word">
                            {subText}
                          </p>
                        )}

                        <div className="flex items-center gap-3 pt-0.5 text-xs">
                          <span className="inline-flex items-center gap-1.5 font-semibold">
                            <i className={resolveIconClass(item)}></i>
                            <span
                              className={
                                isRead ? "text-emerald-600" : "text-[#1d6ef2]"
                              }
                            >
                              {isRead ? "✓ Read" : "Unread"}
                            </span>
                          </span>

                          {postId && (
                            <Link
                              to={`/post-details/${postId}`}
                              onClick={(e) => e.stopPropagation()}
                              className="font-semibold text-[#1d6ef2] hover:underline"
                            >
                              View post
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>

                    {timeLabel && (
                      <span className="text-xs font-medium text-slate-400 shrink-0">
                        {timeLabel}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            disabled={page <= 1 || isFetching}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            Previous
          </button>

          <span className="text-xs font-semibold text-slate-500">
            Page {page}
          </span>

          <button
            type="button"
            disabled={notifications.length < limit || isFetching}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}