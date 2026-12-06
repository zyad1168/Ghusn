import {
  DropdownItem,
  DropdownTrigger,
  Dropdown,
  DropdownMenu,
} from "@heroui/react";
import { Link as LinkRouter, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { useContext, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";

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
      const parsed = JSON.parse(raw) as { name?: string; username?: string } | null;
      const nameVal = parsed?.name || parsed?.username;
      if (nameVal && nameVal.trim()) return nameVal.trim();
    } catch {
      // ignore invalid JSON
    }
  }

  return "";
}

export default function Navbar() {
  const { userToken, setUserToken } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const token = userToken || localStorage.getItem("userToken");

  const { data: profileRes } = useQuery({
    queryKey: ["getProfileData"],
    queryFn: () =>
      axios.get("https://route-posts.routemisr.com/users/profile-data", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }),
    enabled: !!token,
  });

  const { data: notificationsRes } = useQuery({
    queryKey: ["getNotifications", "all", 1, 10],
    queryFn: () =>
      axios.get("https://route-posts.routemisr.com/notifications", {
        params: {
          unread: false,
          page: 1,
          limit: 10,
        },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }),
    enabled: !!token,
  });

  const unreadCount = useMemo(() => {
    const raw =
      notificationsRes?.data?.data?.notifications ||
      notificationsRes?.data?.notifications ||
      notificationsRes?.data?.data ||
      [];
    if (!Array.isArray(raw)) return 0;
    return raw.filter((item: { isRead?: boolean; read?: boolean }) =>
      typeof item.isRead === "boolean"
        ? !item.isRead
        : typeof item.read === "boolean"
          ? !item.read
          : true,
    ).length;
  }, [notificationsRes]);

  if (!token) {
    return null;
  }

  function logOut() {
    localStorage.removeItem("userToken");
    setUserToken(null);
    navigate("/login");
  }

  const currentUser = profileRes?.data?.data?.user ?? profileRes?.data?.user;
  const resolvedName = (
    currentUser?.name ||
    currentUser?.username ||
    readStoredUserName() ||
    ""
  ).trim();
  const navFirstName = resolvedName ? resolvedName.split(/\s+/)[0] : "User";

  const isFeedActive = location.pathname === "/";
  const isProfileActive =
    location.pathname.startsWith("/profile") ||
    location.pathname.startsWith("/change-password");
  const isNotificationsActive = location.pathname.startsWith("/notifications");

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200/80">
      <div className="max-w-345 mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3">
        <LinkRouter to="/" className="flex items-center gap-2.5 shrink-0">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#1d6ef2] text-white shadow-sm">
            <i className="fa-solid fa-seedling text-sm"></i>
          </span>
          <span className="font-bold text-lg sm:text-xl tracking-tight text-slate-900">
            Ghusn
          </span>
        </LinkRouter>

        <nav className="flex items-center gap-1 sm:gap-2 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-1">
          <LinkRouter
            to="/"
            className={`inline-flex items-center gap-2 px-3.5 sm:px-5 py-2 rounded-xl text-sm font-semibold transition-all ${
              isFeedActive
                ? "bg-[#eaf1fe] text-[#1d6ef2]"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <i className="fa-solid fa-house text-sm"></i>
            <span className="hidden md:inline">Feed</span>
          </LinkRouter>

          <LinkRouter
            to="/profile"
            className={`inline-flex items-center gap-2 px-3.5 sm:px-5 py-2 rounded-xl text-sm font-semibold transition-all ${
              isProfileActive
                ? "bg-[#eaf1fe] text-[#1d6ef2]"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <i className="fa-regular fa-user text-sm"></i>
            <span className="hidden md:inline">Profile</span>
          </LinkRouter>

          <LinkRouter
            to="/notifications"
            className={`inline-flex items-center gap-2 px-3.5 sm:px-5 py-2 rounded-xl text-sm font-semibold transition-all ${
              isNotificationsActive
                ? "bg-[#eaf1fe] text-[#1d6ef2]"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <i className="fa-regular fa-bell text-sm"></i>
            <span className="hidden md:inline">Notifications</span>
            {unreadCount > 0 && (
              <span className="px-1.5 py-0.5 text-[11px] font-bold rounded-full bg-[#1d6ef2] text-white leading-none">
                {unreadCount}
              </span>
            )}
          </LinkRouter>
        </nav>

        <Dropdown placement="bottom-end">
          <DropdownTrigger>
            <button
              type="button"
              className="flex items-center gap-2.5 rounded-full border border-slate-200/90 bg-slate-50/60 hover:bg-slate-100/80 pl-1.5 pr-3 py-1 cursor-pointer transition-colors shrink-0"
            >
              <img
                src={
                  currentUser?.photo ||
                  "https://pub-3cba56bacf9f4965bbb0989e07dada12.r2.dev/linkedPosts/default-profile.png"
                }
                alt={resolvedName || "User"}
                className="w-8 h-8 rounded-full object-cover"
              />
              <span className="hidden sm:inline text-sm font-semibold text-slate-800">
                {navFirstName}
              </span>
              <i className="fa-solid fa-bars text-xs text-slate-500"></i>
            </button>
          </DropdownTrigger>

          <DropdownMenu
            aria-label="Account menu"
            className="w-52 p-1.5"
            itemClasses={{
              base: "rounded-xl px-3 py-2.5 text-sm font-medium",
            }}
          >
            <DropdownItem
              key="profile"
              textValue="Profile"
              startContent={
                <i className="fa-regular fa-user text-slate-600 w-4"></i>
              }
              onPress={() => navigate("/profile")}
            >
              Profile
            </DropdownItem>
            <DropdownItem
              key="settings"
              textValue="Settings"
              startContent={
                <i className="fa-solid fa-gear text-slate-600 w-4"></i>
              }
              onPress={() => navigate("/change-password")}
            >
              Settings
            </DropdownItem>
            <DropdownItem
              key="logout"
              textValue="Logout"
              color="danger"
              className="text-rose-600 border-t border-slate-100 mt-1 pt-2.5"
              startContent={
                <i className="fa-solid fa-arrow-right-from-bracket text-rose-600 w-4"></i>
              }
              onPress={logOut}
            >
              Logout
            </DropdownItem>
          </DropdownMenu>
        </Dropdown>
      </div>
    </header>
  );
}