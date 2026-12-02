import { useRef, useState } from "react";
import { useCourses, type Course, type Module, type Lesson } from "../context/CourseContext";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../theme";
import { astraApi } from "../../lib/api";

export type ContentBlockType =
  | "video"
  | "rich_text"
  | "image"
  | "diagram"
  | "code"
  | "callout"
  | "quiz"
  | "checklist"
  | "animation"
  | "resources";

export interface ContentBlock {
  id: string;
  type: ContentBlockType;
  title?: string;
  // video
  videoUrl?: string;
  videoDuration?: string;
  videoProvider?: "youtube" | "vimeo" | "mp4" | "stream";
  timestamps?: Array<{ time: string; label: string }>;
  transcript?: string;
  // rich_text
  content?: string;
  // image
  imageUrl?: string;
  imageCaption?: string;
  imageLayout?: "full" | "contained" | "side";
  // diagram
  diagramType?: "flowchart" | "architecture" | "sequence" | "state" | "pipeline";
  diagramCode?: string;
  // code
  codeLanguage?: string;
  codeSnippet?: string;
  codeOutput?: string;
  // callout
  calloutTone?: "tip" | "warning" | "info" | "success" | "protip";
  calloutMessage?: string;
  // quiz
  quizQuestion?: string;
  quizOptions?: string[];
  quizCorrectIndex?: number;
  quizExplanation?: string;
  quizPoints?: number;
  // checklist
  checklistItems?: Array<{ id: string; text: string; done?: boolean }>;
  // animation / embed
  embedUrl?: string;
  animationType?: "lottie" | "codepen" | "figma" | "interactive";
  // resources
  resourceFiles?: Array<{ name: string; url: string; size: string; type: string }>;
}

export interface StudioLesson {
  id: string;
  title: string;
  duration: string;
  format: "video" | "text" | "interactive" | "hybrid" | "quiz";
  freePreview?: boolean;
  blocks: ContentBlock[];
}

export interface StudioModule {
  id: string;
  title: string;
  summary?: string;
  duration: string;
  unlockMode?: "immediate" | "drip";
  lessons: StudioLesson[];
}

export interface CourseDraft {
  id: string;
  title: string;
  tagline: string;
  description: string;
  category: "ai" | "fullstack" | "security" | "devops" | "design";
  level: "Beginner" | "Intermediate" | "Advanced" | "All Levels";
  duration: string;
  accessTier: "free" | "pro" | "enterprise";
  language: string;
  hasCertificate: boolean;
  targetAudience: string;
  prerequisites: string[];
  learningOutcomes: string[];
  skills: string;
  bannerGradient: string;
  thumbnailUrl: string;
  modules: StudioModule[];
}

// =========================================================================
// PREDEFINED COURSE TEMPLATES (Pure Blueprints - Never Modified)
// =========================================================================
export interface CourseTemplateBlueprint {
  id: string;
  title: string;
  tagline: string;
  category: string;
  badge: "Beginner" | "Intermediate" | "Advanced";
  formatTag: string;
  icon: string;
  description: string;
  recommendedFor: string;
  duration: string;
  lessonsCount: number;
  thumbnailType: "programming" | "business" | "design" | "marketing" | "cloud" | "web" | "video" | "text" | "diagram";
  draft: CourseDraft;
}

