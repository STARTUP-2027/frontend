import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../theme";

interface QuizQuestion {
  id: string;
  title: string;
  options: string[];
  correctIndex: number;
  points: number;
  explanation: string;
  codeSnippet?: string;
}

interface QuizItem {
  id: string;
  title: string;
  templateType: "programming" | "general" | "technical" | "custom";
  category: string;
  description: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced" | "Architect";
  timeLimitMinutes: number;
  passingScorePercent: number;
  questions: QuizQuestion[];
  isPublished: boolean;
  shuffleQuestions: boolean;
  negativeMarking: boolean;
  instantFeedback: boolean;
  awardCertificate: boolean;
  attemptsCount: number;
  averageScore: number;
}

const INITIAL_QUIZZES: QuizItem[] = [
  {
    id: "quiz-programming-dsa-1",
    title: "Programming Practice & Quiz Code Skill",
    templateType: "programming",
    category: "DSA & Algorithms",
    description: "Test understanding of time complexities, algorithmic patterns, recursive state graphs, and memory allocation in modern systems.",
    difficulty: "Intermediate",
    timeLimitMinutes: 30,
    passingScorePercent: 70,
    isPublished: true,
    shuffleQuestions: true,
    negativeMarking: false,
    instantFeedback: true,
    awardCertificate: true,
    attemptsCount: 1420,
    averageScore: 78.5,
    questions: [
      {
        id: "q-1",
        title: "Which algorithmic paradigm does LangGraph utilize for persistent cyclic multi-agent loops?",
        options: [
          "State Machine Directed Acyclic Graph (DAG) with Checkpoint Reducers",
          "Single-threaded Breadth First Search without memory",
          "Synchronous recursive descent parsing only",
          "Greedy selection with immediate memory eviction"
        ],
        correctIndex: 0,
        points: 25,
        explanation: "LangGraph models agent workflows as stateful cyclic graphs with checkpoint reducers that serialize intermediate state.",
        codeSnippet: `const workflow = new StateGraph(AgentState)\n  .addNode("agent", runInNode)\n  .addNode("tools", ToolExecutor)\n  .addEdge("tools", "agent");`
      },
      {
        id: "q-2",
        title: "In React 19, what is the primary benefit of Server Actions with useOptimistic?",
        options: [
          "Immediate UI updates before the network roundtrip completes",
          "Automatic compilation to WebAssembly bytecode",
          "Deprecation of all CSS and styling engines",
          "Forced synchronous blocking of client thread"
        ],
        correctIndex: 0,
        points: 25,
        explanation: "useOptimistic enables instant speculative UI updates while the asynchronous Server Action finishes on the server."
      },
      {
        id: "q-3",
        title: "What is the worst-case time complexity of searching in a Balanced Binary Search Tree (AVL / Red-Black)?",
        options: [
          "O(log N)",
          "O(N)",
          "O(N^2)",
          "O(1)"
        ],
        correctIndex: 0,
        points: 25,
        explanation: "Self-balancing binary search trees maintain an O(log N) height guarantee for search, insert, and delete operations."
      }
    ]
  }
];

