// File: assets/js/projects.js

const projectsData = [
    // ==========================================
    // 1. PROYEK UTAMA (FEATURED PROJECTS)
    // ==========================================
    {
        id: "spendwise",
        title: "SpendWise Studio",
        handle: "hanif.dev",
        category: "software",
        categoryLabel: "Software & Web",
        image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
        likes: 142,
        description: "Aplikasi web penjelajah & pelacak keuangan fullstack dengan sistem autentikasi aman serta real-time financial insights.",
        tags: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "NextAuth"],
        demoUrl: "https://github.com/hnfdzz",
        icon: "wallet"
    },
    {
        id: "ecafe",
        title: "E-Cafe System",
        handle: "hanif.dev",
        category: "software",
        categoryLabel: "Software & Web",
        image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80",
        likes: 118,
        description: "Platform pemesanan kafe interaktif yang dilengkapi dengan sistem identitas visual empat warna kustom untuk UX optimal.",
        tags: ["Next.js", "TypeScript", "Tailwind CSS"],
        demoUrl: "https://github.com/hnfdzz",
        icon: "coffee"
    },
    {
        id: "resiliops",
        title: "ResiliOps",
        handle: "hanif.systems",
        category: "system",
        categoryLabel: "Systems & Cloud",
        image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80",
        likes: 189,
        description: "Dashboard resiliensi microservice dan chaos engineering yang mengimplementasikan Redis-backed circuit breaker untuk fault tolerance.",
        tags: ["FastAPI", "Redis", "Next.js"],
        demoUrl: "https://github.com/hnfdzz",
        icon: "shield-alert"
    },
    {
        id: "weeview",
        title: "WeeView",
        handle: "hanif.embedded",
        category: "system",
        categoryLabel: "Systems & Cloud",
        image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80",
        likes: 234,
        description: "Sistem berbasis WiFi CSI untuk deteksi keberadaan manusia dan estimasi pose menggunakan embedded signal processing pada ESP32-S3.",
        tags: ["Rust", "ESP32-S3", "Signal Processing"],
        demoUrl: "https://github.com/hnfdzz",
        icon: "wifi"
    },

    // ==========================================
    // 2. PROYEK LAINNYA & AI / DATA SCIENCE
    // ==========================================
    {
        id: "ai-1",
        title: "AI Medical Assistant & Diagnostics",
        handle: "hanif.ai",
        category: "ai",
        categoryLabel: "AI & Data",
        image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80",
        likes: 205,
        description: "Sistem kecerdasan buatan berbasis LLM untuk membantu triase dan analisis data medis awal secara responsif.",
        tags: ["Python", "LLM", "FastAPI", "PyTorch"],
        demoUrl: "https://github.com/hnfdzz",
        icon: "bot"
    },
    {
        id: "ai-2",
        title: "Smart Sentiment & Trend Analyzer",
        handle: "hanif.ai",
        category: "ai",
        categoryLabel: "AI & Data",
        image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
        likes: 164,
        description: "Dashboard analitik data media sosial berbasis Natural Language Processing (NLP) untuk deteksi tren waktu nyata.",
        tags: ["Python", "NLP", "Pandas", "Streamlit"],
        demoUrl: "https://github.com/hnfdzz",
        icon: "bar-chart-3"
    },
    {
        id: "ai-3",
        title: "Predictive Sales & Demand Analytics",
        handle: "hanif.ai",
        category: "ai",
        categoryLabel: "AI & Data",
        image: "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=800&q=80",
        likes: 129,
        description: "Model Machine Learning untuk memprediksi stok barang dan tren penjualan UMKM dengan akurasi tinggi.",
        tags: ["Scikit-Learn", "Python", "Data Science"],
        demoUrl: "https://github.com/hnfdzz",
        icon: "trending-up"
    },
    {
        id: "soft-3",
        title: "Interactive Portfolio Web 3D",
        handle: "hanif.dev",
        category: "software",
        categoryLabel: "Software & Web",
        image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80",
        likes: 276,
        description: "Website portofolio interaktif berbasis Three.js 3D Space visual dengan arsitektur UI/UX modern.",
        tags: ["JavaScript", "Three.js", "HTML5", "CSS3"],
        demoUrl: "https://github.com/hnfdzz",
        icon: "globe"
    },
    {
        id: "sys-1",
        title: "Microservices Infrastructure Setup",
        handle: "hanif.systems",
        category: "system",
        categoryLabel: "Systems & Cloud",
        image: "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?auto=format&fit=crop&w=800&q=80",
        likes: 151,
        description: "Implementasi arsitektur microservices menggunakan Docker containerization dan Nginx Reverse Proxy.",
        tags: ["Docker", "Nginx", "Linux", "DevOps"],
        demoUrl: "https://github.com/hnfdzz",
        icon: "server"
    },
    {
        id: "sys-2",
        title: "Automated CI/CD Pipeline Deployment",
        handle: "hanif.systems",
        category: "system",
        categoryLabel: "Systems & Cloud",
        image: "https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?auto=format&fit=crop&w=800&q=80",
        likes: 137,
        description: "Sistem otomasi integrasi dan pengujian kode otomatis dari repository GitHub langsung ke server cloud.",
        tags: ["GitHub Actions", "Docker", "AWS"],
        demoUrl: "https://github.com/hnfdzz",
        icon: "git-branch"
    }
];