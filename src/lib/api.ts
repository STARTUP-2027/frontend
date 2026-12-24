// Centralized API client for Astra Academy PostgreSQL + Stripe Backend

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const TOKEN_STORAGE_KEY = "astra_access_token";

export function getStoredAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return sessionStorage.getItem(TOKEN_STORAGE_KEY) || localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredAccessToken(token: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (token) {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export async function fetchFromApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;
  const token = getStoredAccessToken();
  const res = await fetch(url, {
    credentials: "include",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err: any = new Error(data?.message || `API Error [${res.status}]: ${res.statusText}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data as T;
}

export const astraApi = {
  // Health
  checkHealth: () => fetchFromApi<{ status: string; database: string }>("/health"),

  // Auth & Profile
  register: (payload: { email: string; password: string; name: string; accountType?: "student" | "team" }) =>
    fetchFromApi<{ success: boolean; accessToken: string; user: any }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (credentials: { email: string; pass: string }) =>
    fetchFromApi<{ success: boolean; accessToken: string; user: any }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: credentials.email, password: credentials.pass }),
    }),

  forgotPassword: (email: string) =>
    fetchFromApi<{ success: boolean; message: string; devResetToken?: string }>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  resetPassword: (token: string, password: string) =>
    fetchFromApi<{ success: boolean; message: string }>("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, password }),
    }),

  logout: () =>
    fetchFromApi<{ success: boolean }>("/auth/logout", { method: "POST" }),

  getProfile: () => fetchFromApi<{ success: boolean; user: any }>("/user/profile"),

  getDashboard: () => fetchFromApi<{ success: boolean; stats: any }>("/user/dashboard"),

  getAchievements: () => fetchFromApi<{ success: boolean; data: any[] }>("/achievements"),

  // Subscriptions & Stripe
  getSubscriptionPlans: () =>
    fetchFromApi<{ success: boolean; data: any[] }>("/subscription/plans"),

  getSubscriptionStatus: () =>
    fetchFromApi<{
      success: boolean;
      tier: "free" | "starter" | "pro" | "enterprise";
      plan: any;
      isTrialActive: boolean;
      dailyLimit: number | "unlimited";
      dailyProblemsSolved: number;
      remainingProblems: number | "unlimited";
      canAccessStudio: boolean;
      canAccessArena: boolean;
      canClaimCertificate: boolean;
    }>("/subscription/status"),

  getSubscriptionModalConfig: () =>
    fetchFromApi<{ success: boolean; data: any }>("/subscription/modal-config"),

  checkAccess: (resourceType: "course" | "dsa_problem" | "contest", resourceId: string) =>
    fetchFromApi<{ allowed: boolean; reason?: string; modalConfig?: any }>("/subscription/check-access", {
      method: "POST",
      body: JSON.stringify({ resourceType, resourceId }),
    }),

  createCheckoutSession: (params: { planId: "starter" | "pro" | "enterprise"; interval: "monthly" | "annual" }) =>
    fetchFromApi<{ success: boolean; sessionId: string; url: string }>("/subscription/checkout", {
      method: "POST",
      body: JSON.stringify(params),
    }),

  changePlan: (planId: "free" | "starter" | "pro" | "enterprise") =>
    fetchFromApi<{ success: boolean; subscriptionTier: string; message: string }>("/subscription/change-plan", {
      method: "POST",
      body: JSON.stringify({ planId }),
    }),

  syncMySubscription: () =>
    fetchFromApi<{ success: boolean; synced: boolean; subscriptionTier: string; status: string; message: string }>(
      "/subscription/sync",
      { method: "POST" }
    ),

  getEnterpriseTeam: () =>
    fetchFromApi<{
      success: boolean;
      maxSeats: number;
      usedSeats: number;
      members: Array<{
        id: string;
        name: string;
        email: string;
        avatar: string;
        xp: number;
        streak: number;
        status: string;
        createdAt: string;
        assignedCourseIds?: string[];
      }>;
      ownerEnrolledCourseIds: string[];
    }>("/enterprise/team"),

  assignEnterpriseCourses: (payload: { memberId: string; courseIds: string[] }) =>
    fetchFromApi<{ success: boolean; assignedCourseIds: string[]; message: string }>("/enterprise/assign-courses", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  addEnterpriseMember: (payload: { name: string; email: string; password: string }) =>
    fetchFromApi<{ success: boolean; member: any; message?: string }>("/enterprise/team", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  removeEnterpriseMember: (memberId: string) =>
    fetchFromApi<{ success: boolean; message: string }>(`/enterprise/team/${memberId}`, {
      method: "DELETE",
    }),

  getInvoices: (page = 1, limit = 10) =>
    fetchFromApi<{ success: boolean; data: any[]; total: number; totalPages: number }>(
      `/subscription/invoices?page=${page}&limit=${limit}`
    ),

  // Courses & Strict Preview/Locking
  getCourses: (params?: { category?: string; level?: string; q?: string; sort?: string; page?: number; limit?: number }) => {
    const query = new URLSearchParams();
    if (params?.category) query.append("category", params.category);
    if (params?.level) query.append("level", params.level);
    if (params?.q) query.append("q", params.q);
    if (params?.sort) query.append("sort", params.sort);
    if (params?.page) query.append("page", String(params.page));
    if (params?.limit) query.append("limit", String(params.limit));
    const qs = query.toString();
    return fetchFromApi<{ success: boolean; page: number; limit: number; total: number; totalPages: number; data: any[] }>(
      `/courses${qs ? `?${qs}` : ""}`
    );
  },

  getCourseById: (id: string) =>
    fetchFromApi<{ success: boolean; data: any }>(`/courses/${id}`),

  getLessonContent: (courseId: string, lessonId: string) =>
    fetchFromApi<{ success: boolean; locked: boolean; lesson: any }>(
      `/courses/${courseId}/lessons/${lessonId}`
    ),

  updateCoursePreviewConfig: (
    courseId: string,
    config: {
      modules?: Array<{ id: string; isFreePreview: boolean; requiredTier?: string }>;
      lessons?: Array<{ id: string; isFreePreview: boolean; requiredTier?: string }>;
    }
  ) =>
    fetchFromApi<{ success: boolean; message: string }>(`/admin/courses/${courseId}/preview-config`, {
      method: "PATCH",
      body: JSON.stringify(config),
    }),

  saveCourse: (courseData: any) =>
    fetchFromApi<{ success: boolean; message: string; data: any }>("/courses", {
      method: "POST",
      body: JSON.stringify(courseData),
    }),

  deleteCourse: (id: string) =>
    fetchFromApi<{ success: boolean; message: string }>(`/courses/${id}`, {
      method: "DELETE",
    }),

  enroll: (courseId: string) =>
    fetchFromApi<{ success: boolean; message: string }>("/enroll", {
      method: "POST",
      body: JSON.stringify({ courseId }),
    }),

  unenroll: (courseId: string) =>
    fetchFromApi<{ success: boolean }>(`/enroll/${courseId}`, {
      method: "DELETE",
    }),

  completeLesson: (courseId: string, lessonId: string) =>
    fetchFromApi<{ success: boolean; completed: boolean }>(
      `/courses/${courseId}/lessons/${lessonId}/complete`,
      { method: "POST" }
    ),

  getDiscussions: (courseId: string, lessonId: string) =>
    fetchFromApi<{ success: boolean; data: any[] }>(
      `/courses/${courseId}/lessons/${lessonId}/discussions`
    ),

  postDiscussion: (courseId: string, lessonId: string, body: string, parentId?: string) =>
    fetchFromApi<{ success: boolean; data: any }>(
      `/courses/${courseId}/lessons/${lessonId}/discussions`,
      {
        method: "POST",
        body: JSON.stringify({ body, parentId }),
      }
    ),

  // DSA Sheets
  getDsaSheetsIndex: () =>
    fetchFromApi<{ success: boolean; sheets: any[] }>("/dsa-sheets"),

  getDsaSheetBySlug: (slug: string, page = 1, limit = 50) =>
    fetchFromApi<{ success: boolean; page: number; total: number; totalPages: number; sheet: any }>(
      `/dsa-sheets/${slug}?page=${page}&limit=${limit}`
    ),

  getDsaProgress: (slug: string) =>
    fetchFromApi<{ success: boolean; data: Array<{ problemId: string; isSolved: boolean; isBookmarked: boolean; personalNote: string }> }>(
      `/dsa-sheets/${slug}/progress`
    ),

  recordProblemSolved: (problemId: string) =>
    fetchFromApi<{ success: boolean; dailyProblemsSolved: number; remainingToday: number | "unlimited"; xp: number }>(
      "/dsa-sheets/solve",
      {
        method: "POST",
        body: JSON.stringify({ problemId }),
      }
    ),

  runDsaCode: (payload: {
    problemId: string;
    language: "javascript" | "python" | "java" | "cpp";
    code: string;
    mode: "run" | "submit";
    testCases: Array<{ id: string; input: any; expected: any; displayInput: string; displayExpected: string }>;
  }) =>
    fetchFromApi<{
      success: boolean;
      results: Array<{
        id: string;
        passed: boolean;
        displayInput: string;
        displayExpected: string;
        actualOutput: string;
        error?: string;
      }>;
      allPassed: boolean;
      compileError?: string;
      autoSolved?: boolean;
      xp?: number;
    }>("/dsa-sheets/run", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  toggleDsaBookmark: (problemId: string, isBookmarked: boolean) =>
    fetchFromApi<{ success: boolean }>("/dsa-sheets/bookmark", {
      method: "POST",
      body: JSON.stringify({ problemId, isBookmarked }),
    }),

  saveDsaNote: (problemId: string, note: string) =>
    fetchFromApi<{ success: boolean }>(`/dsa-sheets/notes/${problemId}`, {
      method: "PUT",
      body: JSON.stringify({ note }),
    }),

  // Contests, Arena & Hackathons
  getContests: (params?: { category?: string; difficulty?: string; q?: string; page?: number; limit?: number }) => {
    const query = new URLSearchParams();
    if (params?.category) query.append("category", params.category);
    if (params?.difficulty) query.append("difficulty", params.difficulty);
    if (params?.q) query.append("q", params.q);
    if (params?.page) query.append("page", String(params.page));
    if (params?.limit) query.append("limit", String(params.limit));
    const qs = query.toString();
    return fetchFromApi<{ success: boolean; page: number; total: number; totalPages: number; data: any[] }>(
      `/contests${qs ? `?${qs}` : ""}`
    );
  },

  submitArenaChallenge: (id: string, selectedIndex: number) =>
    fetchFromApi<{ success: boolean; isCorrect: boolean; correctIndex: number; explanation: string; xpAwarded: number }>(
      `/contests/${id}/submit`,
      {
        method: "POST",
        body: JSON.stringify({ selectedIndex }),
      }
    ),

  toggleArenaBookmark: (id: string) =>
    fetchFromApi<{ success: boolean; bookmarked: boolean }>(`/contests/${id}/bookmark`, { method: "POST" }),

  getArenaUserState: () =>
    fetchFromApi<{ success: boolean; solvedChallengeIds: string[]; bookmarkedIds: string[] }>("/contests/user-state"),

  getLeaderboard: () =>
    fetchFromApi<{ success: boolean; data: any[] }>("/contests/leaderboard"),

  getHackathons: () =>
    fetchFromApi<{ success: boolean; data: any[] }>("/hackathons"),

  registerHackathon: (id: string, teamName?: string) =>
    fetchFromApi<{ success: boolean; message: string }>(`/hackathons/${id}/register`, {
      method: "POST",
      body: JSON.stringify({ teamName }),
    }),

  // Notes & Flashcards
  getNotes: (page = 1, limit = 50) =>
    fetchFromApi<{ success: boolean; total: number; data: any[] }>(`/notes?page=${page}&limit=${limit}`),

  createNote: (note: any) =>
    fetchFromApi<{ success: boolean; data: any }>("/notes", {
      method: "POST",
      body: JSON.stringify(note),
    }),

  updateNote: (id: string, updates: any) =>
    fetchFromApi<{ success: boolean; data: any }>(`/notes/${id}`, {
      method: "PATCH",
      body: JSON.stringify(updates),
    }),

  deleteNote: (id: string) =>
    fetchFromApi<{ success: boolean }>(`/notes/${id}`, { method: "DELETE" }),

  getFlashcards: () =>
    fetchFromApi<{ success: boolean; data: any[] }>("/flashcards"),

  createFlashcard: (card: { courseId?: string; category: string; front: string; back: string }) =>
    fetchFromApi<{ success: boolean; data: any }>("/flashcards", {
      method: "POST",
      body: JSON.stringify(card),
    }),

  toggleFlashcardMastered: (id: string) =>
    fetchFromApi<{ success: boolean; data: any }>(`/flashcards/${id}`, { method: "PATCH" }),

  // Certificates
  getCertificates: () =>
    fetchFromApi<{ success: boolean; data: any[] }>("/certificates"),

  claimCertificate: (courseId: string) =>
    fetchFromApi<{ success: boolean; data: any }>("/certificates/claim", {
      method: "POST",
      body: JSON.stringify({ courseId }),
    }),

  verifyCertificate: (credentialId: string) =>
    fetchFromApi<{ success: boolean; data: any }>(`/certificates/verify/${credentialId}`),

  // Admin
  getTemplates: () =>
    fetchFromApi<{ success: boolean; data: any[] }>("/admin/templates"),

  toggleFavoriteTemplate: (id: string) =>
    fetchFromApi<{ success: boolean; isFavorite: boolean }>(`/admin/templates/${id}/favorite`, { method: "POST" }),

  getStudents: (page = 1, limit = 50) =>
    fetchFromApi<{ success: boolean; total: number; totalPages: number; data: any[] }>(
      `/admin/students?page=${page}&limit=${limit}`
    ),

  getAdminAnalytics: () =>
    fetchFromApi<{ success: boolean; data: any }>("/admin/analytics"),

  getEnterpriseAnalytics: () =>
    fetchFromApi<{ success: boolean; data: any }>("/enterprise/analytics"),

  updateStudent: (id: string, updates: { subscriptionTier?: string; status?: string; roleId?: string }) =>
    fetchFromApi<{ success: boolean; data: any }>(`/admin/students/${id}`, {
      method: "PATCH",
      body: JSON.stringify(updates),
    }),

  syncPlansToStripe: () =>
    fetchFromApi<{ success: boolean; synced: any[] }>("/admin/stripe/sync-plans", { method: "POST" }),

  pullPlansFromStripe: () =>
    fetchFromApi<{ success: boolean; updated: any[] }>("/admin/stripe/pull-plans", { method: "POST" }),

  adminSyncStudentStripe: (studentId: string) =>
    fetchFromApi<{ success: boolean; synced: boolean; subscriptionTier: string; status: string; message: string }>(
      `/admin/students/${studentId}/sync-stripe`,
      { method: "POST" }
    ),

  // Newsletter & Widget
  subscribeNewsletter: (email: string) =>
    fetchFromApi<{ success: boolean; message: string }>("/newsletter/subscribe", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),

  submitWidgetLead: (payload: { name: string; email: string; sourcePage?: string }) =>
    fetchFromApi<{ success: boolean }>("/widget/lead", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // Core LMS Endpoints
  getLmsProgress: (courseId: string) =>
    fetchFromApi<{ success: boolean; data: any }>(`/lms/progress/${courseId}`),

  resumeLmsLesson: (courseId: string, lessonId: string) =>
    fetchFromApi<{ success: boolean }>(`/lms/progress/${courseId}/resume`, {
      method: "POST",
      body: JSON.stringify({ lessonId }),
    }),

  completeLmsLesson: (courseId: string, lessonId: string) =>
    fetchFromApi<{ success: boolean; data: any }>(`/lms/progress/${courseId}/complete`, {
      method: "POST",
      body: JSON.stringify({ lessonId }),
    }),

  getLearningPaths: () =>
    fetchFromApi<{ success: boolean; data: any[] }>("/lms/learning-paths"),

  getLmsQuizzes: () =>
    fetchFromApi<{ success: boolean; data: any[] }>("/lms/quizzes"),

  createLmsQuiz: (payload: any) =>
    fetchFromApi<{ success: boolean; data: any }>("/lms/quizzes", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  addLmsQuizQuestion: (quizId: string, payload: any) =>
    fetchFromApi<{ success: boolean; data: any }>(`/lms/quizzes/${quizId}/questions`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  publishLmsQuiz: (quizId: string, publish = true) =>
    fetchFromApi<{ success: boolean; data: any }>(`/lms/quizzes/${quizId}/publish`, {
      method: "PATCH",
      body: JSON.stringify({ publish }),
    }),

  getLmsQuiz: (quizId: string) =>
    fetchFromApi<{ success: boolean; data: any }>(`/lms/quizzes/${quizId}`),

  submitLmsQuiz: (quizId: string, answers: Record<string, any>) =>
    fetchFromApi<{ success: boolean; data: any }>(`/lms/quizzes/${quizId}/submit`, {
      method: "POST",
      body: JSON.stringify({ answers }),
    }),

  reorderLmsCourse: (courseId: string, modules: Array<{ id: string; lessonIds: string[] }>) =>
    fetchFromApi<{ success: boolean }>(`/lms/courses/${courseId}/reorder`, {
      method: "PUT",
      body: JSON.stringify({ modules }),
    }),

  setLmsCourseStatus: (courseId: string, isPublished: boolean) =>
    fetchFromApi<{ success: boolean; data: any }>(`/lms/courses/${courseId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isPublished }),
    }),

  importEnterpriseCsv: (rows: Array<{ name: string; email: string; password?: string }>) =>
    fetchFromApi<{ success: boolean; createdCount: number; skipped: any[] }>("/enterprise/team/import-csv", {
      method: "POST",
      body: JSON.stringify({ rows }),
    }),

  // Verifiable Badges & Open Badges 3.0
  getBadgesCatalog: () =>
    fetchFromApi<{ success: boolean; data: any[]; publicBadgesEnabled: boolean }>("/badges"),

  createBadge: (payload: any) =>
    fetchFromApi<{ success: boolean; data: any }>("/badges", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  awardBadge: (payload: { badgeId: string; userId: string; evidenceUrl?: string }) =>
    fetchFromApi<{ success: boolean; data: any }>("/badges/award", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getAdminCredentials: () =>
    fetchFromApi<{ success: boolean; data: any[] }>("/admin/credentials"),

  setCredentialStatus: (credentialId: string, status: "active" | "revoked") =>
    fetchFromApi<{ success: boolean; data: any }>(`/credentials/${credentialId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  setPublicBadgesEnabled: (enabled: boolean) =>
    fetchFromApi<{ success: boolean; publicBadgesEnabled: boolean }>("/user/public-badges", {
      method: "PATCH",
      body: JSON.stringify({ enabled }),
    }),

  getCredentialPublic: (credentialId: string) =>
    fetchFromApi<{ success: boolean; data: any }>(`/credentials/${credentialId}`),

  updateSubscriptionPlan: (
    id: string,
    payload: { monthlyPrice?: number; annualMonthlyPrice?: number; limits?: Record<string, any> }
  ) =>
    fetchFromApi<{ success: boolean; data: any }>(`/admin/subscription-plans/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
};