const PREDEFINED_TEMPLATES: CourseTemplateBlueprint[] = [
  {
    id: "tpl-programming",
    title: "Programming Course",
    tagline: "Learn the fundamentals of programming with hands-on examples.",
    category: "Programming",
    badge: "Beginner",
    formatTag: "Hands-on Code & Logic",
    icon: "💻",
    description: "Learn the fundamentals of programming with hands-on examples.",
    recommendedFor: "Beginners entering computer science and software development.",
    duration: "2h",
    lessonsCount: 12,
    thumbnailType: "programming",
    draft: {
      id: "draft-prog",
      title: "Programming Fundamentals & Clean Code",
      tagline: "Learn the fundamentals of programming with hands-on examples.",
      description: "Master fundamental programming logic, variables, control flow, functions, and algorithmic data structures with live code environments.",
      category: "fullstack",
      level: "Beginner",
      duration: "2h",
      accessTier: "free",
      language: "English (US)",
      hasCertificate: true,
      targetAudience: "Beginner programmers, CS students, and career switchers",
      prerequisites: ["Basic computer literacy"],
      learningOutcomes: [
        "Understand variables, memory allocation, and data types",
        "Write clean, reusable functions with proper parameters",
        "Apply loops, conditionals, and error handling safely",
      ],
      skills: "Programming, Logic, Data Types, Control Flow, Functions",
      bannerGradient: "linear-gradient(135deg, #2563eb 0%, #38bdf8 100%)",
      thumbnailUrl: "",
      modules: [
        {
          id: "mod-p1",
          title: "Module 1: Getting Started & Syntax Basics",
          duration: "40 min",
          unlockMode: "immediate",
          lessons: [
            {
              id: "les-p1-1",
              title: "Lesson 1: Introduction to Code Execution & Runtimes",
              duration: "10 min",
              format: "text",
              freePreview: true,
              blocks: [
                {
                  id: "blk-p1",
                  type: "rich_text",
                  title: "How Code Executes",
                  content: "Every programming language translates high-level human-readable syntax into machine instructions executed by the CPU.",
                },
              ],
            },
            {
              id: "les-p1-2",
              title: "Lesson 2: Variables, Constants & Primitive Types",
              duration: "10 min",
              format: "interactive",
              freePreview: true,
              blocks: [
                {
                  id: "blk-p2",
                  type: "code",
                  title: "Variable Declaration",
                  codeLanguage: "typescript",
                  codeSnippet: "let userName = 'Alex';\nconst maxAttempts = 3;\nconsole.log(`User: ${userName}, Limit: ${maxAttempts}`);",
                  codeOutput: "User: Alex, Limit: 3",
                },
              ],
            },
            {
              id: "les-p1-3",
              title: "Lesson 3: String Formatting & Number Operations",
              duration: "10 min",
              format: "text",
              blocks: [{ id: "blk-p3", type: "rich_text", content: "Explore arithmetic operations and string interpolations." }],
            },
            {
              id: "les-p1-4",
              title: "Lesson 4: Knowledge Checkpoint: Types & Variables",
              duration: "10 min",
              format: "quiz",
              blocks: [
                {
                  id: "blk-p4",
                  type: "quiz",
                  quizQuestion: "Which keyword prevents reassigning a variable binding?",
                  quizOptions: ["const", "let", "var", "static"],
                  quizCorrectIndex: 0,
                  quizExplanation: "const declares an immutable reference binding.",
                },
              ],
            },
          ],
        },
        {
          id: "mod-p2",
          title: "Module 2: Functions, Scope & Control Flow",
          duration: "40 min",
          unlockMode: "immediate",
          lessons: [
            { id: "les-p2-1", title: "Lesson 5: Conditionals & Boolean Branching", duration: "10 min", format: "text", blocks: [] },
            { id: "les-p2-2", title: "Lesson 6: For & While Loops in Action", duration: "10 min", format: "interactive", blocks: [] },
            { id: "les-p2-3", title: "Lesson 7: Defining Pure Functions", duration: "10 min", format: "text", blocks: [] },
            { id: "les-p2-4", title: "Lesson 8: Scope, Closures & Lifetime", duration: "10 min", format: "quiz", blocks: [] },
          ],
        },
        {
          id: "mod-p3",
          title: "Module 3: Data Structures & Problem Solving",
          duration: "40 min",
          unlockMode: "immediate",
          lessons: [
            { id: "les-p3-1", title: "Lesson 9: Working with Arrays & Lists", duration: "10 min", format: "interactive", blocks: [] },
            { id: "les-p3-2", title: "Lesson 10: Hash Maps & Key-Value Pairs", duration: "10 min", format: "text", blocks: [] },
            { id: "les-p3-3", title: "Lesson 11: Algorithmic Thinking & Debugging", duration: "10 min", format: "interactive", blocks: [] },
            { id: "les-p3-4", title: "Lesson 12: Final Capstone Project Challenge", duration: "10 min", format: "quiz", blocks: [] },
          ],
        },
      ],
    },
  },
  {
    id: "tpl-business",
    title: "Business & Analytics",
    tagline: "Build essential business and analytics skills with real-world examples.",
    category: "Business",
    badge: "Intermediate",
    formatTag: "Data & Business Metrics",
    icon: "📈",
    description: "Build essential business and analytics skills with real-world examples.",
    recommendedFor: "Product managers, business analysts, and data-driven decision makers.",
    duration: "3h",
    lessonsCount: 15,
    thumbnailType: "business",
    draft: {
      id: "draft-biz",
      title: "Business Analytics, KPIs & Data-Driven Strategy",
      tagline: "Build essential business and analytics skills with real-world examples.",
      description: "Learn modern quantitative business modeling, SaaS unit economics, cohort retention, and executive dashboard communication.",
      category: "design",
      level: "Intermediate",
      duration: "3h",
      accessTier: "pro",
      language: "English (US)",
      hasCertificate: true,
      targetAudience: "Analysts, PMs, and founders seeking data-driven decision frameworks",
      prerequisites: ["Basic spreadsheet knowledge"],
      learningOutcomes: [
        "Calculate and interpret CAC, LTV, churn rate, and net revenue retention",
        "Build executive KPI dashboards and cohort retention heatmaps",
        "Translate raw metrics into strategic product roadmaps",
      ],
      skills: "Business Analytics, KPIs, SaaS Economics, Cohorts, SQL",
      bannerGradient: "linear-gradient(135deg, #059669 0%, #0284c7 100%)",
      thumbnailUrl: "",
      modules: [
        {
          id: "mod-b1",
          title: "Module 1: SaaS Unit Economics & Revenue Drivers",
          duration: "1 Hour",
          unlockMode: "immediate",
          lessons: [
            { id: "les-b1-1", title: "Lesson 1: Anatomy of LTV vs CAC Ratios", duration: "12 min", format: "text", blocks: [] },
            { id: "les-b1-2", title: "Lesson 2: Payback Periods & Capital Efficiency", duration: "12 min", format: "text", blocks: [] },
            { id: "les-b1-3", title: "Lesson 3: Gross Margin & Operating Leverage", duration: "12 min", format: "text", blocks: [] },
            { id: "les-b1-4", title: "Lesson 4: Churn Mechanics: Logo vs Revenue Churn", duration: "12 min", format: "text", blocks: [] },
            { id: "les-b1-5", title: "Lesson 5: Unit Economics Checkpoint Quiz", duration: "12 min", format: "quiz", blocks: [] },
          ],
        },
        {
          id: "mod-b2",
          title: "Module 2: Customer Retention & Cohort Analysis",
          duration: "1 Hour",
          unlockMode: "immediate",
          lessons: [
            { id: "les-b2-1", title: "Lesson 6: Constructing Retention Curves", duration: "12 min", format: "text", blocks: [] },
            { id: "les-b2-2", title: "Lesson 7: Cohort Heatmaps & Identifying Leaky Buckets", duration: "12 min", format: "text", blocks: [] },
            { id: "les-b2-3", title: "Lesson 8: Net Revenue Retention (NRR) & Expansion Loops", duration: "12 min", format: "text", blocks: [] },
            { id: "les-b2-4", title: "Lesson 9: Product Adoption Flywheels", duration: "12 min", format: "text", blocks: [] },
            { id: "les-b2-5", title: "Lesson 10: Cohort Retention Case Study", duration: "12 min", format: "interactive", blocks: [] },
          ],
        },
        {
          id: "mod-b3",
          title: "Module 3: Executive Reporting & Growth Strategy",
          duration: "1 Hour",
          unlockMode: "immediate",
          lessons: [
            { id: "les-b3-1", title: "Lesson 11: Designing High-Impact Executive Dashboards", duration: "12 min", format: "text", blocks: [] },
            { id: "les-b3-2", title: "Lesson 12: A/B Testing Significance & Power Analysis", duration: "12 min", format: "text", blocks: [] },
            { id: "les-b3-3", title: "Lesson 13: Financial Forecasting Models", duration: "12 min", format: "text", blocks: [] },
            { id: "les-b3-4", title: "Lesson 14: Data-Driven Resource Allocation", duration: "12 min", format: "text", blocks: [] },
            { id: "les-b3-5", title: "Lesson 15: Final Strategic Business Review", duration: "12 min", format: "quiz", blocks: [] },
          ],
        },
      ],
    },
  },
  {
    id: "tpl-design",
    title: "Design Fundamentals",
    tagline: "Explore design principles and create stunning visuals.",
    category: "Design",
    badge: "Beginner",
    formatTag: "UI/UX & Visual Systems",
    icon: "🎨",
    description: "Explore design principles and create stunning visuals.",
    recommendedFor: "UI/UX designers, front-end engineers, and product creators.",
    duration: "2h",
    lessonsCount: 10,
    thumbnailType: "design",
    draft: {
      id: "draft-design",
      title: "Design Fundamentals: Layout, Typography & Color Systems",
      tagline: "Explore design principles and create stunning visuals.",
      description: "Master typography scales, color contrast, 8pt spacing grids, and component tokens to craft accessible, beautiful interfaces.",
      category: "design",
      level: "Beginner",
      duration: "2h",
      accessTier: "free",
      language: "English (US)",
      hasCertificate: true,
      targetAudience: "UI/UX designers, developers, and visual creators",
      prerequisites: ["None, beginner friendly"],
      learningOutcomes: [
        "Apply the 8pt spatial grid system consistently",
        "Establish high-contrast WCAG AAA accessible color palettes",
        "Design cohesive modular design system tokens",
      ],
      skills: "UI/UX, Typography, Color Theory, Layout, Figma, Tokens",
      bannerGradient: "linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)",
      thumbnailUrl: "",
      modules: [
        {
          id: "mod-d1",
          title: "Module 1: Spatial Grid, Spacing & Layout Hierarchy",
          duration: "1 Hour",
          unlockMode: "immediate",
          lessons: [
            { id: "les-d1-1", title: "Lesson 1: The 8-Point Spatial Grid Rule", duration: "12 min", format: "text", blocks: [] },
            { id: "les-d1-2", title: "Lesson 2: Visual Weight & Gestalt Principles", duration: "12 min", format: "text", blocks: [] },
            { id: "les-d1-3", title: "Lesson 3: Micro & Macro White Space", duration: "12 min", format: "text", blocks: [] },
            { id: "les-d1-4", title: "Lesson 4: Card & Container Composition", duration: "12 min", format: "text", blocks: [] },
            { id: "les-d1-5", title: "Lesson 5: Layout Critique & Checkpoint", duration: "12 min", format: "quiz", blocks: [] },
          ],
        },
        {
          id: "mod-d2",
          title: "Module 2: Color Systems, Typography & Component Tokens",
          duration: "1 Hour",
          unlockMode: "immediate",
          lessons: [
            { id: "les-d2-1", title: "Lesson 6: Harmonic Color Palettes & HSL Scales", duration: "12 min", format: "text", blocks: [] },
            { id: "les-d2-2", title: "Lesson 7: WCAG 2.2 Contrast & Accessibility Standards", duration: "12 min", format: "text", blocks: [] },
            { id: "les-d2-3", title: "Lesson 8: Modular Typographic Scales & Line Heights", duration: "12 min", format: "text", blocks: [] },
            { id: "les-d2-4", title: "Lesson 9: Designing Button & Form Component States", duration: "12 min", format: "text", blocks: [] },
            { id: "les-d2-5", title: "Lesson 10: Capstone Design System Showcase", duration: "12 min", format: "interactive", blocks: [] },
          ],
        },
      ],
    },
  },
  {
    id: "tpl-marketing",
    title: "Digital Marketing",
    tagline: "Master digital marketing strategies for modern businesses.",
    category: "Marketing",
    badge: "Intermediate",
    formatTag: "Growth & Campaign Playbooks",
    icon: "📣",
    description: "Master digital marketing strategies for modern businesses.",
    recommendedFor: "Growth marketers, startup founders, and brand builders.",
    duration: "3h",
    lessonsCount: 14,
    thumbnailType: "marketing",
    draft: {
      id: "draft-marketing",
      title: "Digital Marketing: Modern Funnels & Organic Growth",
      tagline: "Master digital marketing strategies for modern businesses.",
      description: "End-to-end modern growth strategies: search engine optimization, content attribution funnels, paid performance marketing, and conversion optimization.",
      category: "ai",
      level: "Intermediate",
      duration: "3h",
      accessTier: "pro",
      language: "English (US)",
      hasCertificate: true,
      targetAudience: "Marketing managers, startup operators, and growth practitioners",
      prerequisites: ["Basic understanding of web analytics"],
      learningOutcomes: [
        "Architect multi-touch customer acquisition funnels",
        "Execute data-backed A/B conversion experiments",
        "Measure return on ad spend (ROAS) across paid channels",
      ],
      skills: "Digital Marketing, SEO, Funnel Optimization, Ads, Attribution",
      bannerGradient: "linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)",
      thumbnailUrl: "",
      modules: [
        {
          id: "mod-m1",
          title: "Module 1: Audience Positioning & Channel Strategy",
          duration: "1 Hour",
          unlockMode: "immediate",
          lessons: [
            { id: "les-m1-1", title: "Lesson 1: Defining Buyer Personas & Value Hooks", duration: "12 min", format: "text", blocks: [] },
            { id: "les-m1-2", title: "Lesson 2: Channel Fit: Organic vs Paid vs Referral", duration: "12 min", format: "text", blocks: [] },
            { id: "les-m1-3", title: "Lesson 3: The Pirate Funnel: AARRR Framework", duration: "12 min", format: "text", blocks: [] },
            { id: "les-m1-4", title: "Lesson 4: Crafting Compelling Landing Page Copy", duration: "12 min", format: "text", blocks: [] },
            { id: "les-m1-5", title: "Lesson 5: Channel Strategy Checkpoint", duration: "12 min", format: "quiz", blocks: [] },
          ],
        },
        {
          id: "mod-m2",
          title: "Module 2: Content Engines, SEO & Organic Reach",
          duration: "1 Hour",
          unlockMode: "immediate",
          lessons: [
            { id: "les-m2-1", title: "Lesson 6: Programmatic SEO & Keyword Clusters", duration: "12 min", format: "text", blocks: [] },
            { id: "les-m2-2", title: "Lesson 7: High-Converting Lead Magnets", duration: "12 min", format: "text", blocks: [] },
            { id: "les-m2-3", title: "Lesson 8: Automated Email Drip Sequences", duration: "12 min", format: "text", blocks: [] },
            { id: "les-m2-4", title: "Lesson 9: Distribution Multipliers on Social Channels", duration: "12 min", format: "text", blocks: [] },
            { id: "les-m2-5", title: "Lesson 10: Organic Reach Experimentation Lab", duration: "12 min", format: "interactive", blocks: [] },
          ],
        },
        {
          id: "mod-m3",
          title: "Module 3: Paid Ads, Retargeting & Attribution",
          duration: "1 Hour",
          unlockMode: "immediate",
          lessons: [
            { id: "les-m3-1", title: "Lesson 11: Structuring High-ROAS Paid Ad Campaigns", duration: "15 min", format: "text", blocks: [] },
            { id: "les-m3-2", title: "Lesson 12: Dynamic Pixel Retargeting", duration: "15 min", format: "text", blocks: [] },
            { id: "les-m3-3", title: "Lesson 13: Attribution Modeling: First vs Last vs Linear", duration: "15 min", format: "text", blocks: [] },
            { id: "les-m3-4", title: "Lesson 14: Final Growth Marketing Capstone Audit", duration: "15 min", format: "quiz", blocks: [] },
          ],
        },
      ],
    },
  },
  {
    id: "tpl-cloud",
    title: "Cloud Computing",
    tagline: "Dive into cloud technologies and deployment.",
    category: "Technology",
    badge: "Advanced",
    formatTag: "Cloud Infrastructure & SRE",
    icon: "☁️",
    description: "Dive into cloud technologies and deployment.",
    recommendedFor: "DevOps practitioners, cloud architects, and site reliability engineers.",
    duration: "4h",
    lessonsCount: 18,
    thumbnailType: "cloud",
    draft: {
      id: "draft-cloud",
      title: "Cloud Computing, Containers & High Availability",
      tagline: "Dive into cloud technologies and deployment.",
      description: "Architect high-availability cloud solutions, multi-region deployments, container orchestration with Kubernetes, and automated CI/CD.",
      category: "devops",
      level: "Advanced",
      duration: "4h",
      accessTier: "enterprise",
      language: "English (US)",
      hasCertificate: true,
      targetAudience: "DevOps engineers, cloud architects, and systems engineers",
      prerequisites: ["Linux CLI basics", "Understanding of networking protocols"],
      learningOutcomes: [
        "Deploy distributed microservices across Kubernetes clusters",
        "Configure VPC peering, ingress controllers, and IAM security",
        "Implement infrastructure as code with Terraform and GitOps",
      ],
      skills: "Cloud, AWS, Kubernetes, Terraform, Docker, SRE",
      bannerGradient: "linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)",
      thumbnailUrl: "",
      modules: [
        {
          id: "mod-c1",
          title: "Module 1: Cloud Foundations & Containerization",
          duration: "1 Hour",
          unlockMode: "immediate",
          lessons: [
            { id: "les-c1-1", title: "Lesson 1: Virtualization vs Container Runtimes", duration: "12 min", format: "text", blocks: [] },
            { id: "les-c1-2", title: "Lesson 2: Multi-Stage Dockerfile Optimization", duration: "12 min", format: "interactive", blocks: [] },
            { id: "les-c1-3", title: "Lesson 3: Container Networking & Storage Mounts", duration: "12 min", format: "text", blocks: [] },
            { id: "les-c1-4", title: "Lesson 4: Cloud VPC, Subnets & NAT Gateways", duration: "12 min", format: "text", blocks: [] },
            { id: "les-c1-5", title: "Lesson 5: Container Security Checkpoint", duration: "12 min", format: "quiz", blocks: [] },
          ],
        },
        {
          id: "mod-c2",
          title: "Module 2: Kubernetes Cluster Architecture & Scheduling",
          duration: "1 Hour",
          unlockMode: "immediate",
          lessons: [
            { id: "les-c2-1", title: "Lesson 6: Control Plane, etcd & Kubelet Interaction", duration: "12 min", format: "text", blocks: [] },
            { id: "les-c2-2", title: "Lesson 7: Pods, Deployments & ReplicaSets", duration: "12 min", format: "interactive", blocks: [] },
            { id: "les-c2-3", title: "Lesson 8: ClusterIP, NodePort & Ingress NGINX", duration: "12 min", format: "text", blocks: [] },
            { id: "les-c2-4", title: "Lesson 9: ConfigMaps, Secrets & RBAC Policies", duration: "12 min", format: "text", blocks: [] },
            { id: "les-c2-5", title: "Lesson 10: Kubernetes Deployment Exercise", duration: "12 min", format: "quiz", blocks: [] },
          ],
        },
        {
          id: "mod-c3",
          title: "Module 3: Infrastructure as Code & Automated Pipelines",
          duration: "1 Hour",
          unlockMode: "immediate",
          lessons: [
            { id: "les-c3-1", title: "Lesson 11: Declarative Terraform State & Modules", duration: "15 min", format: "text", blocks: [] },
            { id: "les-c3-2", title: "Lesson 12: Automated GitOps with ArgoCD", duration: "15 min", format: "text", blocks: [] },
            { id: "les-c3-3", title: "Lesson 13: Zero-Downtime Blue/Green Deployments", duration: "15 min", format: "text", blocks: [] },
            { id: "les-c3-4", title: "Lesson 14: Automated Rollback Strategies", duration: "15 min", format: "quiz", blocks: [] },
          ],
        },
        {
          id: "mod-c4",
          title: "Module 4: Observability, Metrics & Disaster Recovery",
          duration: "1 Hour",
          unlockMode: "immediate",
          lessons: [
            { id: "les-c4-1", title: "Lesson 15: Prometheus Metrics & Grafana Dashboards", duration: "15 min", format: "text", blocks: [] },
            { id: "les-c4-2", title: "Lesson 16: Distributed Tracing with OpenTelemetry", duration: "15 min", format: "text", blocks: [] },
            { id: "les-c4-3", title: "Lesson 17: Multi-Region Failover Architecture", duration: "15 min", format: "text", blocks: [] },
            { id: "les-c4-4", title: "Lesson 18: Final Cloud Architect Evaluation", duration: "15 min", format: "quiz", blocks: [] },
          ],
        },
      ],
    },
  },
  {
    id: "tpl-web",
    title: "Web Development",
    tagline: "Learn to build modern web applications.",
    category: "Programming",
    badge: "Beginner",
    formatTag: "Modern Full-Stack Web",
    icon: "🌐",
    description: "Learn to build modern web applications.",
    recommendedFor: "Web developers, full-stack learners, and modern front-end builders.",
    duration: "3h",
    lessonsCount: 16,
    thumbnailType: "web",
    draft: {
      id: "draft-web",
      title: "Web Development: Modern Full-Stack Web Apps",
      tagline: "Learn to build modern web applications.",
      description: "Build full-stack responsive web applications using React 19, TypeScript, Server Actions, modern CSS Grid, and REST APIs.",
      category: "fullstack",
      level: "Beginner",
      duration: "3h",
      accessTier: "free",
      language: "English (US)",
      hasCertificate: true,
      targetAudience: "Aspiring web developers and software engineering students",
      prerequisites: ["Basic computer literacy"],
      learningOutcomes: [
        "Construct responsive user interfaces with semantic HTML & CSS",
        "Master React 19 state, hooks, and component composition",
        "Integrate client applications with RESTful backend endpoints",
      ],
      skills: "HTML5, CSS3, JavaScript, React 19, TypeScript, Web APIs",
      bannerGradient: "linear-gradient(135deg, #0284c7 0%, #2563eb 100%)",
      thumbnailUrl: "",
      modules: [
        {
          id: "mod-w1",
          title: "Module 1: Web Foundations: HTML5, CSS Grid & Flexbox",
          duration: "1 Hour",
          unlockMode: "immediate",
          lessons: [
            { id: "les-w1-1", title: "Lesson 1: Semantic HTML5 Elements & Accessibility", duration: "12 min", format: "text", blocks: [] },
            { id: "les-w1-2", title: "Lesson 2: Flexbox Layout Systems & Alignment", duration: "12 min", format: "interactive", blocks: [] },
            { id: "les-w1-3", title: "Lesson 3: Responsive 12-Column CSS Grid", duration: "12 min", format: "text", blocks: [] },
            { id: "les-w1-4", title: "Lesson 4: Mobile-First Media Queries & Breakpoints", duration: "12 min", format: "text", blocks: [] },
            { id: "les-w1-5", title: "Lesson 5: CSS Architecture Checkpoint", duration: "12 min", format: "quiz", blocks: [] },
          ],
        },
        {
          id: "mod-w2",
          title: "Module 2: JavaScript ES6+ & Interactive DOM",
          duration: "1 Hour",
          unlockMode: "immediate",
          lessons: [
            { id: "les-w2-1", title: "Lesson 6: Modern Arrow Functions, Destructuring & Spread", duration: "12 min", format: "text", blocks: [] },
            { id: "les-w2-2", title: "Lesson 7: Event Listeners, Bubbling & Delegation", duration: "12 min", format: "interactive", blocks: [] },
            { id: "les-w2-3", title: "Lesson 8: Fetch API, Async/Await & JSON Handling", duration: "12 min", format: "text", blocks: [] },
            { id: "les-w2-4", title: "Lesson 9: LocalStorage & Client State Persistence", duration: "12 min", format: "text", blocks: [] },
            { id: "les-w2-5", title: "Lesson 10: JavaScript DOM Lab Challenge", duration: "12 min", format: "quiz", blocks: [] },
          ],
        },
        {
          id: "mod-w3",
          title: "Module 3: React 19 Components, State & Server Actions",
          duration: "1 Hour",
          unlockMode: "immediate",
          lessons: [
            { id: "les-w3-1", title: "Lesson 11: JSX Architecture & Component Trees", duration: "10 min", format: "text", blocks: [] },
            { id: "les-w3-2", title: "Lesson 12: useState, useEffect & Custom Hooks", duration: "10 min", format: "interactive", blocks: [] },
            { id: "les-w3-3", title: "Lesson 13: React 19 Server Components vs Client Components", duration: "10 min", format: "text", blocks: [] },
            { id: "les-w3-4", title: "Lesson 14: Server Actions & Zero-Bundle Data Fetching", duration: "10 min", format: "text", blocks: [] },
            { id: "les-w3-5", title: "Lesson 15: Optimistic UI Updates & Error Boundaries", duration: "10 min", format: "interactive", blocks: [] },
            { id: "les-w3-6", title: "Lesson 16: Complete Web Application Capstone", duration: "10 min", format: "quiz", blocks: [] },
          ],
        },
      ],
    },
  },
  {
    id: "tpl-video-masterclass",
    title: "Pure Video Masterclass Blueprint",
    tagline: "Lecture walkthroughs with chapter timestamps, video transcripts, and slide downloads",
    category: "Others",
    badge: "Intermediate",
    formatTag: "100% Video Lectures",
    icon: "🎥",
    description: "Designed specifically for video creators with high-definition chapters and slide downloads.",
    recommendedFor: "Video instructors, keynote presenters, screencast tutorials",
    duration: "12h",
    lessonsCount: 12,
    thumbnailType: "video",
    draft: {
      id: "draft-video",
      title: "Full-Stack Distributed Systems with Go & gRPC",
      tagline: "High-definition video lectures exploring microservice streaming and Protobufs",
      description: "Master distributed systems architecture through guided video lectures, architectural walkthroughs, and code screencasts.",
      category: "fullstack",
      level: "Intermediate",
      duration: "12 Hours",
      accessTier: "pro",
      language: "English (US)",
      hasCertificate: true,
      targetAudience: "Backend developers, DevOps engineers, and distributed systems architects",
      prerequisites: ["Basic Golang syntax", "Understanding of HTTP/REST APIs"],
      learningOutcomes: [
        "Design sub-millisecond gRPC streaming services",
        "Generate cross-language code with Protocol Buffers v3",
        "Implement mutual TLS (mTLS) zero-trust microservice auth",
      ],
      skills: "Go, gRPC, Protobuf, Docker, Distributed Systems",
      bannerGradient: "linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)",
      thumbnailUrl: "",
      modules: [
        {
          id: "mod-v1",
          title: "Module 1: High-Performance Networking & Binary Protocols",
          summary: "Explore HTTP/2 multiplexing, binary framing, and gRPC wire protocols.",
          duration: "3.5 Hours",
          unlockMode: "immediate",
          lessons: [
            {
              id: "les-v1-1",
              title: "Lecture 1: The Anatomy of gRPC & Protocol Buffers",
              duration: "25 min",
              format: "video",
              freePreview: true,
              blocks: [
                {
                  id: "blk-v1",
                  type: "video",
                  title: "Anatomy of gRPC & Protocol Buffers Walkthrough",
                  videoUrl: "https://www.youtube-nocookie.com/embed/aircAruvnKk",
                  videoDuration: "25:00",
                  videoProvider: "youtube",
                  timestamps: [
                    { time: "00:00", label: "Protocol Buffers vs REST JSON Benchmarks" },
                    { time: "07:15", label: "HTTP/2 Multiplexing & Connection Pooling" },
                    { time: "16:40", label: "Proto3 Code Generation Deep Dive" },
                  ],
                },
                {
                  id: "blk-v2",
                  type: "callout",
                  calloutTone: "protip",
                  title: "Key Takeaway",
                  calloutMessage: "Binary protobuf serialization achieves 7-10x throughput improvements over JSON strings by eliminating UTF-8 parsing overhead.",
                },
                {
                  id: "blk-v3",
                  type: "resources",
                  title: "Lecture Reference Assets",
                  resourceFiles: [
                    { name: "gRPC_Architecture_Slides.pdf", url: "#", size: "3.4 MB", type: "PDF" },
                    { name: "starter-grpc-proto-repo.zip", url: "#", size: "1.2 MB", type: "ZIP" },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  },
  {
    id: "tpl-text-reading",
    title: "Text & Illustrated Deep-Dive Guide",
    tagline: "Rich reading format with inline diagrams, formulas, callouts, and summary notes",
    category: "Technology",
    badge: "Intermediate",
    formatTag: "100% Reading / Documentation",
    icon: "📖",
    description: "No video required. Optimized for deep technical reading, system documentation, step-by-step illustrations, and architectural essays.",
    recommendedFor: "Technical writers, documentation guides, conceptual CS theory, self-paced reading",
    duration: "8.5h",
    lessonsCount: 10,
    thumbnailType: "text",
    draft: {
      id: "draft-text",
      title: "Foundations of Vector Search & Dense Embeddings",
      tagline: "A comprehensive reading textbook on HNSW indexing, Cosine similarity, and RAG",
      description: "An illustrated, in-depth text guide covering vector mathematics, similarity metrics, and high-scale semantic retrieval.",
      category: "ai",
      level: "Intermediate",
      duration: "8.5 Hours",
      accessTier: "free",
      language: "English (US)",
      hasCertificate: true,
      targetAudience: "AI engineers, data scientists, and backend developers building search engines",
      prerequisites: ["Basic linear algebra", "Familiarity with Python vectors"],
      learningOutcomes: [
        "Master Hierarchical Navigable Small World (HNSW) graph theory",
        "Evaluate Cosine Distance vs Dot Product vs Euclidean L2",
        "Implement hybrid BM25 and dense vector reranking pipelines",
      ],
      skills: "Vector Search, HNSW, Python, RAG, Embeddings, AI",
      bannerGradient: "linear-gradient(135deg, #10b981 0%, #0284c7 100%)",
      thumbnailUrl: "",
      modules: [
        {
          id: "mod-t1",
          title: "Module 1: The Geometry of Semantic Vector Spaces",
          summary: "Learn how transformer neural networks project text into high-dimensional geometric spaces.",
          duration: "2.5 Hours",
          unlockMode: "immediate",
          lessons: [
            {
              id: "les-t1-1",
              title: "Chapter 1: Dense Vectors & High-Dimensional Distance Metrics",
              duration: "20 min",
              format: "text",
              freePreview: true,
              blocks: [
                {
                  id: "blk-t1",
                  type: "rich_text",
                  title: "High-Dimensional Vector Spaces",
                  content:
                    "Vector embeddings represent unstructured content (documents, audio, images) as dense numerical arrays in a shared multidimensional vector space.\n\nUnlike traditional keyword search which matches exact tokens (e.g. TF-IDF or BM25), semantic vector search identifies conceptual similarity even when zero vocabulary terms overlap.",
                },
                {
                  id: "blk-t2",
                  type: "image",
                  title: "Vector Clustering Visualization",
                  imageUrl: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&auto=format&fit=crop&q=80",
                  imageCaption: "Figure 1: 1536-dimensional embedding clusters projected onto a 2D t-SNE manifold.",
                  imageLayout: "contained",
                },
                {
                  id: "blk-t3",
                  type: "callout",
                  calloutTone: "tip",
                  title: "Mathematical Pro-Tip",
                  calloutMessage:
                    "When embeddings are normalized to unit length (|v| = 1), Cosine Similarity is mathematically identical to the Dot Product, drastically accelerating SIMD hardware compute.",
                },
                {
                  id: "blk-t4",
                  type: "rich_text",
                  title: "Vector Distance Calculations",
                  content:
                    "1. Euclidean (L2) Distance: Measures the geometric length between two vector coordinates.\n2. Cosine Similarity: Measures the angular alignment between two directions regardless of magnitude.\n3. Dot Product: Magnifies matches with larger weights, ideal for non-normalized recommendation systems.",
                },
              ],
            },
          ],
        },
      ],
    },
  },
  {
    id: "tpl-diagram-architecture",
    title: "System Architecture & Flowchart Blueprint",
    tagline: "Interactive architectural flowcharts, microservice topologies, and design checklists",
    category: "Technology",
    badge: "Advanced",
    formatTag: "Flowchart & System Design",
    icon: "📊",
    description: "Built for system architects. Combines interactive SVG flowcharts, data pipelines, trade-off analysis callouts, and design checklists.",
    recommendedFor: "System architects, cloud engineers, DevOps practitioners, high-level design",
    duration: "10h",
    lessonsCount: 14,
    thumbnailType: "diagram",
    draft: {
      id: "draft-diagram",
      title: "Resilient Cloud Architecture & Disaster Recovery",
      tagline: "Master multi-region failover, event streaming topologies, and resilient microservices",
      description: "Visual, architecture-first curriculum walking through real-world system designs, edge routing, and fault-tolerant cloud infrastructure.",
      category: "devops",
      level: "Advanced",
      duration: "10 Hours",
      accessTier: "pro",
      language: "English (US)",
      hasCertificate: true,
      targetAudience: "Staff software engineers, cloud architects, and tech leads",
      prerequisites: ["Distributed systems fundamentals", "Docker and Kubernetes familiarity"],
      learningOutcomes: [
        "Design zero-data-loss multi-region active-active architectures",
        "Configure Kafka partitioning for ordered distributed event streaming",
        "Prevent cascading failures using circuit breakers and bulkhead pools",
      ],
      skills: "Cloud Architecture, Flowcharts, Kafka, Kubernetes, AWS, High Availability",
      bannerGradient: "linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)",
      thumbnailUrl: "",
      modules: [
        {
          id: "mod-d1",
          title: "Module 1: Edge Ingress & Microservice Routing Topologies",
          summary: "Design resilient entry gateways, rate limiters, and distributed service meshes.",
          duration: "3.0 Hours",
          unlockMode: "immediate",
          lessons: [
            {
              id: "les-d1-1",
              title: "Topology: Global Edge Ingress to Microservice Cluster",
              duration: "25 min",
              format: "interactive",
              freePreview: true,
              blocks: [
                {
                  id: "blk-d1",
                  type: "diagram",
                  title: "Global Ingress & Service Mesh Flowchart",
                  diagramType: "architecture",
                  diagramCode:
                    "[Global DNS / Cloudflare Edge] -> [API Gateway & Auth Proxy]\n[API Gateway & Auth Proxy] -> [Microservice Mesh Cluster]\n[Microservice Mesh Cluster] -> [Persistent Kafka Event Log]\n[Persistent Kafka Event Log] -> [Distributed Postgres Cluster]",
                },
                {
                  id: "blk-d2",
                  type: "callout",
                  calloutTone: "warning",
                  title: "Circuit Breaker Protection",
                  calloutMessage:
                    "Always configure timeout budgets and jittered exponential backoffs. Synchronous retry storms without backoffs will immediately crash upstream services.",
                },
                {
                  id: "blk-d3",
                  type: "checklist",
                  title: "Production Readiness Architecture Checklist",
                  checklistItems: [
                    { id: "chk-1", text: "Global health checks configured with 10-second heartbeat ping", done: true },
                    { id: "chk-2", text: "Rate limiting thresholds tuned per authenticated tenant token", done: true },
                    { id: "chk-3", text: "Read replicas configured with asynchronous logical replication", done: false },
                    { id: "chk-4", text: "Distributed OpenTelemetry tracing headers propagated across RPC calls", done: false },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  },
  {
    id: "tpl-code-lab",
    title: "Interactive Hands-On Code Lab Blueprint",
    tagline: "Live code snippets, expected terminal outputs, unit test exercises, and syntax runners",
    category: "Programming",
    badge: "Intermediate",
    formatTag: "Executable Code & Labs",
    icon: "💻",
    description: "Hands-on programming curriculum. Provides syntax-highlighted code blocks, terminal outputs, and quiz verification.",
    recommendedFor: "Coding bootcamps, language tutorials, backend labs, algorithmic problem solving",
    duration: "14h",
    lessonsCount: 16,
    thumbnailType: "programming",
    draft: {
      id: "draft-code",
      title: "Rust for High-Performance Systems Engineering",
      tagline: "Write memory-safe, fearless concurrent programs without a garbage collector",
      description: "Hands-on coding masterclass focusing on ownership, borrowing, lifetime annotations, and zero-cost abstractions in Rust.",
      category: "fullstack",
      level: "Intermediate",
      duration: "14 Hours",
      accessTier: "pro",
      language: "English (US)",
      hasCertificate: true,
      targetAudience: "C++, Go, and TypeScript developers migrating to high-performance systems Rust",
      prerequisites: ["Comfort with command-line tools", "Understanding of pointers and memory"],
      learningOutcomes: [
        "Master the borrow checker and eliminate data races at compile time",
        "Write custom zero-allocation iterators and thread pools",
        "Build a multi-threaded TCP web server using Tokio async runtimes",
      ],
      skills: "Rust, Systems Programming, Concurrency, Memory Safety, Tokio",
      bannerGradient: "linear-gradient(135deg, #f97316 0%, #dc2626 100%)",
      thumbnailUrl: "",
      modules: [
        {
          id: "mod-c1",
          title: "Module 1: Ownership, Borrowing & Memory Lifetimes",
          summary: "Learn how the Rust compiler guarantees memory safety without garbage collection.",
          duration: "4.0 Hours",
          unlockMode: "immediate",
          lessons: [
            {
              id: "les-c1-1",
              title: "Lab: Implementing Safe Concurrent Ring Buffers",
              duration: "30 min",
              format: "interactive",
              freePreview: true,
              blocks: [
                {
                  id: "blk-c1",
                  type: "rich_text",
                  title: "Ownership & Borrowing Constraints",
                  content:
                    "In Rust, every value has exactly one owner at any given moment. You may have either one mutable reference (&mut T) or any number of immutable references (&T), but never both simultaneously.",
                },
                {
                  id: "blk-c2",
                  type: "code",
                  title: "Concurrent Channel Implementation",
                  codeLanguage: "rust",
                  codeSnippet: `use std::sync::mpsc;\nuse std::thread;\nuse std::time::Duration;\n\nfn main() {\n    let (tx, rx) = mpsc::channel();\n\n    thread::spawn(move || {\n        let val = String::from("worker telemetry payload");\n        tx.send(val).unwrap();\n        println!("Worker thread successfully transmitted payload.");\n    });\n\n    let received = rx.recv().unwrap();\n    println!("Main receiver got: {}", received);\n}`,
                  codeOutput: "Worker thread successfully transmitted payload.\nMain receiver got: worker telemetry payload\n[PROCESS TERMINATED 0]",
                },
                {
                  id: "blk-c3",
                  type: "quiz",
                  title: "Rust Memory Model Verification",
                  quizQuestion: "What occurs if you attempt to use a variable after passing it into thread::spawn(move || ...)?",
                  quizOptions: [
                    "Compile error: value used after move",
                    "A runtime null pointer exception is thrown",
                    "The value is automatically duplicated in heap memory",
                    "The variable is converted into an undefined raw pointer",
                  ],
                  quizCorrectIndex: 0,
                  quizExplanation: "Rust's affine type system tracks ownership moves statically. Moving a value transfers exclusive ownership, rendering the original binding unusable.",
                  quizPoints: 25,
                },
              ],
            },
          ],
        },
      ],
    },
  },
  {
    id: "tpl-complete-hybrid",
    title: "Multi-Modal Complete Hybrid Course Blueprint",
    tagline: "The gold standard: Video lecture + Reading notes + SVG Flowchart + Code lab + Checkpoint",
    category: "Technology",
    badge: "Advanced",
    formatTag: "Video + Text + Flowchart + Code + Quiz",
    icon: "⚡",
    description: "The complete, balanced EdTech masterclass with video lectures, rich markdown, interactive flowcharts, and code runners.",
    recommendedFor: "Flagship courses, university-level curricula, comprehensive certifications",
    duration: "18.5h",
    lessonsCount: 20,
    thumbnailType: "cloud",
    draft: {
      id: "draft-hybrid",
      title: "Autonomous Multi-Agent AI Systems with LangGraph",
      tagline: "Build persistent, self-correcting agent graphs with tool execution and memory checkpointing",
      description: "Comprehensive end-to-end curriculum on autonomous multi-agent swarms, recursive tool calling, human-in-the-loop approvals, and production evaluation.",
      category: "ai",
      level: "Advanced",
      duration: "18.5 Hours",
      accessTier: "enterprise",
      language: "English (US)",
      hasCertificate: true,
      targetAudience: "Senior software engineers, AI architects, and machine learning researchers",
      prerequisites: ["Python 3.12 proficiency", "AsyncIO fundamentals", "OpenAI / Claude API key"],
      learningOutcomes: [
        "Design cyclic state graph workflows with conditional routing edges",
        "Implement short-term memory buffers and long-term vector persistence",
        "Build deterministic human-in-the-loop review and rollback triggers",
      ],
      skills: "Python, LangGraph, Multi-Agent Swarms, AI, Claude, AsyncIO",
      bannerGradient: "linear-gradient(135deg, #7c3aed 0%, #ec4899 100%)",
      thumbnailUrl: "",
      modules: [
        {
          id: "mod-h1",
          title: "Module 1: Cyclic Agent State Graphs & Memory Checkpoints",
          summary: "Construct stateful multi-agent graphs with persistent memory checkpoints.",
          duration: "4.5 Hours",
          unlockMode: "immediate",
          lessons: [
            {
              id: "les-h1-1",
              title: "Lesson 1: Multi-Agent Cyclic Graph Architecture",
              duration: "25 min",
              format: "hybrid",
              freePreview: true,
              blocks: [
                {
                  id: "blk-h1",
                  type: "video",
                  title: "Cyclic Multi-Agent Graph Walkthrough",
                  videoUrl: "https://www.youtube-nocookie.com/embed/aircAruvnKk",
                  videoDuration: "16:40",
                  videoProvider: "youtube",
                  timestamps: [
                    { time: "00:00", label: "State Graph Core Fundamentals" },
                    { time: "05:20", label: "Conditional Router Nodes vs Linear Chains" },
                    { time: "11:45", label: "Memory Checkpoints & Rollbacks" },
                  ],
                },
                {
                  id: "blk-h2",
                  type: "rich_text",
                  title: "State Management in Cyclic Agent Graphs",
                  content:
                    "Unlike linear prompt chains (e.g. LangChain chains), complex autonomous agents require cyclic feedback loops. When an agent tool fails or encounters an edge case, the graph routes execution back to the reasoning node to revise the hypothesis.",
                },
                {
                  id: "blk-h3",
                  type: "diagram",
                  title: "Autonomous Agent Cyclic Feedback Flowchart",
                  diagramType: "flowchart",
                  diagramCode:
                    "[User Prompt & Task Spec] -> [Supervisor Agent Planner]\n[Supervisor Agent Planner] -> [Coder Agent Node]\n[Coder Agent Node] -> [Test Execution Sandbox]\n[Test Execution Sandbox] -> [Supervisor Agent Planner]\n[Supervisor Agent Planner] -> [Verified Production Output]",
                },
                {
                  id: "blk-h4",
                  type: "code",
                  title: "Defining StateGraph in Python 3.12",
                  codeLanguage: "python",
                  codeSnippet: `from typing import Annotated, TypedDict\nimport operator\n\nclass AgentState(TypedDict):\n    messages: Annotated[list[str], operator.add]\n    current_step: str\n    is_resolved: bool\n\ndef planner_node(state: AgentState) -> dict:\n    print(f"Executing reasoning step for: {state['current_step']}")\n    return {"messages": ["Step analyzed successfully."]}\n`,
                  codeOutput: "Executing reasoning step for: initial_synthesis\n[STATE MUTATED OK]",
                },
                {
                  id: "blk-h5",
                  type: "quiz",
                  title: "State Checkpoint Concept Verification",
                  quizQuestion: "Why is an immutable checkpoint persisted after every agent graph node transition?",
                  quizOptions: [
                    "To enable human-in-the-loop review, replayability, and state recovery",
                    "Because GPUs cannot retain memory between two prompt tokens",
                    "To force the agent to restart from scratch upon any timeout",
                    "It is purely required by Python runtime garbage collection",
                  ],
                  quizCorrectIndex: 0,
                  quizExplanation: "Checkpoints provide durable state history, permitting developers to pause workflows, inspect agent thoughts, and time-travel back to previous state nodes.",
                  quizPoints: 20,
                },
              ],
            },
          ],
        },
      ],
    },
  },
];

// Blank Canvas Course Starter (Clean Scratch State)
const BLANK_SCRATCH_DRAFT: CourseDraft = {
  id: "draft-scratch",
  title: "",
  tagline: "",
  description: "",
  category: "fullstack",
  level: "Beginner",
  duration: "8 Hours",
  accessTier: "pro",
  language: "English (US)",
  hasCertificate: true,
  targetAudience: "",
  prerequisites: [],
  learningOutcomes: [],
  skills: "",
  bannerGradient: "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)",
  thumbnailUrl: "",
  modules: [
    {
      id: "mod-1",
      title: "Module 1: Getting Started & Core Fundamentals",
      summary: "Foundational concepts and setup requirements.",
      duration: "2 Hours",
      unlockMode: "immediate",
      lessons: [
        {
          id: "les-1",
          title: "Topic 1: Overview & First Steps",
          duration: "15 min",
          format: "hybrid",
          freePreview: true,
          blocks: [
            {
              id: "blk-init",
              type: "rich_text",
              title: "Welcome to this Course",
              content: "Start typing your lesson overview, or add any block below (video, flowchart diagram, code runner, quiz, etc.).",
            },
          ],
        },
      ],
    },
  ],
};

// =========================================================================
// SVG ILLUSTRATION & THUMBNAIL COMPONENTS
// =========================================================================
function CourseStudioHeaderIllustration() {
  return (
    <div className="relative w-full max-w-[420px] h-[210px] sm:h-[230px] flex items-center justify-center shrink-0">
      {/* Ambient circular glow */}
      <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/20 via-sky-400/15 to-transparent rounded-full blur-2xl -z-10" />

      {/* Floating Sparkles & Stars */}
      <span className="absolute top-3 left-6 text-blue-500 text-lg animate-pulse select-none">✧</span>
      <span className="absolute bottom-5 left-10 text-sky-400 text-xs select-none">✦</span>
      <span className="absolute top-6 right-8 text-blue-400 text-sm animate-ping select-none">✧</span>

      {/* Floating Book Widget (Top Left) */}
      <div className="absolute top-2 left-2 sm:left-4 z-20 w-12 h-12 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 shadow-lg flex items-center justify-center text-blue-600 transform -rotate-12 hover:rotate-0 transition-transform">
        <svg className="w-6 h-6 fill-none stroke-current" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      </div>

      {/* Floating Bar Chart Widget (Right) */}
      <div className="absolute bottom-4 right-2 sm:right-4 z-20 w-12 h-12 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 shadow-lg flex items-center justify-center text-blue-600 transform rotate-12 hover:rotate-0 transition-transform">
        <svg className="w-6 h-6 fill-none stroke-current" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      </div>

      {/* 3D Stylized Laptop with Mortarboard */}
      <div className="relative z-10 w-[270px] sm:w-[310px]">
        {/* Mortarboard (Graduation Cap) resting on laptop */}
        <div className="absolute -top-7 -right-1 z-30 transform rotate-12 drop-shadow-md">
          <svg className="w-16 h-16 sm:w-20 sm:h-20" viewBox="0 0 100 100" fill="none">
            <path d="M50 15 L90 35 L50 55 L10 35 Z" fill="#1e293b" />
            <path d="M50 15 L90 35 L50 55 L10 35 Z" stroke="#334155" strokeWidth="2" />
            <path d="M25 43 L25 65 Q50 82 75 65 L75 43 Q50 60 25 43 Z" fill="#0f172a" />
            <circle cx="50" cy="35" r="3.5" fill="#f59e0b" />
            <path d="M50 35 Q70 45 74 65" stroke="#f59e0b" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <polygon points="72,65 76,65 77,75 71,75" fill="#f59e0b" />
          </svg>
        </div>

        {/* Laptop Body SVG */}
        <svg className="w-full h-auto drop-shadow-2xl" viewBox="0 0 400 250" fill="none">
          <defs>
            <linearGradient id="headerScreenGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#1d4ed8" />
            </linearGradient>
            <linearGradient id="headerLidGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </linearGradient>
            <linearGradient id="headerBaseGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#64748b" />
            </linearGradient>
          </defs>

          {/* Screen Outer Lid */}
          <rect x="60" y="25" width="280" height="170" rx="14" fill="#1e293b" stroke="#475569" strokeWidth="3" />
          {/* Inner Display Screen */}
          <rect x="72" y="37" width="256" height="146" rx="8" fill="url(#headerScreenGrad)" />
          {/* Subtle diagonal reflection */}
          <path d="M72 37 L200 37 L140 183 L72 183 Z" fill="white" fillOpacity="0.08" />

          {/* Big Circular Play Button on Screen */}
          <circle cx="200" cy="110" r="28" fill="white" fillOpacity="0.25" />
          <circle cx="200" cy="110" r="22" fill="white" />
          <polygon points="194,100 212,110 194,120" fill="#2563eb" />

          {/* Web UI Skeleton lines on screen */}
          <rect x="86" y="48" width="50" height="4" rx="2" fill="white" fillOpacity="0.6" />
          <rect x="86" y="56" width="30" height="3" rx="1.5" fill="white" fillOpacity="0.4" />
          <rect x="250" y="48" width="60" height="4" rx="2" fill="white" fillOpacity="0.5" />

          {/* Laptop Base (Keyboard area & hinge) */}
          <path d="M30 195 L370 195 L390 220 L10 220 Z" fill="url(#headerLidGrad)" stroke="#94a3b8" strokeWidth="1.5" />
          {/* Trackpad */}
          <rect x="175" y="202" width="50" height="12" rx="3" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
          {/* Base bottom lip */}
          <rect x="10" y="220" width="380" height="6" rx="3" fill="url(#headerBaseGrad)" />
        </svg>
      </div>
    </div>
  );
}

function ExploreTemplatesGraphic() {
  return (
    <div className="relative w-full h-[150px] sm:h-[165px] flex items-center justify-center overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute inset-0 bg-blue-500/10 rounded-2xl blur-xl" />

      {/* 3 Isometric Layered Cards Stack */}
      <div className="relative z-10 flex items-center justify-center gap-2 sm:gap-3 scale-95 sm:scale-100">
        {/* Card 1: Video Player Card (Left) */}
        <div className="w-28 sm:w-32 h-36 rounded-xl bg-slate-900 border border-slate-700 shadow-md p-2 flex flex-col justify-between transform -rotate-6 hover:-translate-y-1 transition-transform">
          <div className="w-full h-16 rounded-lg bg-slate-800 flex items-center justify-center">
            <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs pl-0.5">
              ▶
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="w-16 h-2 rounded bg-slate-700" />
            <div className="w-20 h-1.5 rounded bg-slate-800" />
            <div className="w-12 h-1.5 rounded bg-slate-800" />
          </div>
          <div className="h-1 w-full bg-blue-500/40 rounded-full overflow-hidden">
            <div className="h-full w-2/3 bg-blue-500 rounded-full" />
          </div>
        </div>

        {/* Card 2: Document Wireframe Card (Center) */}
        <div className="w-32 sm:w-36 h-40 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl p-2.5 flex flex-col justify-between z-10 hover:-translate-y-1 transition-transform">
          <div className="flex items-center justify-between pb-1.5 border-b border-slate-100 dark:border-slate-700">
            <div className="w-14 h-2 rounded bg-blue-600" />
            <div className="w-4 h-4 rounded-full bg-blue-100 dark:bg-blue-900 text-[9px] text-blue-600 font-bold flex items-center justify-center">
              ✓
            </div>
          </div>
          <div className="space-y-1.5 my-auto">
            <div className="w-full h-2 rounded bg-slate-200 dark:bg-slate-700" />
            <div className="w-5/6 h-2 rounded bg-slate-200 dark:bg-slate-700" />
            <div className="w-4/6 h-2 rounded bg-slate-100 dark:bg-slate-700/60" />
            <div className="w-3/4 h-2 rounded bg-slate-100 dark:bg-slate-700/60" />
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-10 h-3 rounded bg-blue-600 text-white text-[7px] font-bold flex items-center justify-center">
              Learn
            </div>
            <div className="w-8 h-3 rounded bg-slate-100 dark:bg-slate-700" />
          </div>
        </div>

        {/* Card 3: Analytics & Palette Card (Right) */}
        <div className="w-28 sm:w-32 h-36 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-md p-2 flex flex-col justify-between transform rotate-6 hover:-translate-y-1 transition-transform">
          <div className="flex items-center justify-between">
            <span className="text-sm">🎨</span>
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          </div>
          <div className="flex items-end justify-between h-14 px-1 gap-1">
            <div className="w-3 h-6 rounded-t bg-blue-300 dark:bg-blue-900" />
            <div className="w-3 h-10 rounded-t bg-blue-400 dark:bg-blue-700" />
            <div className="w-3 h-8 rounded-t bg-blue-500 dark:bg-blue-600" />
            <div className="w-3 h-12 rounded-t bg-blue-600" />
          </div>
          <div className="w-16 h-1.5 rounded bg-slate-200 dark:bg-slate-700 mx-auto" />
        </div>
      </div>
    </div>
  );
}

function TemplateThumbnail({ type }: { type: string }) {
  if (type === "programming") {
    return (
      <div className="w-full h-full bg-gradient-to-br from-blue-50/70 to-indigo-100/40 dark:from-slate-900/90 dark:to-slate-800/90 flex items-center justify-center p-2 relative overflow-hidden">
        <svg className="w-36 h-24 drop-shadow-md" viewBox="0 0 160 100" fill="none">
          <rect x="25" y="8" width="110" height="70" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="2" />
          <rect x="29" y="12" width="102" height="62" rx="4" fill="#090d16" />
          <circle cx="35" cy="18" r="1.5" fill="#ef4444" />
          <circle cx="40" cy="18" r="1.5" fill="#f59e0b" />
          <circle cx="45" cy="18" r="1.5" fill="#10b981" />
          <rect x="35" y="26" width="30" height="3" rx="1.5" fill="#38bdf8" />
          <rect x="68" y="26" width="24" height="3" rx="1.5" fill="#a855f7" />
          <rect x="42" y="33" width="40" height="3" rx="1.5" fill="#34d399" />
          <rect x="42" y="40" width="55" height="3" rx="1.5" fill="#f1f5f9" fillOpacity="0.7" />
          <rect x="52" y="47" width="35" height="3" rx="1.5" fill="#f59e0b" />
          <rect x="42" y="54" width="20" height="3" rx="1.5" fill="#38bdf8" />
          <rect x="35" y="61" width="12" height="3" rx="1.5" fill="#ef4444" />
          <rect x="35" y="67" width="6" height="2" fill="#38bdf8" />
          <path d="M10 78 L150 78 L156 88 L4 88 Z" fill="#94a3b8" />
          <rect x="65" y="80" width="30" height="3" rx="1.5" fill="#64748b" />
          <rect x="4" y="88" width="152" height="2" rx="1" fill="#64748b" />
        </svg>
      </div>
    );
  }

  if (type === "business") {
    return (
      <div className="w-full h-full bg-gradient-to-br from-emerald-50/60 to-teal-100/40 dark:from-slate-900/90 dark:to-slate-800/90 flex items-center justify-center p-2 relative overflow-hidden">
        <svg className="w-32 h-24 drop-shadow-md" viewBox="0 0 140 100" fill="none">
          <rect x="25" y="10" width="90" height="75" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <rect x="35" y="20" width="35" height="4" rx="2" fill="#2563eb" />
          <rect x="35" y="27" width="20" height="2.5" rx="1" fill="#94a3b8" />
          <line x1="35" y1="68" x2="105" y2="68" stroke="#e2e8f0" strokeWidth="1.5" />
          <line x1="35" y1="52" x2="105" y2="52" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="2 2" />
          <rect x="42" y="52" width="10" height="16" rx="2" fill="#93c5fd" />
          <rect x="58" y="42" width="10" height="26" rx="2" fill="#60a5fa" />
          <rect x="74" y="32" width="10" height="36" rx="2" fill="#2563eb" />
          <rect x="90" y="24" width="10" height="44" rx="2" fill="#1d4ed8" />
          <path d="M44 54 Q 65 40, 95 20" stroke="#10b981" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <polygon points="98,18 92,23 98,25" fill="#10b981" />
        </svg>
      </div>
    );
  }

  if (type === "design") {
    return (
      <div className="w-full h-full bg-gradient-to-br from-rose-50/60 to-purple-100/40 dark:from-slate-900/90 dark:to-slate-800/90 flex items-center justify-center p-2 relative overflow-hidden">
        <svg className="w-32 h-24 drop-shadow-md" viewBox="0 0 140 100" fill="none">
          <path d="M70 15 C45 15, 25 32, 25 55 C25 78, 48 88, 75 88 C85 88, 92 82, 95 75 C97 70, 102 68, 107 70 C115 72, 122 66, 122 55 C122 32, 98 15, 70 15 Z" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
          <ellipse cx="40" cy="55" rx="6" ry="8" fill="#ffffff" stroke="#d97706" strokeWidth="1.5" />
          <circle cx="55" cy="30" r="5" fill="#3b82f6" />
          <circle cx="75" cy="26" r="5" fill="#eab308" />
          <circle cx="95" cy="32" r="5" fill="#ef4444" />
          <circle cx="108" cy="48" r="5" fill="#10b981" />
          <circle cx="85" cy="74" r="5" fill="#8b5cf6" />
          <path d="M30 85 L85 30" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
          <path d="M85 30 L95 20" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
          <polygon points="95,20 104,11 99,24" fill="#2563eb" />
        </svg>
      </div>
    );
  }

  if (type === "marketing") {
    return (
      <div className="w-full h-full bg-gradient-to-br from-amber-50/60 to-orange-100/40 dark:from-slate-900/90 dark:to-slate-800/90 flex items-center justify-center p-2 relative overflow-hidden">
        <svg className="w-32 h-24 drop-shadow-md" viewBox="0 0 140 100" fill="none">
          <path d="M45 42 L75 30 L75 68 L45 56 Z" fill="#2563eb" stroke="#1d4ed8" strokeWidth="2" />
          <ellipse cx="45" cy="49" rx="5" ry="7" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="1.5" />
          <ellipse cx="75" cy="49" rx="4" ry="19" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="2" />
          <path d="M52 54 L52 72 Q52 76 56 76 Q60 76 60 72 L60 57" fill="#1e293b" />
          <path d="M85 38 Q 92 49, 85 60" stroke="#3b82f6" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M93 30 Q 103 49, 93 68" stroke="#60a5fa" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <circle cx="106" cy="30" r="8" fill="#1d4ed8" />
          <text x="103" y="34" fill="white" fontSize="10" fontWeight="bold">f</text>
          <circle cx="118" cy="48" r="7" fill="#0284c7" />
          <text x="115" y="52" fill="white" fontSize="9" fontWeight="bold">x</text>
          <circle cx="105" cy="68" r="7" fill="#ea580c" />
          <text x="102" y="72" fill="white" fontSize="9" fontWeight="bold">★</text>
        </svg>
      </div>
    );
  }

  if (type === "cloud") {
    return (
      <div className="w-full h-full bg-gradient-to-br from-indigo-50/60 to-purple-100/40 dark:from-slate-900/90 dark:to-slate-800/90 flex items-center justify-center p-2 relative overflow-hidden">
        <svg className="w-32 h-24 drop-shadow-md" viewBox="0 0 140 100" fill="none">
          <path d="M45 42 A 16 16 0 0 1 75 32 A 20 20 0 0 1 105 44 A 14 14 0 0 1 100 62 L42 62 A 12 12 0 0 1 45 42 Z" fill="#ffffff" stroke="#93c5fd" strokeWidth="2" />
          <rect x="42" y="55" width="56" height="10" rx="3" fill="#1e293b" stroke="#334155" strokeWidth="1" />
          <circle cx="48" cy="60" r="1.5" fill="#10b981" />
          <circle cx="53" cy="60" r="1.5" fill="#38bdf8" />
          <rect x="62" y="58" width="30" height="4" rx="1" fill="#475569" />

          <rect x="42" y="68" width="56" height="10" rx="3" fill="#1e293b" stroke="#334155" strokeWidth="1" />
          <circle cx="48" cy="73" r="1.5" fill="#10b981" />
          <circle cx="53" cy="73" r="1.5" fill="#38bdf8" />
          <rect x="62" y="71" width="30" height="4" rx="1" fill="#475569" />

          <rect x="42" y="81" width="56" height="10" rx="3" fill="#1e293b" stroke="#334155" strokeWidth="1" />
          <circle cx="48" cy="86" r="1.5" fill="#10b981" />
          <circle cx="53" cy="86" r="1.5" fill="#38bdf8" />
          <rect x="62" y="84" width="30" height="4" rx="1" fill="#475569" />
        </svg>
      </div>
    );
  }

  // Default / Web
  return (
    <div className="w-full h-full bg-gradient-to-br from-cyan-50/60 to-blue-100/40 dark:from-slate-900/90 dark:to-slate-800/90 flex items-center justify-center p-2 relative overflow-hidden">
      <svg className="w-36 h-24 drop-shadow-md" viewBox="0 0 160 100" fill="none">
        <rect x="25" y="8" width="110" height="70" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="2" />
        <rect x="29" y="12" width="102" height="62" rx="4" fill="#030712" />
        <text x="56" y="52" fill="#38bdf8" fontSize="24" fontFamily="monospace" fontWeight="bold">
          &lt;/&gt;
        </text>
        <path d="M10 78 L150 78 L156 88 L4 88 Z" fill="#94a3b8" />
        <rect x="65" y="80" width="30" height="3" rx="1.5" fill="#64748b" />
        <rect x="4" y="88" width="152" height="2" rx="1" fill="#64748b" />
      </svg>
    </div>
  );
}

interface AdminCourseStudioProps {
  initialCourseId?: string | null;
  onSaved?: (courseId: string) => void;
  onCancel?: () => void;
  onManageCourses?: () => void;
  onStudentPreview?: () => void;
}

export default function AdminCourseStudio({
  initialCourseId,
  onSaved,
  onCancel,
  onManageCourses,
  onStudentPreview,
}: AdminCourseStudioProps) {
  const { dark: globalDark } = useTheme();
  const { user } = useAuth();
  const { courses, createCourse, updateCourse } = useCourses();

  // If initialCourseId is provided, find that course from catalog
  const existingCourse = initialCourseId ? courses.find((c) => c.id === initialCourseId) : null;

  // Active Draft State (null = show Template Gallery starter screen!)
  const [courseDraft, setCourseDraft] = useState<CourseDraft | null>(() => {
    if (existingCourse) {
      // Load existing course into draft structure
      return {
        id: existingCourse.id,
        title: existingCourse.title,
        tagline: existingCourse.tagline,
        description: existingCourse.description,
        category: existingCourse.category,
        level: existingCourse.level,
        duration: existingCourse.duration,
        accessTier: "pro",
        language: "English (US)",
        hasCertificate: true,
        targetAudience: "Software Engineers and Technical Professionals",
        prerequisites: ["Fundamental computer science basics"],
        learningOutcomes: existingCourse.skills.map((s) => `Master practical skills in ${s}`),
        skills: existingCourse.skills.join(", "),
        bannerGradient: existingCourse.bannerGradient || "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)",
        thumbnailUrl: existingCourse.thumbnailUrl || "",
        modules: existingCourse.modules.map((m) => ({
          id: m.id,
          title: m.title,
          duration: m.duration,
          unlockMode: "immediate",
          lessons: m.lessons.map((l) => ({
            id: l.id,
            title: l.title,
            duration: l.duration,
            format: l.videoUrl ? "video" : l.codeSnippet ? "interactive" : "text",
            freePreview: true,
            blocks: [
              ...(l.videoUrl
                ? [
                    {
                      id: `blk-vid-${l.id}`,
                      type: "video" as ContentBlockType,
                      title: "Video Lecture",
                      videoUrl: l.videoUrl,
                      videoDuration: l.duration,
                      videoProvider: "youtube" as const,
                    },
                  ]
                : []),
              {
                id: `blk-txt-${l.id}`,
                type: "rich_text" as ContentBlockType,
                title: "Lesson Notes & Theory",
                content: l.notes || l.summary || "Explore the fundamental architecture and design considerations.",
              },
              ...(l.codeSnippet
                ? [
                    {
                      id: `blk-code-${l.id}`,
                      type: "code" as ContentBlockType,
                      title: "Hands-on Code Snippet",
                      codeLanguage: "typescript",
                      codeSnippet: l.codeSnippet,
                      codeOutput: "Successfully executed sample code.",
                    },
                  ]
                : []),
              ...(l.quiz
                ? [
                    {
                      id: `blk-qz-${l.id}`,
                      type: "quiz" as ContentBlockType,
                      title: "Checkpoint Quiz",
                      quizQuestion: l.quiz.question,
                      quizOptions: l.quiz.options,
                      quizCorrectIndex: l.quiz.correctIndex,
                      quizExplanation: l.quiz.explanation,
                    },
                  ]
                : []),
            ],
          })),
        })),
      };
    }
    // Default to null so the user is greeted with the Template Gallery first!
    return null;
  });

  // Track which template was duplicated (for friendly banner notification)
  const [activeTemplateBadge, setActiveTemplateBadge] = useState<string | null>(
    existingCourse ? "Existing Catalog Course" : null
  );

  // View: "editor" (default full width) or "preview" (live student classroom)
  const [activeView, setActiveView] = useState<"editor" | "preview">("editor");
  const [previewViewport, setPreviewViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [previewDarkTheme, setPreviewDarkTheme] = useState<boolean>(globalDark);

  // Selected Module & Lesson in Editor
  const [activeModuleId, setActiveModuleId] = useState<string>("");
  const [activeLessonId, setActiveLessonId] = useState<string>("");
  const [activeLessonByModule, setActiveLessonByModule] = useState<Record<string, string>>({});
  const [collapsedModules, setCollapsedModules] = useState<Record<string, boolean>>({});
  const moduleRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Helper to ensure active module and lesson exist
  const activeModule =
    courseDraft?.modules.find((m) => m.id === activeModuleId) || courseDraft?.modules[0];
  const activeLesson =
    activeModule?.lessons.find((l) => l.id === activeLessonId) || activeModule?.lessons[0];

  const syncModuleSelections = (draft: CourseDraft) => {
    const lessonMap: Record<string, string> = {};
    draft.modules.forEach((m) => {
      if (m.lessons.length > 0) {
        lessonMap[m.id] = m.lessons[0].id;
      }
    });
    setActiveLessonByModule(lessonMap);
    setCollapsedModules({});
    if (draft.modules.length > 0) {
      setActiveModuleId(draft.modules[0].id);
      if (draft.modules[0].lessons.length > 0) {
        setActiveLessonId(draft.modules[0].lessons[0].id);
      }
    }
  };

  // Helper when a template is chosen: DUPLICATES the template!
  const handleSelectTemplate = (tpl: CourseTemplateBlueprint) => {
    // Deep duplicate so the original template is never modified
    const duplicate = structuredClone(tpl.draft);
    duplicate.id = `draft-${Date.now().toString().slice(-6)}`;
    duplicate.title = `${tpl.draft.title} (Draft)`;

    setCourseDraft(duplicate);
    setActiveTemplateBadge(tpl.title);
    syncModuleSelections(duplicate);
    setActiveView("editor");
  };

  // Helper for starting from complete scratch
  const handleStartFromScratch = () => {
    const scratch = structuredClone(BLANK_SCRATCH_DRAFT);
    scratch.id = `draft-${Date.now().toString().slice(-6)}`;
    setCourseDraft(scratch);
    setActiveTemplateBadge("Custom Blank Canvas");
    syncModuleSelections(scratch);
    setActiveView("editor");
  };

  // Toast message
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Template Discovery & Filtering states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [sortOption, setSortOption] = useState<"popularity" | "duration" | "lessons" | "beginner">("popularity");
  const [showAllTemplates, setShowAllTemplates] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem("astra_fav_templates") || "[]");
    } catch {
      return [];
    }
  });

  const toggleFavorite = (tplId: string) => {
    setFavoriteIds((prev) => {
      const next = prev.includes(tplId) ? prev.filter((id) => id !== tplId) : [...prev, tplId];
      try {
        localStorage.setItem("astra_fav_templates", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  // Template Preview Modal state
  const [previewModalTemplate, setPreviewModalTemplate] = useState<CourseTemplateBlueprint | null>(null);

  // AI Course Generator Modal states
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiTopic, setAiTopic] = useState("");
  const [aiAudience, setAiAudience] = useState("Software engineers and technical learners");
  const [aiLevel, setAiLevel] = useState<"Beginner" | "Intermediate" | "Advanced">("Beginner");
  const [aiFormat, setAiFormat] = useState<string>("hybrid");
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);

  const handleGenerateAiCourse = () => {
    if (!aiTopic.trim()) {
      showToast("Please enter a course topic first");
      return;
    }

    setIsGeneratingAi(true);

    setTimeout(() => {
      const generatedDraft: CourseDraft = {
        id: `draft-ai-${Date.now().toString().slice(-6)}`,
        title: aiTopic.trim(),
        tagline: `Accelerate your practical mastery of ${aiTopic.trim()} with structured lessons and labs.`,
        description: `Comprehensive AI-generated curriculum covering foundational theory, hands-on implementation, and capstone challenges in ${aiTopic.trim()}.`,
        category: "fullstack",
        level: aiLevel,
        duration: "3.5 Hours",
        accessTier: "pro",
        language: "English (US)",
        hasCertificate: true,
        targetAudience: aiAudience || "Developers and technical engineers",
        prerequisites: ["Core programming literacy", "Command-line basics"],
        learningOutcomes: [
          `Master core architectural paradigms in ${aiTopic.trim()}`,
          "Implement high-performance production code pipelines",
          "Deploy, test, and evaluate system reliability",
        ],
        skills: `${aiTopic.trim()}, Architecture, Production, Testing`,
        bannerGradient: "linear-gradient(135deg, #2563eb 0%, #38bdf8 100%)",
        thumbnailUrl: "",
        modules: [
          {
            id: `mod-ai-1`,
            title: `Module 1: Foundations & Architecture of ${aiTopic.trim()}`,
            summary: `Core principles, runtime execution models, and setup prerequisites.`,
            duration: "1.5 Hours",
            unlockMode: "immediate",
            lessons: [
              {
                id: `les-ai-1-1`,
                title: `Lesson 1: Deep Dive into ${aiTopic.trim()}`,
                duration: "20 min",
                format: "hybrid",
                freePreview: true,
                blocks: [
                  {
                    id: `blk-ai-1`,
                    type: "rich_text",
                    title: `Architecture Overview`,
                    content: `Welcome to ${aiTopic.trim()}. In this section we dissect the fundamental architecture, data flow, and trade-offs of this technology.`,
                  },
                  {
                    id: `blk-ai-2`,
                    type: "callout",
                    calloutTone: "tip",
                    title: "Key Takeaway",
                    calloutMessage: "Designing for isolation and composability guarantees low latency and seamless scaling under high concurrency.",
                  },
                ],
              },
              {
                id: `les-ai-1-2`,
                title: "Lesson 2: Interactive Code Implementation",
                duration: "25 min",
                format: "interactive",
                freePreview: true,
                blocks: [
                  {
                    id: `blk-ai-3`,
                    type: "code",
                    title: "Live Code Runner",
                    codeLanguage: "typescript",
                    codeSnippet: `// Initialize ${aiTopic.trim()} Pipeline\nexport async function runPipeline() {\n  console.log("Pipeline initialized successfully for: ${aiTopic.trim()}");\n  return { status: 200, success: true };\n}`,
                    codeOutput: "Pipeline initialized successfully [OK 200]",
                  },
                ],
              },
            ],
          },
          {
            id: `mod-ai-2`,
            title: `Module 2: Advanced Design & Real-World Capstones`,
            summary: `Production deployment, error handling, and performance optimization.`,
            duration: "2.0 Hours",
            unlockMode: "immediate",
            lessons: [
              {
                id: `les-ai-2-1`,
                title: "Lesson 3: Resiliency & Failure Recovery Patterns",
                duration: "30 min",
                format: "hybrid",
                blocks: [
                  {
                    id: `blk-ai-4`,
                    type: "quiz",
                    title: "Concept Verification Checkpoint",
                    quizQuestion: `What is the primary architectural goal when scaling ${aiTopic.trim()} in production?`,
                    quizOptions: [
                      "Decoupling bottlenecks and ensuring idempotent state recovery",
                      "Increasing CPU frequency without horizontal scaling",
                      "Eliminating asynchronous event handling",
                      "Hardcoding configurations directly into binary builds",
                    ],
                    quizCorrectIndex: 0,
                    quizExplanation: "Idempotent decoupled services allow automatic retries and eliminate cascading failures.",
                    quizPoints: 25,
                  },
                ],
              },
            ],
          },
        ],
      };

      setCourseDraft(generatedDraft);
      setActiveTemplateBadge("AI Generated Curriculum");
      syncModuleSelections(generatedDraft);
      setIsGeneratingAi(false);
      setShowAiModal(false);
      showToast("AI course curriculum generated successfully!");
    }, 1200);
  };

  // Live Student Preview states (quizzes interactive answering)
  const [selectedQuizAnswers, setSelectedQuizAnswers] = useState<Record<string, number>>({});
  const [showQuizFeedback, setShowQuizFeedback] = useState<Record<string, boolean>>({});

  // Visual Studio Builder states (matching Image 1)
  const [studioStep, setStudioStep] = useState<1 | 2 | 3>(2);
  const [selectedBlockId, setSelectedBlockId] = useState<string>("");
  const [canvasZoom, setCanvasZoom] = useState<string>("100%");
  const [canvasDevice, setCanvasDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [showGridLines, setShowGridLines] = useState<boolean>(true);
  const [activeRightTab, setActiveRightTab] = useState<"settings" | "style">("settings");
  const [activeLeftTab, setActiveLeftTab] = useState<"elements" | "templates">("elements");
  const [elementSearch, setElementSearch] = useState<string>("");
  const [showCourseDetailsModal, setShowCourseDetailsModal] = useState<boolean>(false);
  const [showReviewPublishModal, setShowReviewPublishModal] = useState<boolean>(false);
  const [showFullStudentPreview, setShowFullStudentPreview] = useState<boolean>(false);

  // Helper to mutate blocks for a specific module + lesson
  const updateLessonBlocks = (
    modId: string,
    lessonId: string,
    updater: (prev: ContentBlock[]) => ContentBlock[]
  ) => {
    if (!modId || !lessonId) return;
    setCourseDraft((prevDraft) => {
      if (!prevDraft) return prevDraft;
      return {
        ...prevDraft,
        modules: prevDraft.modules.map((m) => {
          if (m.id !== modId) return m;
          return {
            ...m,
            lessons: m.lessons.map((l) => {
              if (l.id !== lessonId) return l;
              return {
                ...l,
                blocks: updater(l.blocks),
              };
            }),
          };
        }),
      };
    });
  };

  // Block management
  const handleAddBlock = (type: ContentBlockType, modId?: string, lessonId?: string) => {
    const targetModId = modId || activeModule?.id || "";
    const targetLessonId = lessonId || activeLesson?.id || "";
    if (!targetModId || !targetLessonId) return;

    const newId = `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    let newBlock: ContentBlock;

    switch (type) {
      case "video":
        newBlock = {
          id: newId,
          type: "video",
          title: "Video Lecture Walkthrough",
          videoUrl: "https://www.youtube-nocookie.com/embed/aircAruvnKk",
          videoDuration: "12:00",
          videoProvider: "youtube",
          timestamps: [
            { time: "00:00", label: "Introduction & Setup" },
            { time: "04:30", label: "Architecture Walkthrough" },
          ],
        };
        break;
      case "rich_text":
        newBlock = {
          id: newId,
          type: "rich_text",
          title: "Core Concepts & Explanations",
          content: "Write in-depth explanations, markdown headers, and theoretical notes here...",
        };
        break;
      case "diagram":
        newBlock = {
          id: newId,
          type: "diagram",
          title: "System Architecture & Flowchart",
          diagramType: "flowchart",
          diagramCode:
            "[Client Browser / App] -> [API Gateway & Ingress]\n[API Gateway & Ingress] -> [Microservice Core Service]\n[Microservice Core Service] -> [Persistent Database Storage]",
        };
        break;
      case "code":
        newBlock = {
          id: newId,
          type: "code",
          title: "Hands-on Code Implementation",
          codeLanguage: "typescript",
          codeSnippet: `// Type-Safe Handler Example\ninterface UserEvent {\n  id: string;\n  name: string;\n}\n\nexport function handleEvent(evt: UserEvent) {\n  console.log("Processed event:", evt.name);\n}`,
          codeOutput: "Processed event: user-auth-verified [STATUS 200 OK]",
        };
        break;
      case "image":
        newBlock = {
          id: newId,
          type: "image",
          title: "Inline Architecture Diagram",
          imageUrl: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&auto=format&fit=crop&q=80",
          imageCaption: "Figure: High-availability component interactions across clusters.",
          imageLayout: "contained",
        };
        break;
      case "callout":
        newBlock = {
          id: newId,
          type: "callout",
          title: "Pro-Tip Highlight",
          calloutTone: "tip",
          calloutMessage: "Highlight key performance considerations, gotchas, or interview tips.",
        };
        break;
      case "quiz":
        newBlock = {
          id: newId,
          type: "quiz",
          title: "Knowledge Checkpoint",
          quizQuestion: "What is the primary advantage of decoupled asynchronous event streams?",
          quizOptions: [
            "Downstream service latency does not block upstream producers",
            "It eliminates the need for database storage completely",
            "It automatically writes all client frontend code",
            "It requires zero network bandwidth",
          ],
          quizCorrectIndex: 0,
          quizExplanation: "Event streams decouple time and state, allowing producers to dispatch events without waiting on downstream consumers.",
          quizPoints: 20,
        };
        break;
      case "checklist":
        newBlock = {
          id: newId,
          type: "checklist",
          title: "Hands-on Action Checklist",
          checklistItems: [
            { id: "c1", text: "Configure environment variables and API keys", done: false },
            { id: "c2", text: "Run database migration script", done: false },
            { id: "c3", text: "Execute automated integration test suite", done: false },
          ],
        };
        break;
      case "resources":
        newBlock = {
          id: newId,
          type: "resources",
          title: "Reference Downloads & Assets",
          resourceFiles: [
            { name: "Architecture_Cheatsheet.pdf", url: "#", size: "2.1 MB", type: "PDF" },
            { name: "starter-lab-code.zip", url: "#", size: "1.4 MB", type: "ZIP" },
          ],
        };
        break;
      default:
        return;
    }

    setActiveModuleId(targetModId);
    setActiveLessonId(targetLessonId);
    updateLessonBlocks(targetModId, targetLessonId, (prev) => [...prev, newBlock]);
    showToast(`Added ${type} block to topic`);
  };

  const handleUpdateBlock = (
    blockId: string,
    partial: Partial<ContentBlock>,
    modId?: string,
    lessonId?: string
  ) => {
    updateLessonBlocks(modId || activeModule?.id || "", lessonId || activeLesson?.id || "", (prev) =>
      prev.map((b) => (b.id === blockId ? { ...b, ...partial } : b))
    );
  };

  const handleDeleteBlock = (blockId: string, modId?: string, lessonId?: string) => {
    updateLessonBlocks(modId || activeModule?.id || "", lessonId || activeLesson?.id || "", (prev) =>
      prev.filter((b) => b.id !== blockId)
    );
  };

  const handleMoveBlock = (
    blockId: string,
    direction: "up" | "down",
    modId?: string,
    lessonId?: string
  ) => {
    updateLessonBlocks(modId || activeModule?.id || "", lessonId || activeLesson?.id || "", (prev) => {
      const idx = prev.findIndex((b) => b.id === blockId);
      if (idx === -1) return prev;
      if (direction === "up" && idx === 0) return prev;
      if (direction === "down" && idx === prev.length - 1) return prev;

      const targetIdx = direction === "up" ? idx - 1 : idx + 1;
      const copy = [...prev];
      const temp = copy[idx];
      copy[idx] = copy[targetIdx];
      copy[targetIdx] = temp;
      return copy;
    });
  };

  // Module and Lesson actions
  const handleAddModule = () => {
    if (!courseDraft) return;
    const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newModId = `mod-${suffix}`;
    const newLesId = `les-${suffix}-1`;
    const newMod: StudioModule = {
      id: newModId,
      title: `Module ${courseDraft.modules.length + 1}: Practical Applications`,
      summary: "Understand advanced patterns and architectural trade-offs.",
      duration: "2.5 Hours",
      unlockMode: "immediate",
      lessons: [
        {
          id: newLesId,
          title: "Topic 1: Architectural Foundations",
          duration: "20 min",
          format: "hybrid",
          freePreview: true,
          blocks: [
            {
              id: `blk-init-${suffix}`,
              type: "rich_text",
              title: "Module Objectives",
              content: "Describe what will be built and mastered in this module.",
            },
          ],
        },
      ],
    };

    setCourseDraft((prev) => (prev ? { ...prev, modules: [...prev.modules, newMod] } : prev));
    setActiveModuleId(newModId);
    setActiveLessonId(newLesId);
    setActiveLessonByModule((prev) => ({ ...prev, [newModId]: newLesId }));
    setCollapsedModules((prev) => ({ ...prev, [newModId]: false }));
    requestAnimationFrame(() => {
      moduleRefs.current[newModId]?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
    showToast("Added new module to curriculum");
  };

  const handleUpdateModule = (modId: string, partial: Partial<StudioModule>) => {
    setCourseDraft((prev) =>
      prev
        ? {
            ...prev,
            modules: prev.modules.map((m) => (m.id === modId ? { ...m, ...partial } : m)),
          }
        : prev
    );
  };

  const handleDeleteModule = (modId: string) => {
    if (!courseDraft || courseDraft.modules.length <= 1) {
      showToast("At least one module is required");
      return;
    }
    const remaining = courseDraft.modules.filter((m) => m.id !== modId);
    setCourseDraft({ ...courseDraft, modules: remaining });
    if (activeModuleId === modId && remaining.length > 0) {
      setActiveModuleId(remaining[0].id);
      setActiveLessonId(remaining[0].lessons[0]?.id || "");
    }
    showToast("Removed module from curriculum");
  };

  const handleAddLesson = (modId: string) => {
    if (!courseDraft) return;
    const targetMod = courseDraft.modules.find((m) => m.id === modId);
    if (!targetMod) return;

    const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newLesId = `les-${suffix}`;
    const newLesson: StudioLesson = {
      id: newLesId,
      title: `Topic ${targetMod.lessons.length + 1}: Hands-on Exercise`,
      duration: "20 min",
      format: "hybrid",
      freePreview: true,
      blocks: [
        {
          id: `blk-init-${suffix}`,
          type: "rich_text",
          title: "Topic Overview",
          content: "Add detailed instructions, code, diagrams, or video lectures below.",
        },
      ],
    };

    setCourseDraft((prev) =>
      prev
        ? {
            ...prev,
            modules: prev.modules.map((m) =>
              m.id === modId ? { ...m, lessons: [...m.lessons, newLesson] } : m
            ),
          }
        : prev
    );
    setActiveModuleId(modId);
    setActiveLessonId(newLesId);
    setActiveLessonByModule((prev) => ({ ...prev, [modId]: newLesId }));
    showToast("Added topic to module");
  };

  // Save / Publish Course to Context
  const handleSaveAndPublish = () => {
    if (!courseDraft) return;
    if (!courseDraft.title.trim()) {
      alert("Please provide a Course Title before publishing.");
      return;
    }

    // Convert draft modules to CourseContext structure
    const convertedModules: Module[] = courseDraft.modules.map((m) => ({
      id: m.id,
      title: m.title,
      duration: m.duration,
      lessons: m.lessons.map((les) => {
        const videoBlock = les.blocks.find((b) => b.type === "video");
        const textBlock = les.blocks.find((b) => b.type === "rich_text");
        const codeBlock = les.blocks.find((b) => b.type === "code");
        const quizBlock = les.blocks.find((b) => b.type === "quiz");

        const convertedLesson: Lesson = {
          id: les.id,
          title: les.title,
          duration: les.duration,
          type: videoBlock ? "video" : codeBlock ? "code" : "reading",
          videoUrl: videoBlock?.videoUrl || "",
          summary: les.blocks.find((b) => b.title)?.title || les.title,
          notes: les.blocks
            .map((b) => {
              if (b.type === "rich_text") return b.content;
              if (b.type === "callout") return `> [!${b.calloutTone?.toUpperCase()}] ${b.calloutMessage}`;
              if (b.type === "diagram") return `\`\`\`mermaid\n${b.diagramCode}\n\`\`\``;
              return "";
            })
            .filter(Boolean)
            .join("\n\n"),
          codeSnippet: codeBlock?.codeSnippet || "",
          blocks: les.blocks,
          quiz: quizBlock
            ? {
                question: quizBlock.quizQuestion || "",
                options: quizBlock.quizOptions || [],
                correctIndex: quizBlock.quizCorrectIndex || 0,
                explanation: quizBlock.quizExplanation || "",
              }
            : undefined,
        };
        return convertedLesson;
      }),
    }));

    const courseSlug = courseDraft.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");

    const courseData: Course = {
      id: courseDraft.id.startsWith("draft-") ? `course-${Date.now().toString().slice(-4)}` : courseDraft.id,
      slug: courseSlug,
      title: courseDraft.title,
      tagline: courseDraft.tagline || "Comprehensive hands-on curriculum",
      description: courseDraft.description || "In-depth masterclass designed for engineering professionals.",
      category: courseDraft.category,
      categoryLabel:
        courseDraft.category === "ai"
          ? "AI & Autonomous Systems"
          : courseDraft.category === "fullstack"
          ? "Full-Stack & Systems"
          : courseDraft.category === "devops"
          ? "Cloud & DevOps"
          : courseDraft.category === "security"
          ? "Cybersecurity & Networks"
          : "Product & UI/UX",
      level: courseDraft.level,
      duration: courseDraft.duration,
      lessonsCount: convertedModules.reduce((acc, m) => acc + m.lessons.length, 0),
      studentsCount: existingCourse?.studentsCount || 0,
      rating: existingCourse?.rating || 5.0,
      reviewsCount: existingCourse?.reviewsCount || 0,
      price: courseDraft.accessTier === "free" ? 0 : 49,
      featured: true,
      bannerGradient: courseDraft.bannerGradient,
      thumbnailUrl: courseDraft.thumbnailUrl.trim() || undefined,
      instructor: {
        name: user?.name || "Dr. Sarah Chen",
        role: "Principal Systems Architect",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
        company: "Astra Systems Lab",
      },
      skills: courseDraft.skills.split(",").map((s) => s.trim()).filter(Boolean),
      modules: convertedModules,
    };

    if (existingCourse) {
      updateCourse(courseData.id, courseData);
    } else {
      createCourse(courseData);
    }

    astraApi.saveCourse(courseData).catch(() => {});

    showToast(`Published "${courseDraft.title}" to catalog successfully!`);
    setTimeout(() => {
      if (onSaved) onSaved(courseData.id);
    }, 1800);
  };

  // Helper visual renderer for Flowcharts
  const renderFlowchartVisual = (code?: string) => {
    const lines = (code || "").split("\n").filter((l) => l.includes("->"));
    if (lines.length === 0) {
      return (
        <div className="p-4 rounded-xl bg-slate-900 text-slate-300 font-mono text-xs">
          {code || "No diagram connections defined"}
        </div>
      );
    }

    return (
      <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 text-slate-200 space-y-4">
        <div className="flex items-center justify-between text-[11px] text-slate-400 pb-2 border-b border-slate-800">
          <span className="font-mono flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-cyan-400"></span> Live SVG Flowchart Diagram
          </span>
          <span className="text-[10px] uppercase font-bold text-cyan-400">Interactive Architecture View</span>
        </div>

        <div className="flex flex-col items-center gap-2.5 py-2">
          {lines.map((line, idx) => {
            const parts = line.split("->").map((p) => p.replace(/[\[\]]/g, "").trim());
            const source = parts[0];
            const target = parts[1];

            return (
              <div key={idx} className="flex flex-col items-center w-full max-w-md">
                <div className="w-full p-2.5 rounded-xl bg-slate-900 border border-cyan-500/30 text-center font-mono text-xs font-bold text-cyan-200 shadow-sm">
                  {source}
                </div>
                <div className="h-5 w-0.5 bg-gradient-to-b from-cyan-500 to-indigo-500 relative my-0.5">
                  <div className="absolute -bottom-1 -left-1 text-[10px] text-indigo-400">▼</div>
                </div>
                {idx === lines.length - 1 && (
                  <div className="w-full p-2.5 rounded-xl bg-indigo-950 border border-indigo-500/40 text-center font-mono text-xs font-bold text-indigo-200 shadow-sm">
                    {target}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // =========================================================================
  // VIEW A: TEMPLATE GALLERY & STARTER PICKER (Shown when no draft is active)
  // =========================================================================
  if (!courseDraft) {
    const filteredTemplates = PREDEFINED_TEMPLATES.filter((tpl) => {
      if (selectedCategory !== "All") {
        if (selectedCategory === "Programming" && tpl.category !== "Programming" && tpl.category !== "fullstack") {
          return false;
        }
        if (selectedCategory === "Business" && tpl.category !== "Business") {
          return false;
        }
        if (selectedCategory === "Design" && tpl.category !== "Design") {
          return false;
        }
        if (selectedCategory === "Marketing" && tpl.category !== "Marketing") {
          return false;
        }
        if (selectedCategory === "Technology" && !["Technology", "devops", "ai"].includes(tpl.category)) {
          return false;
        }
        if (selectedCategory === "Others" && !["Others", "video"].includes(tpl.category)) {
          return false;
        }
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          tpl.title.toLowerCase().includes(q) ||
          tpl.description.toLowerCase().includes(q) ||
          tpl.category.toLowerCase().includes(q) ||
          tpl.tagline.toLowerCase().includes(q);
        if (!match) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortOption === "duration") {
        return parseFloat(a.duration) - parseFloat(b.duration);
      }
      if (sortOption === "lessons") {
        return b.lessonsCount - a.lessonsCount;
      }
      if (sortOption === "beginner") {
        const rank: Record<string, number> = { Beginner: 1, Intermediate: 2, Advanced: 3 };
        return (rank[a.badge] || 2) - (rank[b.badge] || 2);
      }
      return 0;
    });

    const visibleTemplates = showAllTemplates || selectedCategory !== "All" || searchQuery.trim()
      ? filteredTemplates
      : filteredTemplates.slice(0, 6);

    return (
      <div className="space-y-8 animate-in fade-in duration-200">
        {/* 1. PAGE HEADER */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-2 relative">
          <div className="space-y-3 z-10">
            {/* Top pill badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900/60 shadow-2xs">
              <span>✧</span> Create. Learn. Grow.
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-[var(--foreground)]">
              Course <span className="text-blue-600 dark:text-blue-500">Studio</span>
            </h1>

            {/* Subtitle */}
            <p className="text-sm sm:text-base text-[var(--muted)] font-normal max-w-xl">
              Create, manage and publish your learning experiences.
            </p>

            {/* 3 Action Buttons */}
            <div className="flex items-center gap-3 pt-2 flex-wrap">
              <button
                onClick={handleStartFromScratch}
                className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all flex items-center gap-2 hover:shadow-md cursor-pointer"
              >
                <span className="text-base leading-none">＋</span> Create Course
              </button>

              <button
                onClick={() => {
                  if (onManageCourses) {
                    onManageCourses();
                  } else {
                    showToast("Switching to Course Directory...");
                  }
                }}
                className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--surface-soft)] hover:border-slate-300 dark:hover:border-slate-600 text-[var(--foreground)] transition-colors flex items-center gap-2 shadow-2xs cursor-pointer"
              >
                <span>▦</span> Manage Courses
              </button>

              <button
                onClick={() => {
                  if (onStudentPreview) {
                    onStudentPreview();
                  } else {
                    showToast("Previewing Student Classroom...");
                  }
                }}
                className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--surface-soft)] hover:border-slate-300 dark:hover:border-slate-600 text-[var(--foreground)] transition-colors flex items-center gap-2 shadow-2xs cursor-pointer"
              >
                <span>👁</span> Student Preview
              </button>
            </div>
          </div>

          {/* Right Header 3D Laptop Graphic */}
          <CourseStudioHeaderIllustration />
        </div>

        {/* 2. CREATE YOUR NEXT COURSE & EXPLORE TEMPLATES */}
        <div className="rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-6 sm:p-8 shadow-xs grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          {/* Left: Create your next course */}
          <div className="space-y-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-[var(--foreground)] tracking-tight">
                Create your next course
              </h2>
              <p className="text-xs sm:text-sm text-[var(--muted)] mt-1">
                Start from scratch or choose a professionally designed template.
              </p>
            </div>

            {/* Option card box */}
            <div
              onClick={handleStartFromScratch}
              className="p-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-soft)] hover:border-blue-400 hover:bg-[var(--surface)] transition-all cursor-pointer flex items-center justify-between group shadow-2xs"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xl shrink-0 group-hover:scale-105 transition-transform">
                  ＋
                </div>
                <div>
                  <h4 className="font-bold text-sm text-[var(--foreground)]">
                    Start from scratch
                  </h4>
                  <p className="text-xs text-[var(--muted)]">
                    Build a completely customized course.
                  </p>
                </div>
              </div>

              <span className="text-xl text-[var(--muted)] group-hover:translate-x-1 transition-transform group-hover:text-blue-600">
                ›
              </span>
            </div>

            {/* Blue Primary Button */}
            <button
              onClick={handleStartFromScratch}
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer hover:shadow-md"
            >
              Create blank course
            </button>

            {/* Secondary AI Prompt */}
            <div className="pt-1 flex items-center justify-between text-xs text-[var(--muted)]">
              <span>Need structured guidance?</span>
              <button
                onClick={() => setShowAiModal(true)}
                className="font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>✨</span> AI Course Wizard →
              </button>
            </div>
          </div>

          {/* Right: Explore templates */}
          <div className="space-y-4 lg:border-l lg:border-[var(--border)] lg:pl-8">
            <div>
              <div className="flex items-center gap-2.5">
                <h3 className="text-xl sm:text-2xl font-black text-[var(--foreground)] tracking-tight">
                  Explore templates
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900/50">
                  5 available
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[var(--muted)] mt-1">
                Choose a ready-made structure and customize it to your needs.
              </p>
            </div>

            {/* 3D Isometric Layered Stack Graphic */}
            <ExploreTemplatesGraphic />
          </div>
        </div>

        {/* 3. BROWSE TEMPLATES */}
        <div className="space-y-6">
          {/* Header Row: Title & Search/Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center text-lg font-bold">
                <svg className="w-5 h-5 fill-none stroke-current" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-black text-[var(--foreground)] tracking-tight">
                  Browse Templates
                </h3>
                <p className="text-xs text-[var(--muted)]">
                  Find the perfect template to get started quickly.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Search Bar */}
              <div className="relative w-full sm:w-64">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[var(--muted)]">
                  🔍
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search templates..."
                  className="w-full pl-8 pr-8 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-blue-500 shadow-2xs"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-[var(--muted)] hover:text-[var(--foreground)]"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Filter / Sort Dropdown */}
              <div className="relative">
                <select
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value as any)}
                  className="appearance-none pl-3 pr-8 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-[var(--foreground)] focus:outline-none focus:border-blue-500 shadow-2xs cursor-pointer"
                >
                  <option value="popularity">🌪️ Filter ▾</option>
                  <option value="duration">⏱ Shortest Duration</option>
                  <option value="lessons">📖 Most Lessons</option>
                  <option value="beginner">🎯 Beginner First</option>
                </select>
              </div>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {["All", "Programming", "Business", "Design", "Marketing", "Technology", "Others"].map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-[var(--surface)] hover:bg-[var(--surface-soft)] text-[var(--muted)] hover:text-[var(--foreground)] border border-[var(--border)]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* 3-Column Template Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleTemplates.map((tpl) => {
              const isFav = favoriteIds.includes(tpl.id);
              return (
                <div
                  key={tpl.id}
                  onClick={() => setPreviewModalTemplate(tpl)}
                  className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] overflow-hidden hover:border-blue-400 hover:shadow-lg transition-all group flex flex-col justify-between cursor-pointer"
                >
                  {/* Thumbnail Banner Area */}
                  <div className="relative w-full h-36 border-b border-[var(--border-soft)]">
                    <TemplateThumbnail type={tpl.thumbnailType} />

                    {/* Level Badge in top right */}
                    <div className="absolute top-2.5 right-2.5 z-10">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          tpl.badge === "Beginner"
                            ? "bg-sky-100 text-sky-700 dark:bg-sky-950/80 dark:text-sky-300 border border-sky-200 dark:border-sky-800"
                            : tpl.badge === "Intermediate"
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                            : "bg-purple-100 text-purple-700 dark:bg-purple-950/80 dark:text-purple-300 border border-purple-200 dark:border-purple-800"
                        }`}
                      >
                        {tpl.badge}
                      </span>
                    </div>

                    {/* Favorite Heart in top left */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(tpl.id);
                      }}
                      className="absolute top-2.5 left-2.5 z-10 w-7 h-7 rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs border border-slate-200 dark:border-slate-700 flex items-center justify-center text-xs transition-transform hover:scale-110 shadow-2xs"
                      title={isFav ? "Remove from favorites" : "Save to favorites"}
                    >
                      <span className={isFav ? "text-red-500 font-bold" : "text-slate-400 font-normal"}>
                        {isFav ? "♥" : "♡"}
                      </span>
                    </button>
                  </div>

                  {/* Body Content */}
                  <div className="p-4 space-y-1.5 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="text-base font-bold text-[var(--foreground)] group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {tpl.title}
                      </h4>
                      <p className="text-xs text-[var(--muted)] leading-relaxed line-clamp-2 mt-1">
                        {tpl.description}
                      </p>
                    </div>

                    {/* Bottom Meta Bar */}
                    <div className="pt-3 mt-3 border-t border-[var(--border-soft)] flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3 text-[var(--muted)] text-[11px] font-semibold">
                        <span className="flex items-center gap-1">
                          <svg className="w-3 h-3 text-blue-500 fill-current" viewBox="0 0 24 24">
                            <path d="M8 5v14l11-7z" />
                          </svg>
                          {tpl.duration}
                        </span>
                        <span className="flex items-center gap-1">
                          <svg className="w-3 h-3 text-blue-500 fill-none stroke-current" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                          </svg>
                          {tpl.lessonsCount} Lessons
                        </span>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectTemplate(tpl);
                        }}
                        className="px-3 py-1.5 rounded-xl border border-blue-500/30 text-blue-600 dark:text-blue-400 font-bold text-xs hover:bg-blue-600 hover:text-white transition-all flex items-center gap-1 shadow-2xs group-hover:bg-blue-600 group-hover:text-white"
                      >
                        Use Template →
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Load More Templates button */}
          {selectedCategory === "All" && !searchQuery.trim() && (
            <div className="pt-4 flex justify-center">
              <button
                onClick={() => setShowAllTemplates(!showAllTemplates)}
                className="px-5 py-2.5 rounded-full text-xs font-bold bg-[var(--surface)] hover:bg-[var(--surface-soft)] border border-[var(--border)] hover:border-blue-400 text-[var(--foreground)] transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer"
              >
                {showAllTemplates ? "Show Fewer Templates ▴" : "Load More Templates ▾"}
              </button>
            </div>
          )}
        </div>

        {/* TEMPLATE PREVIEW MODAL */}
        {previewModalTemplate && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
            <div className="w-full max-w-2xl bg-[var(--surface)] border border-[var(--border)] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
              {/* Modal Header */}
              <div className="p-5 border-b border-[var(--border)] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{previewModalTemplate.icon}</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold text-[var(--foreground)]">
                        {previewModalTemplate.title}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300">
                        {previewModalTemplate.badge}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--muted)]">
                      {previewModalTemplate.duration} • {previewModalTemplate.lessonsCount} Lessons • {previewModalTemplate.formatTag}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setPreviewModalTemplate(null)}
                  className="w-8 h-8 rounded-full bg-[var(--surface-soft)] hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold flex items-center justify-center cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto space-y-5 text-xs text-[var(--foreground)]">
                <div>
                  <h4 className="font-bold text-[var(--muted)] uppercase tracking-wider text-[11px] mb-1">
                    Overview
                  </h4>
                  <p className="text-sm leading-relaxed">
                    {previewModalTemplate.draft.description || previewModalTemplate.description}
                  </p>
                </div>

                {previewModalTemplate.draft.learningOutcomes?.length > 0 && (
                  <div>
                    <h4 className="font-bold text-[var(--muted)] uppercase tracking-wider text-[11px] mb-2">
                      What You'll Learn
                    </h4>
                    <div className="space-y-1.5">
                      {previewModalTemplate.draft.learningOutcomes.map((outcome, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <span className="text-emerald-500 font-bold">✓</span>
                          <span>{outcome}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <h4 className="font-bold text-[var(--muted)] uppercase tracking-wider text-[11px] mb-2">
                    Curriculum Modules ({previewModalTemplate.draft.modules.length})
                  </h4>
                  <div className="space-y-2">
                    {previewModalTemplate.draft.modules.map((mod, mIdx) => (
                      <div
                        key={mod.id}
                        className="p-3 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)]"
                      >
                        <div className="font-bold text-xs flex items-center justify-between">
                          <span>{mod.title}</span>
                          <span className="text-[10px] text-[var(--muted)]">{mod.duration}</span>
                        </div>
                        <div className="mt-2 space-y-1 pl-2 border-l border-slate-300 dark:border-slate-700">
                          {mod.lessons.map((les) => (
                            <div key={les.id} className="flex items-center justify-between text-[11px] text-[var(--muted)]">
                              <span>• {les.title}</span>
                              <span className="text-[10px] uppercase font-semibold text-blue-500">
                                {les.format}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-4 border-t border-[var(--border)] bg-[var(--surface-soft)] flex items-center justify-between">
                <button
                  onClick={() => setPreviewModalTemplate(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--surface)] border border-[var(--border)] hover:bg-[var(--surface-soft)] cursor-pointer"
                >
                  Close
                </button>

                <button
                  onClick={() => {
                    const tpl = previewModalTemplate;
                    setPreviewModalTemplate(null);
                    handleSelectTemplate(tpl);
                  }}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm flex items-center gap-1.5 cursor-pointer"
                >
                  Use This Template →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* AI COURSE GENERATOR MODAL */}
        {showAiModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
            <div className="w-full max-w-lg bg-[var(--surface)] border border-[var(--border)] rounded-3xl shadow-2xl p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
                <div className="flex items-center gap-2">
                  <span className="text-xl">✨</span>
                  <h3 className="text-base font-bold text-[var(--foreground)]">
                    AI Course Curriculum Wizard
                  </h3>
                </div>
                <button
                  onClick={() => setShowAiModal(false)}
                  className="text-xs text-[var(--muted)] hover:text-[var(--foreground)] font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-[var(--foreground)] block mb-1">
                    Course Topic or Skill
                  </label>
                  <input
                    type="text"
                    value={aiTopic}
                    onChange={(e) => setAiTopic(e.target.value)}
                    placeholder="e.g. Next.js 15 Server Components & Server Actions"
                    className="w-full p-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-blue-500"
                  />
                  {/* Sample suggestions */}
                  <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                    {["Next.js 15 & Server Actions", "Python for AI Agents", "Rust Systems Programming", "Kubernetes GitOps"].map(
                      (prompt) => (
                        <button
                          key={prompt}
                          onClick={() => setAiTopic(prompt)}
                          className="px-2 py-0.5 rounded-full text-[10px] bg-[var(--surface-soft)] hover:bg-blue-500/10 hover:text-blue-500 border border-[var(--border)] cursor-pointer"
                        >
                          + {prompt}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div>
                  <label className="font-bold text-[var(--foreground)] block mb-1">
                    Target Audience
                  </label>
                  <input
                    type="text"
                    value={aiAudience}
                    onChange={(e) => setAiAudience(e.target.value)}
                    placeholder="e.g. Software engineers looking to master production AI"
                    className="w-full p-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-[var(--foreground)] block mb-1">
                      Skill Level
                    </label>
                    <select
                      value={aiLevel}
                      onChange={(e) => setAiLevel(e.target.value as any)}
                      className="w-full p-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-blue-500 cursor-pointer"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-[var(--foreground)] block mb-1">
                      Curriculum Format
                    </label>
                    <select
                      value={aiFormat}
                      onChange={(e) => setAiFormat(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-blue-500 cursor-pointer"
                    >
                      <option value="hybrid">Complete Hybrid (Video + Text + Code)</option>
                      <option value="video">Pure Video Lectures</option>
                      <option value="code">Interactive Code Lab</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-[var(--border)]">
                <button
                  onClick={() => setShowAiModal(false)}
                  disabled={isGeneratingAi}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--surface-soft)] border border-[var(--border)] hover:bg-[var(--surface)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleGenerateAiCourse}
                  disabled={isGeneratingAi}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isGeneratingAi ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Generating Curriculum...
                    </>
                  ) : (
                    <>
                      <span>✨</span> Generate Course Draft
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // VIEW B: ACTIVE COURSE CREATOR STUDIO & LIVE STUDENT PREVIEW
  // =========================================================================
  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-slate-900 text-white shadow-xl text-xs font-semibold flex items-center gap-2 border border-emerald-500/50 animate-in fade-in slide-in-from-bottom-2">
          <span className="text-emerald-400">✓</span>
          {toastMsg}
        </div>
      )}

      {/* Top Banner & Mode Toggle */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 md:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => {
              if (confirm("Go back to Template Gallery? Any unsaved edits will be discarded.")) {
                setCourseDraft(null);
              }
            }}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface-soft)] border border-[var(--border)] hover:border-[var(--accent)] text-[var(--foreground)] transition-colors shrink-0 flex items-center gap-1.5"
            title="Pick a different template or start over"
          >
            <span>←</span> Templates
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold text-[var(--foreground)] truncate">
                {courseDraft.title || "Untitled Course Draft"}
              </h2>
              {activeTemplateBadge && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                  Based on: {activeTemplateBadge}
                </span>
              )}
            </div>
            <p className="text-xs text-[var(--muted)] truncate">
              {courseDraft.modules.length} Modules •{" "}
              {courseDraft.modules.reduce((acc, m) => acc + m.lessons.length, 0)} Topics • Universal Multi-Modal Builder
            </p>
          </div>
        </div>

        {/* View Toggles & Actions */}
        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          <div className="flex rounded-xl bg-[var(--surface-soft)] p-0.5 border border-[var(--border)] text-xs">
            <button
              onClick={() => setActiveView("editor")}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1.5 ${
                activeView === "editor"
                  ? "bg-[var(--accent)] text-white shadow-xs"
                  : "text-[var(--muted)] hover:text-[var(--foreground)]"
              }`}
            >
              <span>✏️</span> Studio Editor
            </button>
            <button
              onClick={() => setActiveView("preview")}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1.5 ${
                activeView === "preview"
                  ? "bg-[var(--accent)] text-white shadow-xs"
                  : "text-[var(--muted)] hover:text-[var(--foreground)]"
              }`}
            >
              <span>👁️</span> Live Student Preview
            </button>
          </div>

          {onCancel && (
            <button
              onClick={onCancel}
              className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[var(--surface-soft)] border border-[var(--border)] hover:bg-[var(--surface)] text-[var(--muted)]"
            >
              Close
            </button>
          )}

          <button
            onClick={handleSaveAndPublish}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all flex items-center gap-1.5"
          >
            <span>💾</span> Publish Course
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 1. STUDIO EDITOR VIEW (Clean, spacious, full width) */}
      {/* ===================================================================== */}
      {activeView === "editor" && (
        <div className="space-y-6">
          {/* SECTION 1: COURSE METADATA & COMPREHENSIVE SETTINGS */}
          <div className="p-5 md:p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] space-y-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)] flex items-center gap-2">
                  <span>1. Course Overview, Metadata & Pedagogical Settings</span>
                </h3>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  Universal configuration compatible with all disciplines, pricing models, and target skill levels.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {/* Course Title */}
              <div className="md:col-span-2 space-y-1">
                <label className="font-bold text-[var(--foreground)]">Course Title</label>
                <input
                  type="text"
                  value={courseDraft.title}
                  onChange={(e) => setCourseDraft({ ...courseDraft, title: e.target.value })}
                  placeholder="e.g. Distributed Systems Architecture & Protocol Buffers"
                  className="w-full p-3 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-sm font-bold text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              {/* Tagline */}
              <div className="md:col-span-2 space-y-1">
                <label className="font-bold text-[var(--foreground)]">Punchy Hook / Tagline</label>
                <input
                  type="text"
                  value={courseDraft.tagline}
                  onChange={(e) => setCourseDraft({ ...courseDraft, tagline: e.target.value })}
                  placeholder="e.g. Master high-throughput microservices, flowcharts, and resilient APIs"
                  className="w-full p-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              {/* Description */}
              <div className="md:col-span-2 space-y-1">
                <label className="font-bold text-[var(--foreground)]">Full Course Description & Overview</label>
                <textarea
                  value={courseDraft.description}
                  onChange={(e) => setCourseDraft({ ...courseDraft, description: e.target.value })}
                  rows={3}
                  placeholder="Explain the core competencies, projects, and architecture covered throughout this course..."
                  className="w-full p-3 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] resize-y leading-relaxed"
                />
              </div>

              {/* Domain / Discipline */}
              <div className="space-y-1">
                <label className="font-bold text-[var(--foreground)]">Discipline / Domain</label>
                <select
                  value={courseDraft.category}
                  onChange={(e) => setCourseDraft({ ...courseDraft, category: e.target.value as any })}
                  className="w-full p-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs text-[var(--foreground)]"
                >
                  <option value="fullstack">Full-Stack & Systems Engineering</option>
                  <option value="ai">AI & Autonomous Agents</option>
                  <option value="devops">Cloud, DevOps & High Availability</option>
                  <option value="security">Cybersecurity & Networking</option>
                  <option value="design">Product Design & UI/UX</option>
                </select>
              </div>

              {/* Difficulty Level */}
              <div className="space-y-1">
                <label className="font-bold text-[var(--foreground)]">Difficulty Level</label>
                <select
                  value={courseDraft.level}
                  onChange={(e) => setCourseDraft({ ...courseDraft, level: e.target.value as any })}
                  className="w-full p-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs text-[var(--foreground)]"
                >
                  <option value="Beginner">Beginner (Foundations & Syntax)</option>
                  <option value="Intermediate">Intermediate (Real-world Architecture)</option>
                  <option value="Advanced">Advanced (Scale & Internal Mechanics)</option>
                  <option value="All Levels">All Levels (Comprehensive)</option>
                </select>
              </div>

              {/* Duration & Access Tier */}
              <div className="space-y-1">
                <label className="font-bold text-[var(--foreground)]">Estimated Total Duration</label>
                <input
                  type="text"
                  value={courseDraft.duration}
                  onChange={(e) => setCourseDraft({ ...courseDraft, duration: e.target.value })}
                  placeholder="e.g. 14.5 Hours"
                  className="w-full p-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[var(--foreground)]">Subscription Access Tier</label>
                <select
                  value={courseDraft.accessTier}
                  onChange={(e) => setCourseDraft({ ...courseDraft, accessTier: e.target.value as any })}
                  className="w-full p-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs"
                >
                  <option value="free">Free Community Course ($0)</option>
                  <option value="pro">Pro Subscription Required ($49/mo)</option>
                  <option value="enterprise">Enterprise Teams Only</option>
                </select>
              </div>

              {/* Target Audience */}
              <div className="space-y-1">
                <label className="font-bold text-[var(--foreground)]">Target Audience / Who is this for?</label>
                <input
                  type="text"
                  value={courseDraft.targetAudience}
                  onChange={(e) => setCourseDraft({ ...courseDraft, targetAudience: e.target.value })}
                  placeholder="e.g. Junior backend engineers moving to distributed architectures"
                  className="w-full p-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs"
                />
              </div>

              {/* Skills Tags */}
              <div className="space-y-1">
                <label className="font-bold text-[var(--foreground)]">Skills Acquired (comma separated)</label>
                <input
                  type="text"
                  value={courseDraft.skills}
                  onChange={(e) => setCourseDraft({ ...courseDraft, skills: e.target.value })}
                  placeholder="Go, gRPC, Protobuf, Kafka, Docker, Microservices"
                  className="w-full p-2.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-xs"
                />
              </div>
            </div>
          </div>

          {/* SECTION 2: CURRICULUM HIERARCHY & DYNAMIC CONTENT BLOCKS */}
          <div className="p-5 md:p-6 rounded-3xl bg-[var(--surface)] border border-[var(--border)] space-y-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                  2. Curriculum Hierarchy & Modular Block Assembly ({courseDraft.modules.length}{" "}
                  {courseDraft.modules.length === 1 ? "Module" : "Modules"})
                </h3>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  Organize units into modules and topics. Each topic can freely mix text, flowcharts, code, videos, and quizzes.
                </p>
              </div>

              <button
                type="button"
                onClick={handleAddModule}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[var(--accent)] text-white hover:opacity-90 transition-all flex items-center gap-1.5 self-start sm:self-auto shadow-xs cursor-pointer"
              >
                <span>+</span> Add New Module
              </button>
            </div>

            {/* Stacked Module Cards (each "+ Add New Module" click appends a full module builder card below) */}
            <div className="space-y-6">
              {courseDraft.modules.map((mod, modIdx) => {
                const modActiveLessonId = activeLessonByModule[mod.id] || mod.lessons[0]?.id || "";
                const modActiveLesson =
                  mod.lessons.find((l) => l.id === modActiveLessonId) || mod.lessons[0];
                const isCollapsed = !!collapsedModules[mod.id];

                return (
                  <div
                    key={mod.id}
                    ref={(el) => {
                      moduleRefs.current[mod.id] = el;
                    }}
                    className={`p-4 md:p-5 rounded-2xl border space-y-5 transition-all ${
                      activeModule?.id === mod.id
                        ? "bg-[var(--surface)] border-[var(--accent)]/40 shadow-xs"
                        : "bg-[var(--surface)] border-[var(--border)]"
                    }`}
                  >
                    {/* Module Header & Title Editor */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
                      <div className="flex items-center gap-2.5 flex-1 min-w-0">
                        <span className="px-2.5 py-1 rounded-lg bg-[var(--accent)]/10 text-[var(--accent)] text-[11px] font-extrabold uppercase tracking-wider shrink-0">
                          Module {modIdx + 1}
                        </span>
                        <input
                          type="text"
                          value={mod.title}
                          onFocus={() => {
                            setActiveModuleId(mod.id);
                            if (modActiveLesson) setActiveLessonId(modActiveLesson.id);
                          }}
                          onChange={(e) => handleUpdateModule(mod.id, { title: e.target.value })}
                          placeholder={`Module ${modIdx + 1} Title`}
                          className="flex-1 min-w-0 p-2 text-xs font-bold rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)]"
                        />
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] font-semibold text-[var(--muted)] px-2 py-1 rounded-lg bg-[var(--surface-soft)] border border-[var(--border)]">
                          {mod.lessons.length} {mod.lessons.length === 1 ? "Topic" : "Topics"}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setCollapsedModules((prev) => ({
                              ...prev,
                              [mod.id]: !prev[mod.id],
                            }))
                          }
                          className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[var(--surface-soft)] border border-[var(--border)] text-[var(--foreground)] hover:border-[var(--accent)] cursor-pointer"
                        >
                          {isCollapsed ? "Expand" : "Collapse"}
                        </button>
                        {courseDraft.modules.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleDeleteModule(mod.id)}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-rose-500 bg-rose-500/5 border border-rose-500/20 hover:bg-rose-500/10 cursor-pointer"
                            title="Delete Module"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>

                    {!isCollapsed && (
                      <div className="space-y-5">
                        {/* Topic Selector inside this Module */}
                        <div className="p-4 rounded-2xl bg-[var(--surface-soft)] border border-[var(--border)] space-y-1">
                          <div className="flex items-center justify-between">
                            <label className="text-[11px] font-bold text-[var(--muted)] uppercase tracking-wider">
                              Active Topic / Lesson ({mod.lessons.length})
                            </label>
                            <button
                              type="button"
                              onClick={() => handleAddLesson(mod.id)}
                              className="text-[11px] text-[var(--accent)] font-bold hover:underline cursor-pointer"
                            >
                              + Add Topic
                            </button>
                          </div>
                          <select
                            value={modActiveLesson?.id || ""}
                            onChange={(e) => {
                              const lesId = e.target.value;
                              setActiveModuleId(mod.id);
                              setActiveLessonId(lesId);
                              setActiveLessonByModule((prev) => ({ ...prev, [mod.id]: lesId }));
                            }}
                            className="w-full p-2.5 text-xs rounded-xl bg-[var(--surface)] border border-[var(--border)] font-bold text-[var(--foreground)]"
                          >
                            {mod.lessons.map((les, idx) => (
                              <option key={les.id} value={les.id}>
                                {idx + 1}. {les.title} ({les.blocks.length} blocks)
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Active Topic Config Header */}
                        {modActiveLesson && (
                          <div className="p-4 rounded-2xl bg-[var(--surface-soft)] border border-[var(--border)] space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <div className="sm:col-span-2 space-y-1 min-w-0">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
                                  Topic Title
                                </label>
                                <input
                                  type="text"
                                  value={modActiveLesson.title}
                                  onFocus={() => {
                                    setActiveModuleId(mod.id);
                                    setActiveLessonId(modActiveLesson.id);
                                  }}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setCourseDraft((prevDraft) =>
                                      prevDraft
                                        ? {
                                            ...prevDraft,
                                            modules: prevDraft.modules.map((m) =>
                                              m.id !== mod.id
                                                ? m
                                                : {
                                                    ...m,
                                                    lessons: m.lessons.map((l) =>
                                                      l.id !== modActiveLesson.id
                                                        ? l
                                                        : { ...l, title: val }
                                                    ),
                                                  }
                                            ),
                                          }
                                        : prevDraft
                                    );
                                  }}
                                  className="w-full p-2.5 text-xs rounded-xl bg-[var(--surface)] border border-[var(--border)] font-bold text-[var(--foreground)]"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
                                  Duration &amp; Access
                                </label>
                                <div className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    value={modActiveLesson.duration}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setCourseDraft((prevDraft) =>
                                        prevDraft
                                          ? {
                                              ...prevDraft,
                                              modules: prevDraft.modules.map((m) =>
                                                m.id !== mod.id
                                                  ? m
                                                  : {
                                                      ...m,
                                                      lessons: m.lessons.map((l) =>
                                                        l.id !== modActiveLesson.id
                                                          ? l
                                                          : { ...l, duration: val }
                                                      ),
                                                    }
                                              ),
                                            }
                                          : prevDraft
                                      );
                                    }}
                                    className="w-full p-2 text-xs rounded-xl bg-[var(--surface)] border border-[var(--border)] text-center font-bold"
                                  />
                                  <label className="flex items-center gap-1 text-[11px] font-semibold cursor-pointer shrink-0">
                                    <input
                                      type="checkbox"
                                      checked={modActiveLesson.freePreview ?? true}
                                      onChange={(e) => {
                                        const checked = e.target.checked;
                                        setCourseDraft((prevDraft) =>
                                          prevDraft
                                            ? {
                                                ...prevDraft,
                                                modules: prevDraft.modules.map((m) =>
                                                  m.id !== mod.id
                                                    ? m
                                                    : {
                                                        ...m,
                                                        lessons: m.lessons.map((l) =>
                                                          l.id !== modActiveLesson.id
                                                            ? l
                                                            : { ...l, freePreview: checked }
                                                        ),
                                                      }
                                                ),
                                              }
                                            : prevDraft
                                        );
                                      }}
                                      className="rounded text-[var(--accent)]"
                                    />
                                    <span>Free Preview</span>
                                  </label>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Block Adder Toolbar */}
                        {modActiveLesson && (
                          <div className="space-y-2">
                            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                              Insert Content Block into Active Topic:
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 text-xs">
                              {[
                                { type: "rich_text" as ContentBlockType, icon: "📄", label: "Text / Article" },
                                { type: "diagram" as ContentBlockType, icon: "📊", label: "Flowchart / SVG" },
                                { type: "code" as ContentBlockType, icon: "💻", label: "Code Snippet" },
                                { type: "video" as ContentBlockType, icon: "🎥", label: "Video Lecture" },
                                { type: "image" as ContentBlockType, icon: "🖼️", label: "Inline Image" },
                                { type: "callout" as ContentBlockType, icon: "💡", label: "Callout / Tip" },
                                { type: "quiz" as ContentBlockType, icon: "❓", label: "Quiz Question" },
                                { type: "checklist" as ContentBlockType, icon: "📋", label: "Action Checklist" },
                                { type: "resources" as ContentBlockType, icon: "📦", label: "File Downloads" },
                              ].map((btn) => (
                                <button
                                  key={btn.type}
                                  type="button"
                                  onClick={() => handleAddBlock(btn.type, mod.id, modActiveLesson.id)}
                                  className="p-3 rounded-2xl bg-[var(--surface-soft)] border border-[var(--border)] hover:border-[var(--accent)] hover:bg-[var(--surface)] text-[var(--foreground)] font-semibold transition-all flex items-center gap-2 group text-left shadow-2xs cursor-pointer"
                                >
                                  <span className="text-base group-hover:scale-115 transition-transform">
                                    {btn.icon}
                                  </span>
                                  <span className="truncate">{btn.label}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Block Sequence List */}
                        {modActiveLesson && (
                          <div className="space-y-4 pt-2">
                            <div className="flex items-center justify-between text-xs text-[var(--muted)] font-semibold border-b border-[var(--border)] pb-2">
                              <span>Assembled Content Blocks ({modActiveLesson.blocks.length})</span>
                              <span>Drag or move up/down to arrange the student reading flow</span>
                            </div>

                            {modActiveLesson.blocks.length === 0 ? (
                              <div className="p-10 text-center rounded-2xl border-2 border-dashed border-[var(--border)] text-[var(--muted)] text-xs">
                                This topic is completely blank. Click any block above to insert text, diagrams, code, or quizzes.
                              </div>
                            ) : (
                              modActiveLesson.blocks.map((block, index) => (
                                <div
                                  key={block.id}
                                  className="p-4 md:p-5 rounded-2xl bg-[var(--surface-soft)] border border-[var(--border)] space-y-3 shadow-xs group"
                                >
                                  {/* Header with Title and Reorder Controls */}
                                  <div className="flex items-center justify-between pb-2 border-b border-[var(--border-soft)] text-xs">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <span className="w-5 h-5 rounded-md bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center font-mono text-[10px] text-[var(--muted)] shrink-0">
                                        {index + 1}
                                      </span>
                                      <span className="font-bold text-[var(--foreground)] capitalize flex items-center gap-1.5 truncate">
                                        {block.type === "video" && "🎥 Video Lecture Walkthrough"}
                                        {block.type === "rich_text" && "📄 Rich Text / Article"}
                                        {block.type === "image" && "🖼️ Inline Image & Caption"}
                                        {block.type === "diagram" && "📊 Architecture Diagram & Flowchart"}
                                        {block.type === "code" && "💻 Interactive Code Snippet"}
                                        {block.type === "callout" && "💡 Callout Highlight"}
                                        {block.type === "quiz" && "❓ Checkpoint Knowledge Check"}
                                        {block.type === "checklist" && "📋 Action Checklist"}
                                        {block.type === "resources" && "📦 Downloadable Files"}
                                      </span>
                                    </div>

                                    <div className="flex items-center gap-1 shrink-0">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleMoveBlock(block.id, "up", mod.id, modActiveLesson.id)
                                        }
                                        disabled={index === 0}
                                        className="p-1 rounded text-xs text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-30"
                                        title="Move Up"
                                      >
                                        ▲
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleMoveBlock(block.id, "down", mod.id, modActiveLesson.id)
                                        }
                                        disabled={index === modActiveLesson.blocks.length - 1}
                                        className="p-1 rounded text-xs text-[var(--muted)] hover:text-[var(--foreground)] disabled:opacity-30"
                                        title="Move Down"
                                      >
                                        ▼
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleDeleteBlock(block.id, mod.id, modActiveLesson.id)
                                        }
                                        className="p-1 rounded text-xs text-rose-500 hover:text-rose-700"
                                        title="Delete Block"
                                      >
                                        ✕
                                      </button>
                                    </div>
                                  </div>

                                  {/* Block-specific Editors */}
                                  {/* 1. Video Block */}
                                  {block.type === "video" && (
                                    <div className="space-y-3 text-xs">
                                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                        <div className="sm:col-span-2 space-y-1">
                                          <label className="block text-[11px] font-semibold text-[var(--muted)]">
                                            Video Embed URL (YouTube, Vimeo, MP4 stream)
                                          </label>
                                          <input
                                            type="text"
                                            value={block.videoUrl || ""}
                                            onChange={(e) =>
                                              handleUpdateBlock(
                                                block.id,
                                                { videoUrl: e.target.value },
                                                mod.id,
                                                modActiveLesson.id
                                              )
                                            }
                                            placeholder="https://www.youtube-nocookie.com/embed/..."
                                            className="w-full p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] font-mono text-xs"
                                          />
                                        </div>
                                        <div className="space-y-1">
                                          <label className="block text-[11px] font-semibold text-[var(--muted)]">
                                            Duration
                                          </label>
                                          <input
                                            type="text"
                                            value={block.videoDuration || ""}
                                            onChange={(e) =>
                                              handleUpdateBlock(
                                                block.id,
                                                { videoDuration: e.target.value },
                                                mod.id,
                                                modActiveLesson.id
                                              )
                                            }
                                            placeholder="e.g. 15:30"
                                            className="w-full p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs"
                                          />
                                        </div>
                                      </div>
                                    </div>
                                  )}

                                  {/* 2. Rich Text Block */}
                                  {block.type === "rich_text" && (
                                    <div className="space-y-2 text-xs">
                                      <label className="block text-[11px] font-semibold text-[var(--muted)]">
                                        Article Content & Explanations (Supports Markdown paragraphs & bullet lists)
                                      </label>
                                      <textarea
                                        value={block.content || ""}
                                        onChange={(e) =>
                                          handleUpdateBlock(
                                            block.id,
                                            { content: e.target.value },
                                            mod.id,
                                            modActiveLesson.id
                                          )
                                        }
                                        rows={4}
                                        placeholder="Type comprehensive explanations, theoretical principles, step-by-step algorithms..."
                                        className="w-full p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--foreground)] focus:outline-none focus:border-[var(--accent)] resize-y leading-relaxed font-sans"
                                      />
                                    </div>
                                  )}

                                  {/* 3. Inline Image Block */}
                                  {block.type === "image" && (
                                    <div className="space-y-3 text-xs">
                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div className="space-y-1">
                                          <label className="block text-[11px] font-semibold text-[var(--muted)]">
                                            Image URL
                                          </label>
                                          <input
                                            type="text"
                                            value={block.imageUrl || ""}
                                            onChange={(e) =>
                                              handleUpdateBlock(
                                                block.id,
                                                { imageUrl: e.target.value },
                                                mod.id,
                                                modActiveLesson.id
                                              )
                                            }
                                            placeholder="https://images.unsplash.com/..."
                                            className="w-full p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)]"
                                          />
                                        </div>
                                        <div className="space-y-1">
                                          <label className="block text-[11px] font-semibold text-[var(--muted)]">
                                            Caption / Alt Text
                                          </label>
                                          <input
                                            type="text"
                                            value={block.imageCaption || ""}
                                            onChange={(e) =>
                                              handleUpdateBlock(
                                                block.id,
                                                { imageCaption: e.target.value },
                                                mod.id,
                                                modActiveLesson.id
                                              )
                                            }
                                            placeholder="Figure 1.1: Architecture diagram"
                                            className="w-full p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)]"
                                          />
                                        </div>
                                      </div>
                                    </div>
                                  )}

                                  {/* 4. Diagram Block */}
                                  {block.type === "diagram" && (
                                    <div className="space-y-3 text-xs">
                                      <div className="flex items-center justify-between">
                                        <label className="text-[11px] font-semibold text-[var(--muted)]">
                                          Flowchart Connections ([Node A] -&gt; [Node B])
                                        </label>
                                        <div className="flex items-center gap-2">
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleUpdateBlock(
                                                block.id,
                                                {
                                                  diagramCode:
                                                    "[Client] -> [API Gateway]\n[API Gateway] -> [Microservices]\n[Microservices] -> [Database]",
                                                },
                                                mod.id,
                                                modActiveLesson.id
                                              )
                                            }
                                            className="text-[10px] text-cyan-500 font-bold hover:underline"
                                          >
                                            Preset 1
                                          </button>
                                          <span>•</span>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleUpdateBlock(
                                                block.id,
                                                {
                                                  diagramCode:
                                                    "[Stream Input] -> [Kafka Topic]\n[Kafka Topic] -> [Worker Workers]\n[Worker Workers] -> [Analytics Sink]",
                                                },
                                                mod.id,
                                                modActiveLesson.id
                                              )
                                            }
                                            className="text-[10px] text-cyan-500 font-bold hover:underline"
                                          >
                                            Preset 2
                                          </button>
                                        </div>
                                      </div>

                                      <textarea
                                        value={block.diagramCode || ""}
                                        onChange={(e) =>
                                          handleUpdateBlock(
                                            block.id,
                                            { diagramCode: e.target.value },
                                            mod.id,
                                            modActiveLesson.id
                                          )
                                        }
                                        rows={3}
                                        placeholder="[Node A] -> [Node B]&#10;[Node B] -> [Node C]"
                                        className="w-full p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] font-mono text-xs text-cyan-600 dark:text-cyan-400 focus:outline-none focus:border-[var(--accent)]"
                                      />

                                      {/* Live SVG Visual Preview in editor */}
                                      <div>{renderFlowchartVisual(block.diagramCode)}</div>
                                    </div>
                                  )}

                                  {/* 5. Code Block */}
                                  {block.type === "code" && (
                                    <div className="space-y-3 text-xs">
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                          <span className="text-[11px] font-semibold text-[var(--muted)]">
                                            Language:
                                          </span>
                                          <select
                                            value={block.codeLanguage || "typescript"}
                                            onChange={(e) =>
                                              handleUpdateBlock(
                                                block.id,
                                                { codeLanguage: e.target.value },
                                                mod.id,
                                                modActiveLesson.id
                                              )
                                            }
                                            className="p-1 rounded bg-[var(--surface)] border border-[var(--border)] text-xs font-mono font-bold"
                                          >
                                            <option value="typescript">TypeScript</option>
                                            <option value="python">Python</option>
                                            <option value="go">Go</option>
                                            <option value="rust">Rust</option>
                                            <option value="cpp">C++</option>
                                            <option value="sql">SQL</option>
                                            <option value="bash">Bash</option>
                                          </select>
                                        </div>
                                      </div>

                                      <textarea
                                        value={block.codeSnippet || ""}
                                        onChange={(e) =>
                                          handleUpdateBlock(
                                            block.id,
                                            { codeSnippet: e.target.value },
                                            mod.id,
                                            modActiveLesson.id
                                          )
                                        }
                                        rows={4}
                                        placeholder="// Write sample starter code here..."
                                        className="w-full p-3 rounded-xl bg-slate-950 text-emerald-400 border border-slate-800 font-mono text-xs focus:outline-none focus:border-[var(--accent)]"
                                      />
                                    </div>
                                  )}

                                  {/* 6. Callout Block */}
                                  {block.type === "callout" && (
                                    <div className="space-y-3 text-xs">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span className="text-[11px] font-semibold text-[var(--muted)]">Tone:</span>
                                        {(["tip", "warning", "info", "success", "protip"] as const).map((tone) => (
                                          <button
                                            key={tone}
                                            type="button"
                                            onClick={() =>
                                              handleUpdateBlock(
                                                block.id,
                                                { calloutTone: tone },
                                                mod.id,
                                                modActiveLesson.id
                                              )
                                            }
                                            className={`px-2.5 py-1 rounded-lg text-xs capitalize font-bold border transition-all ${
                                              block.calloutTone === tone
                                                ? "bg-[var(--accent)] text-white border-transparent"
                                                : "bg-[var(--surface)] text-[var(--muted)] border-[var(--border)]"
                                            }`}
                                          >
                                            {tone}
                                          </button>
                                        ))}
                                      </div>
                                      <input
                                        type="text"
                                        value={block.calloutMessage || ""}
                                        onChange={(e) =>
                                          handleUpdateBlock(
                                            block.id,
                                            { calloutMessage: e.target.value },
                                            mod.id,
                                            modActiveLesson.id
                                          )
                                        }
                                        placeholder="Highlight critical takeaway or gotcha..."
                                        className="w-full p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs"
                                      />
                                    </div>
                                  )}

                                  {/* 7. Quiz Block */}
                                  {block.type === "quiz" && (
                                    <div className="space-y-3 text-xs">
                                      <div className="space-y-1">
                                        <label className="block text-[11px] font-semibold text-[var(--muted)]">
                                          Question
                                        </label>
                                        <input
                                          type="text"
                                          value={block.quizQuestion || ""}
                                          onChange={(e) =>
                                            handleUpdateBlock(
                                              block.id,
                                              { quizQuestion: e.target.value },
                                              mod.id,
                                              modActiveLesson.id
                                            )
                                          }
                                          placeholder="e.g. Which layer manages TCP connection pooling?"
                                          className="w-full p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] font-bold text-xs"
                                        />
                                      </div>

                                      <div className="space-y-1.5">
                                        <label className="block text-[11px] font-semibold text-[var(--muted)]">
                                          Choices (Select correct answer radio)
                                        </label>
                                        {(block.quizOptions || ["", "", "", ""]).map((opt, optIdx) => (
                                          <div key={optIdx} className="flex items-center gap-2">
                                            <input
                                              type="radio"
                                              name={`qz-ans-${block.id}`}
                                              checked={(block.quizCorrectIndex ?? 0) === optIdx}
                                              onChange={() =>
                                                handleUpdateBlock(
                                                  block.id,
                                                  { quizCorrectIndex: optIdx },
                                                  mod.id,
                                                  modActiveLesson.id
                                                )
                                              }
                                              className="w-4 h-4 text-[var(--accent)] cursor-pointer"
                                            />
                                            <input
                                              type="text"
                                              value={opt}
                                              onChange={(e) => {
                                                const copy = [...(block.quizOptions || ["", "", "", ""])];
                                                copy[optIdx] = e.target.value;
                                                handleUpdateBlock(
                                                  block.id,
                                                  { quizOptions: copy },
                                                  mod.id,
                                                  modActiveLesson.id
                                                );
                                              }}
                                              placeholder={`Option ${optIdx + 1}`}
                                              className="flex-1 p-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs"
                                            />
                                          </div>
                                        ))}
                                      </div>

                                      <div className="space-y-1">
                                        <label className="block text-[11px] font-semibold text-[var(--muted)]">
                                          Explanation for Students
                                        </label>
                                        <input
                                          type="text"
                                          value={block.quizExplanation || ""}
                                          onChange={(e) =>
                                            handleUpdateBlock(
                                              block.id,
                                              { quizExplanation: e.target.value },
                                              mod.id,
                                              modActiveLesson.id
                                            )
                                          }
                                          placeholder="Why this answer is correct..."
                                          className="w-full p-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs"
                                        />
                                      </div>
                                    </div>
                                  )}

                                  {/* 8. Checklist Block */}
                                  {block.type === "checklist" && (
                                    <div className="space-y-2 text-xs">
                                      <label className="block text-[11px] font-semibold text-[var(--muted)]">
                                        Action Checklist Items
                                      </label>
                                      <div className="space-y-2">
                                        {(block.checklistItems || []).map((item, cIdx) => (
                                          <div key={item.id} className="flex items-center gap-2">
                                            <input
                                              type="text"
                                              value={item.text}
                                              onChange={(e) => {
                                                const copy = [...(block.checklistItems || [])];
                                                copy[cIdx] = { ...copy[cIdx], text: e.target.value };
                                                handleUpdateBlock(
                                                  block.id,
                                                  { checklistItems: copy },
                                                  mod.id,
                                                  modActiveLesson.id
                                                );
                                              }}
                                              className="flex-1 p-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs"
                                            />
                                            <button
                                              type="button"
                                              onClick={() => {
                                                const copy = (block.checklistItems || []).filter(
                                                  (_, idx) => idx !== cIdx
                                                );
                                                handleUpdateBlock(
                                                  block.id,
                                                  { checklistItems: copy },
                                                  mod.id,
                                                  modActiveLesson.id
                                                );
                                              }}
                                              className="text-xs text-rose-500 hover:text-rose-700 px-1"
                                            >
                                              ✕
                                            </button>
                                          </div>
                                        ))}
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const copy = [
                                              ...(block.checklistItems || []),
                                              {
                                                id: `chk-${Date.now()}`,
                                                text: "New action item...",
                                                done: false,
                                              },
                                            ];
                                            handleUpdateBlock(
                                              block.id,
                                              { checklistItems: copy },
                                              mod.id,
                                              modActiveLesson.id
                                            );
                                          }}
                                          className="text-[11px] text-[var(--accent)] font-bold hover:underline"
                                        >
                                          + Add Item
                                        </button>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              <button
                type="button"
                onClick={handleAddModule}
                className="w-full py-3 rounded-2xl border-2 border-dashed border-[var(--border)] hover:border-[var(--accent)] text-xs font-bold text-[var(--accent)] bg-[var(--surface-soft)]/50 hover:bg-[var(--surface-soft)] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>+</span> Add New Module
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 2. LIVE STUDENT CLASSROOM PREVIEW VIEW */}
      {/* ===================================================================== */}
      {activeView === "preview" && (
        <div className="space-y-4 animate-in fade-in">
          {/* Preview Viewport Toolbar */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-xs font-bold text-[var(--foreground)]">Live Student Classroom Preview</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex rounded-xl bg-[var(--surface-soft)] p-0.5 border border-[var(--border)] text-xs">
                <button
                  onClick={() => setPreviewViewport("desktop")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                    previewViewport === "desktop" ? "bg-[var(--accent)] text-white shadow-xs" : "text-[var(--muted)]"
                  }`}
                >
                  🖥️ Desktop (Full)
                </button>
                <button
                  onClick={() => setPreviewViewport("tablet")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                    previewViewport === "tablet" ? "bg-[var(--accent)] text-white shadow-xs" : "text-[var(--muted)]"
                  }`}
                >
                  📱 Tablet (768px)
                </button>
                <button
                  onClick={() => setPreviewViewport("mobile")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                    previewViewport === "mobile" ? "bg-[var(--accent)] text-white shadow-xs" : "text-[var(--muted)]"
                  }`}
                >
                  📲 Mobile (375px)
                </button>
              </div>

              <button
                onClick={() => setPreviewDarkTheme(!previewDarkTheme)}
                className="px-3 py-1.5 text-xs rounded-xl bg-[var(--surface-soft)] border border-[var(--border)] font-semibold text-[var(--foreground)]"
              >
                {previewDarkTheme ? "🌙 Dark" : "☀️ Light"}
              </button>
            </div>
          </div>

          {/* Student Viewport Simulator */}
          <div className="flex justify-center bg-slate-900/10 dark:bg-black/30 p-6 rounded-3xl border border-[var(--border)] overflow-x-auto min-h-[640px]">
            <div
              className={`transition-all duration-300 rounded-2xl border shadow-2xl overflow-hidden flex flex-col ${
                previewDarkTheme ? "bg-slate-950 text-slate-100 border-slate-800" : "bg-white text-slate-900 border-slate-200"
              }`}
              style={{
                width:
                  previewViewport === "desktop"
                    ? "100%"
                    : previewViewport === "tablet"
                    ? "768px"
                    : "375px",
              }}
            >
              {/* Classroom Simulated Header */}
              <div className="px-5 py-3 border-b border-inherit flex items-center justify-between text-xs bg-inherit">
                <div className="flex items-center gap-2 truncate">
                  <span className="font-bold text-[var(--accent)]">Astra Classroom</span>
                  <span className="text-slate-400">/</span>
                  <span className="truncate max-w-[200px] text-slate-400">{courseDraft.title}</span>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 font-bold border border-emerald-500/20">
                  0% Completed
                </span>
              </div>

              {/* Topic Header */}
              <div className="p-5 border-b border-inherit bg-slate-500/5 space-y-1.5">
                <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                  {activeModule?.title}
                </div>
                <h1 className="text-lg md:text-xl font-black">{activeLesson?.title}</h1>
                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <span>⏱️ {activeLesson?.duration}</span>
                  <span>•</span>
                  <span>📚 {activeLesson?.blocks.length} Content Blocks</span>
                  <span>•</span>
                  <span className="text-emerald-500 font-bold">Full Access</span>
                </div>
              </div>

              {/* Stream of Blocks */}
              <div className="p-6 space-y-6 flex-1 overflow-y-auto">
                {activeLesson?.blocks.length === 0 ? (
                  <div className="py-12 text-center text-slate-400 text-xs">
                    No content blocks in this topic. Switch back to Studio Editor to add blocks.
                  </div>
                ) : (
                  activeLesson?.blocks.map((block) => (
                    <div key={block.id} className="space-y-3">
                      {/* Video */}
                      {block.type === "video" && block.videoUrl && (
                        <div className="rounded-2xl overflow-hidden shadow-lg border border-inherit aspect-video bg-black">
                          <iframe
                            src={block.videoUrl}
                            title="Video Lecture"
                            className="w-full h-full border-0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        </div>
                      )}

                      {/* Callout */}
                      {block.type === "callout" && (
                        <div
                          className={`p-4 rounded-xl border flex items-start gap-3 ${
                            block.calloutTone === "warning"
                              ? "bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400"
                              : block.calloutTone === "success"
                              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                              : "bg-blue-500/10 border-blue-500/30 text-blue-600 dark:text-blue-400"
                          }`}
                        >
                          <span className="text-base shrink-0">
                            {block.calloutTone === "warning" ? "⚠️" : block.calloutTone === "success" ? "✅" : "💡"}
                          </span>
                          <div>
                            {block.title && <div className="font-bold text-xs mb-0.5">{block.title}</div>}
                            <p className="text-xs leading-relaxed">{block.calloutMessage}</p>
                          </div>
                        </div>
                      )}

                      {/* Rich Text */}
                      {block.type === "rich_text" && (
                        <div className="prose dark:prose-invert max-w-none text-xs md:text-sm leading-relaxed space-y-2">
                          {block.content?.split("\n").map((para, pIdx) => (
                            <p key={pIdx} className="text-slate-700 dark:text-slate-300">
                              {para}
                            </p>
                          ))}
                        </div>
                      )}

                      {/* Diagram Flowchart */}
                      {block.type === "diagram" && (
                        <div className="space-y-2">
                          {block.title && (
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                              {block.title}
                            </h4>
                          )}
                          {renderFlowchartVisual(block.diagramCode)}
                        </div>
                      )}

                      {/* Code Block */}
                      {block.type === "code" && (
                        <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 font-mono text-xs">
                          <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-slate-400 text-[11px]">
                            <span>Language: {block.codeLanguage?.toUpperCase()}</span>
                            <span className="text-emerald-400 font-bold">● Code Snippet</span>
                          </div>
                          <pre className="p-4 text-emerald-400 overflow-x-auto leading-relaxed">
                            {block.codeSnippet}
                          </pre>
                          {block.codeOutput && (
                            <div className="p-3 bg-slate-900/80 border-t border-slate-800 text-[11px] text-slate-300">
                              <span className="text-slate-500 block mb-0.5">Terminal Output:</span>
                              <code>{block.codeOutput}</code>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Inline Image */}
                      {block.type === "image" && block.imageUrl && (
                        <div className="space-y-1.5">
                          <div className="rounded-2xl overflow-hidden border border-inherit">
                            <img
                              src={block.imageUrl}
                              alt={block.imageCaption || "Illustration"}
                              className="w-full object-cover max-h-[380px]"
                            />
                          </div>
                          {block.imageCaption && (
                            <p className="text-[11px] text-center text-slate-400 italic">
                              {block.imageCaption}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Quiz */}
                      {block.type === "quiz" && block.quizQuestion && (
                        <div className="p-5 rounded-2xl border border-inherit bg-slate-500/5 space-y-3">
                          <div className="flex items-center justify-between text-xs font-bold text-indigo-500">
                            <span>❓ Checkpoint Knowledge Check</span>
                            <span className="text-[10px] text-slate-400">Instant Verification</span>
                          </div>
                          <p className="font-bold text-xs md:text-sm">{block.quizQuestion}</p>

                          <div className="space-y-2 pt-1">
                            {block.quizOptions?.map((opt, optIdx) => {
                              const isSelected = selectedQuizAnswers[block.id] === optIdx;
                              const isCorrect = block.quizCorrectIndex === optIdx;
                              const revealed = showQuizFeedback[block.id];

                              return (
                                <button
                                  key={optIdx}
                                  type="button"
                                  onClick={() => {
                                    setSelectedQuizAnswers((prev) => ({ ...prev, [block.id]: optIdx }));
                                    setShowQuizFeedback((prev) => ({ ...prev, [block.id]: true }));
                                  }}
                                  className={`w-full p-3 rounded-xl border text-xs text-left font-medium transition-all flex items-center justify-between ${
                                    revealed && isCorrect
                                      ? "bg-emerald-500/10 border-emerald-500 text-emerald-600 dark:text-emerald-400 font-bold"
                                      : revealed && isSelected && !isCorrect
                                      ? "bg-rose-500/10 border-rose-500 text-rose-600 dark:text-rose-400"
                                      : isSelected
                                      ? "bg-[var(--accent)] text-white border-transparent"
                                      : "bg-inherit border-inherit hover:border-[var(--accent)]"
                                  }`}
                                >
                                  <span>{opt}</span>
                                  {revealed && isCorrect && <span>✓ Correct</span>}
                                  {revealed && isSelected && !isCorrect && <span>✕ Incorrect</span>}
                                </button>
                              );
                            })}
                          </div>

                          {showQuizFeedback[block.id] && block.quizExplanation && (
                            <div className="p-3 rounded-xl bg-slate-500/10 text-xs text-slate-400 italic mt-2">
                              <strong>Explanation:</strong> {block.quizExplanation}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* Classroom Bottom Buttons */}
              <div className="p-4 border-t border-inherit flex items-center justify-between text-xs bg-inherit">
                <button className="px-3 py-1.5 rounded-xl border border-inherit text-slate-400 hover:text-inherit">
                  ← Previous Topic
                </button>
                <button className="px-4 py-1.5 rounded-xl bg-[var(--accent)] text-white font-bold hover:opacity-90">
                  Mark Complete & Next →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
