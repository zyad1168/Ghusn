import { motion } from "framer-motion";

export type FeedSection = "feed" | "my-posts" | "community" | "saved";

interface HomeSidebarProps {
  activeSection: FeedSection;
  onSelectSection: (section: FeedSection) => void;
}

function MyPostsSparkleIcon({ active }: { active: boolean }) {
  return (
    <motion.svg
      viewBox="0 0 24 24"
      fill="none"
      className="w-4 h-4 shrink-0"
      animate={
        active
          ? { scale: [1, 1.12, 1], rotate: [0, -6, 6, 0] }
          : { scale: 1, rotate: 0 }
      }
      transition={{ duration: 0.45, ease: "easeInOut" }}
    >
      <path
        d="M11 4.5C11.4 7.3 13.7 9.6 16.5 10C13.7 10.4 11.4 12.7 11 15.5C10.6 12.7 8.3 10.4 5.5 10C8.3 9.6 10.6 7.3 11 4.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M17.5 3.5V7.5M15.5 5.5H19.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle
        cx="6.5"
        cy="17.5"
        r="2"
        stroke="currentColor"
        strokeWidth="1.8"
      />
    </motion.svg>
  );
}

const SIDEBAR_ITEMS: { key: FeedSection; label: string; icon?: string }[] = [
  { key: "feed", label: "Feed", icon: "fa-regular fa-newspaper" },
  { key: "my-posts", label: "My Posts" },
  { key: "community", label: "Community", icon: "fa-solid fa-earth-americas" },
  { key: "saved", label: "Saved", icon: "fa-regular fa-bookmark" },
];

function SectionIcon({
  sectionKey,
  active,
  icon,
}: {
  sectionKey: FeedSection;
  active: boolean;
  icon?: string;
}) {
  if (sectionKey === "my-posts") {
    return <MyPostsSparkleIcon active={active} />;
  }
  return <i className={`${icon} w-4 text-sm shrink-0`}></i>;
}

export function HomeSidebarDesktop({
  activeSection,
  onSelectSection,
}: HomeSidebarProps) {
  return (
    <aside className="hidden lg:block lg:col-span-2 sticky top-20 space-y-4">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
        className="bg-white rounded-2xl border border-slate-200/80 p-2 space-y-1 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
      >
        {SIDEBAR_ITEMS.map((item) => {
          const isActive = activeSection === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onSelectSection(item.key)}
              className={`relative w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                isActive
                  ? "text-[#1d6ef2]"
                  : "text-slate-700 hover:bg-slate-50/90"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="desktopSidebarActivePill"
                  transition={{
                    type: "spring",
                    stiffness: 420,
                    damping: 32,
                  }}
                  className="absolute inset-0 rounded-xl bg-[#e8f0fe]"
                />
              )}
              <span className="relative z-10 inline-flex items-center justify-center">
                <SectionIcon
                  sectionKey={item.key}
                  active={isActive}
                  icon={item.icon}
                />
              </span>
              <span className="relative z-10 truncate">{item.label}</span>
            </button>
          );
        })}
      </motion.div>

      <p className="text-xs text-slate-400 px-2">© 2026 Ghusn</p>
    </aside>
  );
}

export function HomeSidebarMobile({
  activeSection,
  onSelectSection,
}: HomeSidebarProps) {
  return (
    <div className="lg:hidden bg-white rounded-2xl border border-slate-200/80 p-2.5 grid grid-cols-2 gap-2 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      {SIDEBAR_ITEMS.map((item) => {
        const isActive = activeSection === item.key;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onSelectSection(item.key)}
            className={`relative flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
              isActive
                ? "bg-[#e8f0fe] text-[#1d6ef2]"
                : "bg-slate-50/70 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <SectionIcon
              sectionKey={item.key}
              active={isActive}
              icon={item.icon}
            />
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}