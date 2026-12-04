export type UserRole = "student" | "enterprise" | "admin";

export type Permission =
  | "learning:view"
  | "courses:enroll"
  | "dsa:practice"
  | "arena:compete"
  | "playground:use"
  | "notes:manage"
  | "badges:view"
  | "enterprise:dashboard"
  | "enterprise:members"
  | "enterprise:assign_courses"
  | "enterprise:analytics"
  | "enterprise:billing"
  | "admin:dashboard"
  | "admin:analytics"
  | "admin:courses"
  | "admin:quizzes"
  | "admin:arenas"
  | "admin:hackathons"
  | "admin:users"
  | "admin:badges"
  | "admin:subscriptions"
  | "admin:settings";

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: string;
  permission?: Permission;
  matchPrefix?: string;
}

export interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
}

/**
 * Shared top-level items shown in the exact same order & labels
 * for logged-out users (PublicNavbar) and logged-in learners (AppSidebar).
 */
export const PUBLIC_NAV_ITEMS: NavItem[] = [
  { id: "courses", label: "Courses", href: "/courses", icon: "book", matchPrefix: "/courses" },
  { id: "learning-paths", label: "Learning Paths", href: "/learning-paths", icon: "map", matchPrefix: "/learning-paths" },
  { id: "dsa-sheet", label: "DSA Sheet", href: "/dsa-sheet", icon: "code", matchPrefix: "/dsa-sheet" },
  { id: "arena", label: "Arena", href: "/arena", icon: "swords", matchPrefix: "/arena" },
  { id: "playground", label: "Playground", href: "/playground", icon: "terminal", matchPrefix: "/playground" },
  { id: "pricing", label: "Pricing", href: "/pricing", icon: "credit-card", matchPrefix: "/pricing" },
];

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  student: [
    "learning:view",
    "courses:enroll",
    "dsa:practice",
    "arena:compete",
    "playground:use",
    "notes:manage",
    "badges:view",
  ],
  enterprise: [
    "learning:view",
    "courses:enroll",
    "dsa:practice",
    "arena:compete",
    "playground:use",
    "notes:manage",
    "badges:view",
    "enterprise:dashboard",
    "enterprise:members",
    "enterprise:assign_courses",
    "enterprise:analytics",
    "enterprise:billing",
  ],
  admin: [
    "admin:dashboard",
    "admin:analytics",
    "admin:courses",
    "admin:quizzes",
    "admin:arenas",
    "admin:hackathons",
    "admin:users",
    "admin:badges",
    "admin:subscriptions",
    "admin:settings",
  ],
};

const STUDENT_SIDEBAR_GROUPS: NavGroup[] = [
  {
    id: "overview",
    label: "Overview",
    items: [
      { id: "dashboard", label: "Dashboard", href: "/dashboard", icon: "layout-dashboard", permission: "learning:view", matchPrefix: "/dashboard" },
      { id: "my-learning", label: "My Learning", href: "/my-learning", icon: "graduation-cap", permission: "learning:view", matchPrefix: "/my-learning" },
    ],
  },
  {
    id: "learn-practice",
    label: "Learn & Practice",
    items: [
      { id: "courses", label: "Courses", href: "/courses", icon: "book", permission: "courses:enroll", matchPrefix: "/courses" },
      { id: "learning-paths", label: "Learning Paths", href: "/learning-paths", icon: "map", permission: "learning:view", matchPrefix: "/learning-paths" },
      { id: "dsa-sheet", label: "DSA Practice", href: "/dsa-sheet", icon: "code", permission: "dsa:practice", matchPrefix: "/dsa-sheet" },
      { id: "arena", label: "Arena", href: "/arena", icon: "swords", permission: "arena:compete", matchPrefix: "/arena" },
      { id: "playground", label: "Playground", href: "/playground", icon: "terminal", permission: "playground:use", matchPrefix: "/playground" },
    ],
  },
  {
    id: "workspace",
    label: "Workspace",
    items: [
      { id: "notes", label: "Notes", href: "/notes", icon: "file-text", permission: "notes:manage", matchPrefix: "/notes" },
      { id: "badges", label: "Certificates & Badges", href: "/badges", icon: "award", permission: "badges:view", matchPrefix: "/badges" },
    ],
  },
];