export default function AdminHackathonStudio() {
  const { dark } = useTheme();
  const { user } = useAuth();

  // Active Main Subnav Tab
  const [activeTab, setActiveTab] = useState<"create" | "templates" | "my-quizzes" | "results">("create");

  // Step 1: Template Selection
  const [selectedTemplate, setSelectedTemplate] = useState<"programming" | "general" | "technical" | "custom">("programming");

  // Step 2: Quiz Details
  const [quizTitle, setQuizTitle] = useState("Programming Practice & Quiz Code Skill");
  const [category, setCategory] = useState("DSA & Algorithms");
  const [description, setDescription] = useState("Create and configure quizzes to test your knowledge and track progress.");
  const [difficulty, setDifficulty] = useState<"Beginner" | "Intermediate" | "Advanced" | "Architect">("Intermediate");
  const [timeLimit, setTimeLimit] = useState<number>(30);
  const [passingScore, setPassingScore] = useState<number>(70);

  // Step 3: Add Questions
  const [questionInputMode, setQuestionInputMode] = useState<"manual" | "upload" | "bank">("manual");
  const [questions, setQuestions] = useState<QuizQuestion[]>(INITIAL_QUIZZES[0].questions);

  // Advanced Options Accordion
  const [showAdvancedOptions, setShowAdvancedOptions] = useState<boolean>(false);
  const [shuffleQuestions, setShuffleQuestions] = useState<boolean>(true);
  const [negativeMarking, setNegativeMarking] = useState<boolean>(false);
  const [instantFeedback, setInstantFeedback] = useState<boolean>(true);
  const [awardCertificate, setAwardCertificate] = useState<boolean>(true);

  // Quizzes list state
  const [quizzesList, setQuizzesList] = useState<QuizItem[]>(INITIAL_QUIZZES);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Add Question
  const handleAddQuestion = () => {
    const newQ: QuizQuestion = {
      id: `q-${Date.now().toString().slice(-4)}`,
      title: `New Question ${questions.length + 1}: Concept or Problem Prompt`,
      options: [
        "First plausible option",
        "Second plausible option",
        "Third plausible option",
        "Fourth plausible option"
      ],
      correctIndex: 0,
      points: 20,
      explanation: "Provide a detailed conceptual explanation for the correct answer here."
    };
    setQuestions([...questions, newQ]);
    showToast("Added new question to quiz!");
  };

  // Delete Question
  const handleDeleteQuestion = (id: string) => {
    setQuestions(questions.filter((q) => q.id !== id));
    showToast("Question removed");
  };

  // Update Question Field
  const handleUpdateQuestion = (id: string, field: keyof QuizQuestion, value: any) => {
    setQuestions(questions.map((q) => (q.id === id ? { ...q, [field]: value } : q)));
  };

  // Save Quiz
  const handleSaveQuiz = (publish: boolean = false) => {
    if (!quizTitle.trim()) {
      alert("Please provide a Quiz Title.");
      return;
    }
    const newQuiz: QuizItem = {
      id: `quiz-${Date.now().toString().slice(-6)}`,
      title: quizTitle.trim(),
      templateType: selectedTemplate,
      category,
      description,
      difficulty,
      timeLimitMinutes: Number(timeLimit) || 30,
      passingScorePercent: Number(passingScore) || 70,
      questions,
      isPublished: publish,
      shuffleQuestions,
      negativeMarking,
      instantFeedback,
      awardCertificate,
      attemptsCount: 0,
      averageScore: 0
    };

    setQuizzesList([newQuiz, ...quizzesList.filter((q) => q.id !== newQuiz.id)]);
    showToast(publish ? "Quiz published to Code Arena!" : "Quiz draft saved successfully!");
  };

  // Reset
  const handleReset = () => {
    if (confirm("Reset all quiz fields to default template?")) {
      setSelectedTemplate("programming");
      setQuizTitle("Programming Practice & Quiz Code Skill");
      setCategory("DSA & Algorithms");
      setDescription("Create and configure quizzes to test your knowledge and track progress.");
      setDifficulty("Intermediate");
      setTimeLimit(30);
      setPassingScore(70);
      setQuestions(INITIAL_QUIZZES[0].questions);
      showToast("Form reset to default template.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl bg-slate-900 text-white font-bold text-xs shadow-2xl animate-fade-in flex items-center gap-2 border border-emerald-500/50">
          <span className="text-emerald-400">✓</span>
          {toastMessage}
        </div>
      )}

      {/* ================= HEADER BANNER (MATCHING IMAGE 2) ================= */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-50/80 via-indigo-50/50 to-purple-50/40 dark:from-slate-900 dark:via-indigo-950/40 dark:to-slate-900 border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 shadow-xs">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/25">
              <span>🏆</span> Quiz Builder
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Programming Practice & Quiz Code Skill
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Create and configure quizzes to test your knowledge and track progress across algorithmic patterns, system design, and coding benchmarks.
            </p>
          </div>

          {/* Right Illustration: Clipboard Checklist & Trophy */}
          <div className="shrink-0 flex items-center justify-center">
            <div className="relative w-36 h-28 flex items-center justify-center">
              {/* Clipboard Checklist SVG */}
              <div className="w-20 h-24 rounded-xl bg-white dark:bg-slate-800 border-2 border-blue-500/40 shadow-lg p-2.5 space-y-2 transform -rotate-6">
                <div className="w-8 h-2 rounded bg-blue-500/30 mx-auto" />
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[8px]">✓</span>
                    <div className="h-1.5 w-10 bg-slate-200 dark:bg-slate-700 rounded" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[8px]">✓</span>
                    <div className="h-1.5 w-8 bg-slate-200 dark:bg-slate-700 rounded" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[8px]">✓</span>
                    <div className="h-1.5 w-11 bg-slate-200 dark:bg-slate-700 rounded" />
                  </div>
                </div>
              </div>

              {/* Trophy SVG */}
              <div className="absolute right-0 bottom-1 w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center text-3xl shadow-xl shadow-purple-500/25 transform rotate-6 border border-white/20">
                🏆
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ================= SECONDARY SUB-NAVIGATION BAR ================= */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
        {/* Left Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => setActiveTab("templates")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === "templates"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-slate-500 hover:text-[var(--foreground)] hover:bg-[var(--surface-soft)]"
            }`}
          >
            <span>▦</span> Templates
          </button>

          <button
            onClick={() => setActiveTab("create")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === "create"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-slate-500 hover:text-[var(--foreground)] hover:bg-[var(--surface-soft)]"
            }`}
          >
            <span>📝</span> Create Quiz
          </button>

          <button
            onClick={() => setActiveTab("my-quizzes")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === "my-quizzes"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-slate-500 hover:text-[var(--foreground)] hover:bg-[var(--surface-soft)]"
            }`}
          >
            <span>📋</span> My Quizzes ({quizzesList.length})
          </button>

          <button
            onClick={() => setActiveTab("results")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              activeTab === "results"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-slate-500 hover:text-[var(--foreground)] hover:bg-[var(--surface-soft)]"
            }`}
          >
            <span>📊</span> Results & Analytics
          </button>
        </div>

        {/* Right Tools */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => showToast("Opening Quiz & Assessment Documentation...")}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface-soft)] border border-[var(--border)] hover:border-slate-400 text-slate-600 dark:text-slate-300 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <span>📖</span> Guide
          </button>

          <button
            onClick={() => {
              const fileInput = document.createElement("input");
              fileInput.type = "file";
              fileInput.accept = ".json,.csv";
              fileInput.onchange = () => showToast("Questions imported from file!");
              fileInput.click();
            }}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface-soft)] border border-[var(--border)] hover:border-slate-400 text-slate-600 dark:text-slate-300 transition-colors flex items-center gap-1 cursor-pointer"
          >
            <span>⬆</span> Import from File
          </button>

          <button
            onClick={() => handleSaveQuiz(true)}
            className="px-4 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <span>🚀</span> Publish Quiz
          </button>
        </div>
      </div>

      {/* ================= TAB 1: CREATE QUIZ WIZARD (MATCHING IMAGE 2) ================= */}
      {activeTab === "create" && (
        <div className="space-y-6">
          {/* ================= STEP 1: CHOOSE TEMPLATE ================= */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
                  1
                </span>
                <h3 className="text-base font-bold text-[var(--foreground)]">Choose Template</h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 pl-7">
                Start with a pre-built template or create your own quiz.
              </p>
            </div>

            {/* 4 Template Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {[
                {
                  id: "programming" as const,
                  title: "Programming Quiz",
                  subtitle: "DSA, Algorithms, Concepts",
                  icon: "</>",
                },
                {
                  id: "general" as const,
                  title: "General Knowledge",
                  subtitle: "Fun & Informative",
                  icon: "🧠",
                },
                {
                  id: "technical" as const,
                  title: "Technical Skills",
                  subtitle: "Java, Python, DevOps",
                  icon: "📊",
                },
                {
                  id: "custom" as const,
                  title: "Custom Quiz",
                  subtitle: "Start from Scratch",
                  icon: "⭐",
                },
              ].map((tpl) => {
                const isSelected = selectedTemplate === tpl.id;
                return (
                  <div
                    key={tpl.id}
                    onClick={() => {
                      setSelectedTemplate(tpl.id);
                      if (tpl.id === "programming") {
                        setQuizTitle("Programming Practice & Quiz Code Skill");
                        setCategory("DSA & Algorithms");
                      } else if (tpl.id === "technical") {
                        setQuizTitle("Full-Stack & Cloud Architecture Benchmark");
                        setCategory("Cloud & DevOps");
                      }
                    }}
                    className={`relative p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center gap-3.5 ${
                      isSelected
                        ? "border-blue-600 bg-blue-50/40 dark:bg-blue-950/30 shadow-xs"
                        : "border-[var(--border)] bg-[var(--surface-soft)] hover:border-slate-400"
                    }`}
                  >
                    {/* Checkmark Badge if selected */}
                    {isSelected && (
                      <span className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">
                        ✓
                      </span>
                    )}

                    <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-blue-600 dark:text-blue-400 font-mono text-sm font-bold shrink-0 shadow-2xs">
                      {tpl.icon}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h4 className="text-xs font-bold text-[var(--foreground)] truncate">
                        {tpl.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {tpl.subtitle}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ================= STEP 2: QUIZ DETAILS ================= */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
                  2
                </span>
                <h3 className="text-base font-bold text-[var(--foreground)]">Quiz Details</h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 pl-7">
                Provide basic information about your quiz.
              </p>
            </div>

            {/* Details Form Grid */}
            <div className="space-y-4 text-xs">
              {/* Row 1: Title & Category */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-bold text-[var(--foreground)] block">
                    Quiz Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={quizTitle}
                    onChange={(e) => setQuizTitle(e.target.value)}
                    placeholder="Enter quiz title..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-[var(--foreground)] font-medium focus:outline-none focus:ring-1 focus:ring-blue-500 placeholder:text-slate-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-[var(--foreground)] block">
                    Category <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-[var(--foreground)] font-medium focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="DSA & Algorithms">DSA & Algorithms</option>
                    <option value="System Design">System Design</option>
                    <option value="Full-Stack Web">Full-Stack Development</option>
                    <option value="AI & Machine Learning">AI & Machine Learning</option>
                    <option value="Cloud & DevOps">Cloud & DevOps</option>
                    <option value="Database & SQL">Database & SQL</option>
                  </select>
                </div>
              </div>

              {/* Row 2: Description & Difficulty */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-[var(--foreground)] block">Description</label>
                    <span className="text-[10px] text-slate-400">{description.length}/500</span>
                  </div>
                  <textarea
                    rows={3}
                    maxLength={500}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Enter a short description about this quiz..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-[var(--foreground)] font-medium focus:outline-none focus:ring-1 focus:ring-blue-500 placeholder:text-slate-400 resize-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-[var(--foreground)] block">Difficulty Level</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-[var(--foreground)] font-medium focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="Architect">Architect Tier</option>
                  </select>
                </div>
              </div>

              {/* Row 3: Time Limit & Passing Score */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-bold text-[var(--foreground)] block">Time Limit (minutes)</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">⏱</span>
                    <input
                      type="number"
                      value={timeLimit}
                      onChange={(e) => setTimeLimit(Number(e.target.value))}
                      placeholder="e.g. 30"
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-[var(--foreground)] font-medium focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-[var(--foreground)] block">Passing Score (%)</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">⭐</span>
                    <input
                      type="number"
                      value={passingScore}
                      onChange={(e) => setPassingScore(Number(e.target.value))}
                      placeholder="e.g. 70"
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-[var(--foreground)] font-medium focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ================= STEP 3: ADD QUESTIONS ================= */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
                  3
                </span>
                <h3 className="text-base font-bold text-[var(--foreground)]">Add Questions</h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 pl-7">
                Choose how you want to add questions to your quiz.
              </p>
            </div>

            {/* Input Mode Tabs */}
            <div className="grid grid-cols-3 p-1 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs font-bold">
              <button
                onClick={() => setQuestionInputMode("manual")}
                className={`py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                  questionInputMode === "manual"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-500 hover:text-[var(--foreground)]"
                }`}
              >
                <span>✏️</span> Manual Entry
              </button>

              <button
                onClick={() => setQuestionInputMode("upload")}
                className={`py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                  questionInputMode === "upload"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-500 hover:text-[var(--foreground)]"
                }`}
              >
                <span>☁️</span> Upload File
              </button>

              <button
                onClick={() => setQuestionInputMode("bank")}
                className={`py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                  questionInputMode === "bank"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-500 hover:text-[var(--foreground)]"
                }`}
              >
                <span>📚</span> From Question Bank
              </button>
            </div>

            {/* Dashed Add Questions Dropzone */}
            <div className="p-8 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center text-center space-y-3 bg-[var(--surface-soft)]/50">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center text-2xl">
                📄+
              </div>
              <div>
                <h4 className="text-sm font-bold text-[var(--foreground)]">Add Questions Manually</h4>
                <p className="text-xs text-slate-400">Click to add questions one by one or use the editor</p>
              </div>
              <button
                onClick={handleAddQuestion}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span>+</span> Add Question
              </button>
            </div>

            {/* Questions List */}
            {questions.length > 0 && (
              <div className="space-y-4 pt-2">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  Questions in Quiz ({questions.length})
                </span>

                {questions.map((q, idx) => (
                  <div
                    key={q.id}
                    className="p-4 sm:p-5 rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)] space-y-4 shadow-2xs"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <span className="w-6 h-6 rounded-lg bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <input
                          type="text"
                          value={q.title}
                          onChange={(e) => handleUpdateQuestion(q.id, "title", e.target.value)}
                          className="w-full bg-transparent font-bold text-xs sm:text-sm text-[var(--foreground)] focus:outline-none focus:border-b focus:border-blue-500"
                          placeholder="Question prompt..."
                        />
                      </div>

                      <div className="flex items-center gap-3 shrink-0 pl-3">
                        <div className="flex items-center gap-1 text-xs">
                          <span className="text-slate-400 font-bold">XP:</span>
                          <input
                            type="number"
                            value={q.points}
                            onChange={(e) => handleUpdateQuestion(q.id, "points", Number(e.target.value))}
                            className="w-14 px-2 py-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-center text-xs font-bold"
                          />
                        </div>
                        <button
                          onClick={() => handleDeleteQuestion(q.id)}
                          className="text-xs font-bold text-rose-500 hover:underline cursor-pointer"
                        >
                          ✕ Delete
                        </button>
                      </div>
                    </div>

                    {/* Options list */}
                    <div className="space-y-2">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                        Options (select radio to mark correct answer)
                      </span>
                      {q.options.map((opt, oIdx) => (
                        <div key={oIdx} className="flex items-center gap-2.5">
                          <input
                            type="radio"
                            name={`quiz-correct-${q.id}`}
                            checked={q.correctIndex === oIdx}
                            onChange={() => handleUpdateQuestion(q.id, "correctIndex", oIdx)}
                            className="w-4 h-4 text-blue-600 focus:ring-0 cursor-pointer"
                          />
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) => {
                              const nextOpts = [...q.options];
                              nextOpts[oIdx] = e.target.value;
                              handleUpdateQuestion(q.id, "options", nextOpts);
                            }}
                            className={`flex-1 px-3 py-1.5 rounded-xl border text-xs font-medium focus:outline-none ${
                              q.correctIndex === oIdx
                                ? "border-emerald-500/80 bg-emerald-50/30 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300 font-bold"
                                : "border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)]"
                            }`}
                            placeholder={`Option ${oIdx + 1}...`}
                          />
                          {q.correctIndex === oIdx && (
                            <span className="text-[10px] font-bold text-emerald-600 shrink-0">
                              ✓ Correct
                            </span>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Explanation */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                        Answer Explanation
                      </label>
                      <input
                        type="text"
                        value={q.explanation}
                        onChange={(e) => handleUpdateQuestion(q.id, "explanation", e.target.value)}
                        placeholder="Why is this answer correct? Shown during review..."
                        className="w-full px-3 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ================= ACCORDION: ADVANCED OPTIONS ================= */}
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] overflow-hidden shadow-xs">
            <button
              onClick={() => setShowAdvancedOptions(!showAdvancedOptions)}
              className="w-full p-4 sm:p-5 flex items-center justify-between text-left hover:bg-[var(--surface-soft)] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <span className="text-blue-600 dark:text-blue-400 text-base">⚙️</span>
                <div>
                  <h4 className="text-sm font-bold text-[var(--foreground)]">Advanced Options</h4>
                  <p className="text-xs text-slate-400">Configure additional settings for your quiz.</p>
                </div>
              </div>
              <span className="text-slate-400 text-sm font-bold">
                {showAdvancedOptions ? "▲" : "▼"}
              </span>
            </button>

            {showAdvancedOptions && (
              <div className="p-5 border-t border-[var(--border)] space-y-3 bg-[var(--surface-soft)]/40 text-xs">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shuffleQuestions}
                    onChange={(e) => setShuffleQuestions(e.target.checked)}
                    className="rounded text-blue-600 focus:ring-0"
                  />
                  <span className="font-semibold text-[var(--foreground)]">
                    Shuffle questions and option orders dynamically for each candidate
                  </span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={negativeMarking}
                    onChange={(e) => setNegativeMarking(e.target.checked)}
                    className="rounded text-blue-600 focus:ring-0"
                  />
                  <span className="font-semibold text-[var(--foreground)]">
                    Apply penalty for wrong answers (-25% negative marking)
                  </span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={instantFeedback}
                    onChange={(e) => setInstantFeedback(e.target.checked)}
                    className="rounded text-blue-600 focus:ring-0"
                  />
                  <span className="font-semibold text-[var(--foreground)]">
                    Provide instant feedback with architectural explanation after each question
                  </span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={awardCertificate}
                    onChange={(e) => setAwardCertificate(e.target.checked)}
                    className="rounded text-blue-600 focus:ring-0"
                  />
                  <span className="font-semibold text-[var(--foreground)]">
                    Award Astra XP & verifiable credential certificate upon passing score
                  </span>
                </label>
              </div>
            )}
          </div>

          {/* ================= BOTTOM ACTION BAR (MATCHING IMAGE 2) ================= */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
            <button
              onClick={handleReset}
              className="px-4 py-2 rounded-xl border border-[var(--border)] hover:border-slate-400 text-xs font-bold text-slate-600 dark:text-slate-300 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <span>↺</span> Reset
            </button>

            <div className="flex items-center gap-2.5">
              <button
                onClick={() => handleSaveQuiz(false)}
                className="px-4 py-2 rounded-xl border border-blue-500/40 text-blue-600 dark:text-blue-400 hover:bg-blue-500/10 text-xs font-bold transition-colors cursor-pointer"
              >
                Save Draft
              </button>

              <button
                onClick={() => handleSaveQuiz(true)}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                Save & Continue <span>→</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: TEMPLATES GALLERY ================= */}
      {activeTab === "templates" && (
        <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] space-y-4">
          <h3 className="text-base font-bold text-[var(--foreground)]">Pre-Built Arena Templates</h3>
          <p className="text-xs text-slate-400">Select any template to initialize your quiz questions.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                title: "Data Structures & Big-O Benchmark",
                desc: "30 algorithmic multiple-choice problems covering trees, heaps, graphs, and dynamic programming.",
                level: "Intermediate",
                qCount: 20
              },
              {
                title: "Autonomous Agents & LangGraph Deep Dive",
                desc: "Assess cyclic workflows, memory persistence, tool execution, and reflection loops.",
                level: "Architect",
                qCount: 15
              },
              {
                title: "Zero Trust Security & eBPF Networking",
                desc: "Test network packet filtering, mTLS handshakes, JWT cryptography, and RBAC.",
                level: "Advanced",
                qCount: 25
              }
            ].map((tpl, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] space-y-3">
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-500 uppercase">
                  {tpl.level}
                </span>
                <h4 className="text-sm font-bold text-[var(--foreground)]">{tpl.title}</h4>
                <p className="text-xs text-slate-500">{tpl.desc}</p>
                <button
                  onClick={() => {
                    setQuizTitle(tpl.title);
                    setActiveTab("create");
                    showToast(`Loaded ${tpl.title} template`);
                  }}
                  className="w-full py-1.5 rounded-lg bg-blue-600 text-white font-bold text-xs"
                >
                  Use Template →
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= TAB 3: MY QUIZZES ================= */}
      {activeTab === "my-quizzes" && (
        <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] space-y-4">
          <h3 className="text-base font-bold text-[var(--foreground)]">My Created Quizzes</h3>
          <div className="space-y-3">
            {quizzesList.map((qz) => (
              <div
                key={qz.id}
                className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-[var(--foreground)]">{qz.title}</h4>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                      {qz.isPublished ? "Active on Arena" : "Draft"}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--muted)]">
                    {qz.category} • {qz.difficulty} • {qz.questions.length} Questions • {qz.timeLimitMinutes} Mins
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setQuizTitle(qz.title);
                      setCategory(qz.category);
                      setQuestions(qz.questions);
                      setActiveTab("create");
                    }}
                    className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs font-bold"
                  >
                    Edit Quiz
                  </button>
                  <button
                    onClick={() => {
                      setQuizzesList(quizzesList.filter((item) => item.id !== qz.id));
                      showToast("Quiz removed");
                    }}
                    className="px-3 py-1.5 rounded-lg text-rose-500 text-xs font-bold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= TAB 4: RESULTS & ANALYTICS ================= */}
      {activeTab === "results" && (
        <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] space-y-4">
          <h3 className="text-base font-bold text-[var(--foreground)]">Candidate Performance & Benchmark Results</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)]">
              <span className="text-xs text-slate-400 font-bold">Total Attempts</span>
              <p className="text-2xl font-black text-[var(--foreground)] mt-1">1,420</p>
            </div>
            <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)]">
              <span className="text-xs text-slate-400 font-bold">Average Passing Rate</span>
              <p className="text-2xl font-black text-emerald-500 mt-1">78.5%</p>
            </div>
            <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-soft)]">
              <span className="text-xs text-slate-400 font-bold">Astra XP Awarded</span>
              <p className="text-2xl font-black text-amber-500 mt-1">184,500 XP</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