const ENTERPRISE_SIDEBAR_GROUP: NavGroup = {
  id: "enterprise",
  label: "Enterprise Team",
  items: [
    { id: "ent-dashboard", label: "Team Dashboard", href: "/enterprise", icon: "building-2", permission: "enterprise:dashboard" },
    { id: "ent-members", label: "Members & Seats", href: "/enterprise/members", icon: "users", permission: "enterprise:members", matchPrefix: "/enterprise/members" },
    { id: "ent-assign", label: "Assign Courses", href: "/enterprise/assign", icon: "book-check", permission: "enterprise:assign_courses", matchPrefix: "/enterprise/assign" },
    { id: "ent-analytics", label: "Team Analytics", href: "/enterprise/analytics", icon: "bar-chart-3", permission: "enterprise:analytics", matchPrefix: "/enterprise/analytics" },
    { id: "ent-billing", label: "Billing", href: "/enterprise/billing", icon: "credit-card", permission: "enterprise:billing", matchPrefix: "/enterprise/billing" },
  ],
};

const ADMIN_SIDEBAR_GROUPS: NavGroup[] = [
  {
    id: "admin-overview",
    label: "Overview",
    items: [
      { id: "admin-dashboard", label: "Admin Dashboard", href: "/admin", icon: "layout-dashboard", permission: "admin:dashboard" },
      { id: "admin-analytics", label: "Analytics", href: "/admin/analytics", icon: "bar-chart-3", permission: "admin:analytics", matchPrefix: "/admin/analytics" },
    ],
  },
  {
    id: "admin-content",
    label: "Content",
    items: [
      { id: "admin-courses", label: "Courses", href: "/admin/courses", icon: "book", permission: "admin:courses", matchPrefix: "/admin/courses" },
      { id: "admin-quizzes", label: "Quizzes", href: "/admin/quizzes", icon: "help-circle", permission: "admin:quizzes", matchPrefix: "/admin/quizzes" },
      { id: "admin-arenas", label: "Arenas", href: "/admin/arenas", icon: "swords", permission: "admin:arenas", matchPrefix: "/admin/arenas" },
      { id: "admin-hackathons", label: "Hackathons", href: "/admin/hackathons", icon: "trophy", permission: "admin:hackathons", matchPrefix: "/admin/hackathons" },
    ],
  },
  {
    id: "admin-platform",
    label: "Platform",
    items: [
      { id: "admin-users", label: "Users", href: "/admin/users", icon: "users", permission: "admin:users", matchPrefix: "/admin/users" },
      { id: "admin-badges", label: "Badges", href: "/admin/badges", icon: "award", permission: "admin:badges", matchPrefix: "/admin/badges" },
      { id: "admin-subscriptions", label: "Subscriptions", href: "/admin/subscriptions", icon: "credit-card", permission: "admin:subscriptions", matchPrefix: "/admin/subscriptions" },
      { id: "admin-settings", label: "Settings", href: "/admin/settings", icon: "settings", permission: "admin:settings", matchPrefix: "/admin/settings" },
    ],
  },
];

export const ROLE_SIDEBAR: Record<UserRole, NavGroup[]> = {
  student: STUDENT_SIDEBAR_GROUPS,
  enterprise: [...STUDENT_SIDEBAR_GROUPS, ENTERPRISE_SIDEBAR_GROUP],
  admin: ADMIN_SIDEBAR_GROUPS,
};

export function resolveUserRole(
  user: { role?: string; subscriptionTier?: string; enterpriseOwnerId?: string | null } | null
): UserRole {
  if (!user) return "student";
  if (user.role === "admin") return "admin";
  if (user.subscriptionTier === "enterprise" && !user.enterpriseOwnerId) return "enterprise";
  return "student";
}

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}
