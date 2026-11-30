import type { Job } from "@/types/jobs"

export const INDIAN_SEED_JOBS: Job[] = [
  {
    job_id: "in-job-101",
    title: "SDE-2 (Backend - Go & Kafka)",
    company: "Zepto",
    location: "Bengaluru (HSR Layout)",
    employment_type: "Full-time",
    experience_required: "3 - 6 Years",
    salary_range: "₹28,00,000 - ₹42,00,000 + ESOPs",
    created_at: new Date(Date.now() - 4 * 86400000),
    description:
      "Scale our 10-minute order dispatch routing and low-latency inventory locking systems. Handling 25,000+ RPS during peak IPL surges.",
    status: "active",
    total_applications: 38,
    shortlisted: 9,
    rejected: 14,
    in_progress: 15,
    benefits: ["Comprehensive Medical Insurance for Family", "Flexible WFH Policy", "Meal Coupons & Swag", "Annual ESOP Refresh"],
    requirements: [
      "B.Tech/M.Tech in CS from Tier-1/Tier-2 institute",
      "Hands-on production experience in Golang or Java 17+",
      "Deep understanding of distributed consensus, Kafka partitioning, and Redis caching",
      "Notice period: Preference for <= 30 days or serving notice",
    ],
    skills_required: ["Go", "Kafka", "PostgreSQL", "Redis", "Distributed Systems", "Docker", "Kubernetes"],
    mode_of_work: "Hybrid (3 days in office)",
    metadata: { created_by: "Talent Acquisition", last_modified_by: "Alex Rivera" },
  },
  {
    job_id: "in-job-102",
    title: "Lead Frontend Engineer (Next.js & Design Systems)",
    company: "Razorpay",
    location: "Bengaluru (Koramangala)",
    employment_type: "Full-time",
    experience_required: "5 - 8 Years",
    salary_range: "₹38,00,000 - ₹55,00,000",
    created_at: new Date(Date.now() - 6 * 86400000),
    description:
      "Own checkout SDK performance, micro-frontend architecture, and web vitals for millions of merchants across India & Southeast Asia.",
    status: "active",
    total_applications: 42,
    shortlisted: 11,
    rejected: 20,
    in_progress: 11,
    benefits: ["Unlimited PTO", "Generous Wellness Allowance", "Parental & Childcare Leaves", "Top-tier Health Insurance"],
    requirements: [
      "Expertise in React 19, Next.js App Router, TypeScript, and state management",
      "Obsession with 60fps rendering, sub-100ms INP, and bundle size optimization",
      "Prior experience building reusable component libraries",
    ],
    skills_required: ["React", "TypeScript", "Next.js", "Tailwind CSS", "Micro-frontends", "Web Vitals"],
    mode_of_work: "Hybrid",
    metadata: { created_by: "Engineering Hiring", last_modified_by: "Dana Sterling" },
  },
  {
    job_id: "in-job-103",
    title: "Staff SRE / Platform Architect",
    company: "Swiggy",
    location: "Bengaluru (Bellandur)",
    employment_type: "Full-time",
    experience_required: "7 - 11 Years",
    salary_range: "₹52,00,000 - ₹70,00,000 + Stock",
    created_at: new Date(Date.now() - 10 * 86400000),
    description:
      "Architect multi-region Kubernetes clusters on AWS, automated chaos engineering drills, and telemetry infrastructure handling billions of daily events.",
    status: "active",
    total_applications: 19,
    shortlisted: 4,
    rejected: 10,
    in_progress: 5,
    benefits: ["Swiggy One Subscriptions", "Executive Healthcare", "Relocation Support to Bangalore", "Annual Sabbaticals"],
    requirements: [
      "Extensive experience running production EKS/GKE clusters at scale",
      "Mastery over Terraform/Pulumi, Istio service mesh, and Prometheus/Grafana",
      "Proven track record of maintaining 99.99% SLA during flash sales",
    ],
    skills_required: ["Kubernetes", "AWS", "Terraform", "Istio", "Golang", "Observability", "Prometheus"],
    mode_of_work: "On-site / Bangalore",
    metadata: { created_by: "Infrastructure Lead", last_modified_by: "Alex Rivera" },
  },
  {
    job_id: "in-job-104",
    title: "Product Manager - UPI & Checkout Flows",
    company: "CRED",
    location: "Bengaluru (Indiranagar)",
    employment_type: "Full-time",
    experience_required: "4 - 7 Years",
    salary_range: "₹34,00,000 - ₹50,00,000 + CRED ESOPs",
    created_at: new Date(Date.now() - 14 * 86400000),
    description:
      "Design seamless peer-to-merchant payment experiences, RuPay credit card linking, and zero-friction UPI auto-pay mandates.",
    status: "active",
    total_applications: 27,
    shortlisted: 6,
    rejected: 15,
    in_progress: 6,
    benefits: ["Zero-interest Personal Loans", "Premium Health Shield", "Catered Gourmet Meals", "Apple Workstation"],
    requirements: [
      "Prior product ownership in Fintech, NPCI guidelines, or Payment Gateway rails",
      "Data-driven experimentation with Mixpanel/Amplitude and SQL fluency",
      "High design aesthetics and UX writing standards",
    ],
    skills_required: ["Product Strategy", "Fintech / UPI", "Wireframing", "SQL", "A/B Testing", "NPCI Compliance"],
    mode_of_work: "On-site / Bangalore",
    metadata: { created_by: "Product Group", last_modified_by: "Marcus Brody" },
  },
]

export const INDIAN_SEED_PROFILES = [
  {
    _id: "in-prof-1",
    filename: "Rohan_Sharma_SDE2_Go.pdf",
    filelink: "https://example.com/resumes/rohan_sharma.pdf",
    uploaded_at: new Date(Date.now() - 1 * 86400000).toISOString(),
    analysis: {
      name: "Rohan Sharma",
      email: "rohan.sharma.tech@gmail.com",
      key_skills: ["Golang", "Kafka", "PostgreSQL", "Redis", "Docker", "gRPC", "Microservices"],
      experience_years: 5,
      education_details: [
        {
          degree: "B.Tech in Computer Science & Engineering",
          major: "Computer Science",
          institute: "IIT Delhi",
          graduation_year: "2020",
          location: "New Delhi",
        },
      ],
      work_experience_details: [
        {
          company: "Swiggy (Instamart Pod)",
          position: "Software Engineer II",
          dates: "2022 - Present",
          responsibilities: [
            "Engineered high-throughput inventory allocation service in Go, reducing checkout p99 latency from 240ms to 42ms.",
            "Designed Kafka consumer groups processing 15M order telemetry events daily with zero message loss.",
            "Mentored 3 junior developers and instituted automated integration tests with Testcontainers.",
          ],
          location: "Bengaluru",
        },
        {
          company: "Infosys Labs",
          position: "Systems Engineer",
          dates: "2020 - 2022",
          responsibilities: [
            "Built RESTful microservices using Spring Boot and PostgreSQL for European banking clients.",
          ],
          location: "Pune",
        },
      ],
    },
    aiAnalysis: "Exceptional backend fundamentals. Strong concurrency control in Golang and deep Kafka knowledge. Notice period: 30 days (negotiable buy-out). Current CTC: ₹22 LPA, Expected: ₹34 LPA.",
    companyFeedback: ["Cleared LLD round with 4.8/5 score.", "Prompt and articulate in system design trade-offs."],
  },
  {
    _id: "in-prof-2",
    filename: "Ananya_Iyer_Lead_Frontend.pdf",
    filelink: "https://example.com/resumes/ananya_iyer.pdf",
    uploaded_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    analysis: {
      name: "Ananya Iyer",
      email: "ananya.iyer.dev@gmail.com",
      key_skills: ["React", "Next.js", "TypeScript", "Tailwind CSS", "GraphQL", "Web Vitals", "Jest"],
      experience_years: 6,
      education_details: [
        {
          degree: "B.E. in Electronics & Communication",
          major: "Electronics & CS",
          institute: "BITS Pilani (Goa Campus)",
          graduation_year: "2019",
          location: "Goa",
        },
      ],
      work_experience_details: [
        {
          company: "CRED",
          position: "Senior Frontend Engineer",
          dates: "2022 - Present",
          responsibilities: [
            "Architected web payment checkout portal using Next.js 14 and TypeScript, achieving 99+ Core Web Vitals score.",
            "Created internal UI component design system adopted by 14 cross-functional product squads.",
          ],
          location: "Bengaluru",
        },
        {
          company: "Urban Company",
          position: "Software Development Engineer (Frontend)",
          dates: "2019 - 2022",
          responsibilities: [
            "Revamped service booking funnel leading to a 14% lift in completed checkout conversions.",
          ],
          location: "Gurgaon",
        },
      ],
    },
    aiAnalysis: "Top-tier frontend talent with rare design sensibility and web performance mastery. Notice period: Serving Notice (Last Working Day in 15 days). Ideal immediate joiner for lead role.",
    companyFeedback: ["Architecture presentation was flawless.", "Strong candidate consensus from panel."],
  },
  {
    _id: "in-prof-3",
    filename: "Siddharth_Nair_Platform_SRE.pdf",
    filelink: "https://example.com/resumes/siddharth_nair.pdf",
    uploaded_at: new Date(Date.now() - 3 * 86400000).toISOString(),
    analysis: {
      name: "Siddharth Nair",
      email: "siddharth.nair.cloud@yahoo.com",
      key_skills: ["Kubernetes", "AWS", "Terraform", "Helm", "Prometheus", "Grafana", "Python", "CI/CD"],
      experience_years: 4,
      education_details: [
        {
          degree: "B.Tech in Information Technology",
          major: "Information Technology",
          institute: "NIT Trichy",
          graduation_year: "2021",
          location: "Tiruchirappalli",
        },
      ],
      work_experience_details: [
        {
          company: "Flipkart",
          position: "Cloud Infrastructure Engineer",
          dates: "2021 - Present",
          responsibilities: [
            "Managed 120-node Kubernetes clusters supporting Big Billion Days traffic peaks with zero unhandled downtime.",
            "Automated infrastructure provisioning via Terraform and GitOps with ArgoCD.",
          ],
          location: "Bengaluru",
        },
      ],
    },
    aiAnalysis: "Robust infrastructure background. Hands-on experience with high-scale Indian e-commerce sale events. Notice period: 60 days. Open to relocation to Bengaluru.",
    companyFeedback: ["Strong Linux internals and network debugging skills."],
  },
  {
    _id: "in-prof-4",
    filename: "Priya_Venkatesh_Data_Platform.pdf",
    filelink: "https://example.com/resumes/priya_venkatesh.pdf",
    uploaded_at: new Date(Date.now() - 4 * 86400000).toISOString(),
    analysis: {
      name: "Priya Venkatesh",
      email: "priya.v.data@gmail.com",
      key_skills: ["Apache Spark", "Python", "Snowflake", "dbt", "Airflow", "SQL", "Databricks"],
      experience_years: 5,
      education_details: [
        {
          degree: "B.Tech in Computer Science",
          major: "Computer Science",
          institute: "IIIT Hyderabad",
          graduation_year: "2020",
          location: "Hyderabad",
        },
      ],
      work_experience_details: [
        {
          company: "Zomato",
          position: "Data Engineer II",
          dates: "2022 - Present",
          responsibilities: [
            "Built streaming ETL pipelines with PySpark and Delta Lake handling restaurant partner clickstream data.",
            "Optimized heavy reporting queries in Snowflake, slashing compute expenses by ₹18 Lakhs annually.",
          ],
          location: "Gurgaon",
        },
      ],
    },
    aiAnalysis: "Solid analytical chops and pipeline reliability engineer. Notice period: 30 days. Strong fit for Data Platform requisitions.",
    companyFeedback: ["Clean SQL logic and clear explanation of Delta Lake partitioning."],
  },
  {
    _id: "in-prof-5",
    filename: "Vikramaditya_Rao_Staff_Backend.pdf",
    filelink: "https://example.com/resumes/vikram_rao.pdf",
    uploaded_at: new Date(Date.now() - 5 * 86400000).toISOString(),
    analysis: {
      name: "Vikramaditya Rao",
      email: "vikramaditya.rao@outlook.com",
      key_skills: ["Java", "Spring Boot", "Cassandra", "PostgreSQL", "Kafka", "Distributed Systems", "AWS"],
      experience_years: 7,
      education_details: [
        {
          degree: "B.Tech in Computer Engineering",
          major: "Computer Engineering",
          institute: "DTU (Delhi Technological University)",
          graduation_year: "2018",
          location: "New Delhi",
        },
      ],
      work_experience_details: [
        {
          company: "PhonePe",
          position: "Staff Software Engineer",
          dates: "2021 - Present",
          responsibilities: [
            "Architected merchant settlement and transaction reconciliation engine processing ₹8,000+ Cr monthly throughput.",
            "Enforced strict idempotency patterns and zero-data-loss dual-entry ledgers.",
          ],
          location: "Bengaluru",
        },
      ],
    },
    aiAnalysis: "Heavyweight fintech engineer. Proven capability with high-concurrency ledger systems. Notice period: 60 days. Expected CTC: ₹65 LPA.",
    companyFeedback: ["Top quartile system design performance."],
  },
]

export const INDIAN_SEED_CANDIDATES = [
  {
    filename: "Rohan_Sharma_SDE2_Go.pdf",
    name: "Rohan Sharma",
    email: "rohan.sharma.tech@gmail.com",
    matchAnalysis: {
      matchPercentage: 94,
      matchingSkills: ["Go", "Kafka", "PostgreSQL", "Redis", "Distributed Systems", "Docker"],
      missingRequirements: ["Kubernetes Operator Development"],
      experienceMatch: true,
      educationMatch: true,
      overallAssessment: "Strong match for Zepto SDE-2. 5 years building high-throughput microservices at Swiggy Instamart.",
    },
    analysis: {
      key_skills: ["Go", "Kafka", "PostgreSQL", "Redis", "Distributed Systems", "Docker"],
      education_details: [
        {
          degree: "B.Tech",
          major: "Computer Science",
          institute: "IIT Delhi",
        },
      ],
      work_experience_details: [
        {
          company: "Swiggy",
          position: "SDE-2",
          responsibilities: ["Inventory microservices in Go", "Kafka event streaming"],
        },
      ],
      experience_years: 5,
    },
    tracking: {
      status: "interview_scheduled",
      stage: "Technical Deep-Dive",
      notes: "Notice period: 30 days. Current CTC: ₹22 LPA.",
      updatedAt: new Date().toISOString(),
    },
  },
  {
    filename: "Ananya_Iyer_Lead_Frontend.pdf",
    name: "Ananya Iyer",
    email: "ananya.iyer.dev@gmail.com",
    matchAnalysis: {
      matchPercentage: 91,
      matchingSkills: ["React", "TypeScript", "Next.js", "Tailwind CSS", "Micro-frontends", "Web Vitals"],
      missingRequirements: [],
      experienceMatch: true,
      educationMatch: true,
      overallAssessment: "Exceptional frontend leader from CRED. Built component design systems and payment funnels.",
    },
    analysis: {
      key_skills: ["React", "TypeScript", "Next.js", "Tailwind CSS", "GraphQL"],
      education_details: [
        {
          degree: "B.E.",
          major: "Electronics & CS",
          institute: "BITS Pilani",
        },
      ],
      work_experience_details: [
        {
          company: "CRED",
          position: "Senior Frontend Engineer",
          responsibilities: ["Checkout UI architecture", "Design system lead"],
        },
      ],
      experience_years: 6,
    },
    tracking: {
      status: "approved",
      stage: "Offer Extended",
      notes: "Serving notice - LWD: 15 days.",
      updatedAt: new Date().toISOString(),
    },
  },
  {
    filename: "Siddharth_Nair_Platform_SRE.pdf",
    name: "Siddharth Nair",
    email: "siddharth.nair.cloud@yahoo.com",
    matchAnalysis: {
      matchPercentage: 86,
      matchingSkills: ["Kubernetes", "AWS", "Terraform", "Istio", "Prometheus", "CI/CD"],
      missingRequirements: ["Golang Internal Tooling"],
      experienceMatch: true,
      educationMatch: true,
      overallAssessment: "Solid cloud engineer. Managed Big Billion Days Kubernetes clusters at Flipkart.",
    },
    analysis: {
      key_skills: ["Kubernetes", "AWS", "Terraform", "Prometheus", "Python"],
      education_details: [
        {
          degree: "B.Tech",
          major: "Information Technology",
          institute: "NIT Trichy",
        },
      ],
      work_experience_details: [
        {
          company: "Flipkart",
          position: "Cloud Infrastructure Engineer",
          responsibilities: ["EKS fleet management", "GitOps Terraform pipelines"],
        },
      ],
      experience_years: 4,
    },
    tracking: {
      status: "shortlisted",
      stage: "Screening",
      notes: "Immediate joiner upon offer.",
      updatedAt: new Date().toISOString(),
    },
  },
  {
    filename: "Priya_Venkatesh_Data_Platform.pdf",
    name: "Priya Venkatesh",
    email: "priya.v.data@gmail.com",
    matchAnalysis: {
      matchPercentage: 82,
      matchingSkills: ["Python", "Apache Spark", "SQL", "Snowflake", "Airflow"],
      missingRequirements: ["Flink Real-time Analytics"],
      experienceMatch: true,
      educationMatch: true,
      overallAssessment: "Skilled data engineer from Zomato. Built batch & streaming data pipelines.",
    },
    analysis: {
      key_skills: ["Apache Spark", "Python", "Snowflake", "dbt", "Airflow"],
      education_details: [
        {
          degree: "B.Tech",
          major: "Computer Science",
          institute: "IIIT Hyderabad",
        },
      ],
      work_experience_details: [
        {
          company: "Zomato",
          position: "Data Engineer II",
          responsibilities: ["PySpark clickstream pipelines", "Snowflake optimization"],
        },
      ],
      experience_years: 5,
    },
    tracking: {
      status: "pending",
      stage: "Applied",
      notes: "Notice period: 30 days.",
      updatedAt: new Date().toISOString(),
    },
  },
  {
    filename: "Vikramaditya_Rao_Staff_Backend.pdf",
    name: "Vikramaditya Rao",
    email: "vikramaditya.rao@outlook.com",
    matchAnalysis: {
      matchPercentage: 88,
      matchingSkills: ["Java", "Spring Boot", "Kafka", "PostgreSQL", "Distributed Systems"],
      missingRequirements: ["Golang"],
      experienceMatch: true,
      educationMatch: true,
      overallAssessment: "Staff engineer from PhonePe. Led settlement reconciliation engines.",
    },
    analysis: {
      key_skills: ["Java", "Spring Boot", "Cassandra", "PostgreSQL", "Kafka"],
      education_details: [
        {
          degree: "B.Tech",
          major: "Computer Engineering",
          institute: "DTU Delhi",
        },
      ],
      work_experience_details: [
        {
          company: "PhonePe",
          position: "Staff Software Engineer",
          responsibilities: ["₹8,000 Cr monthly throughput ledger architecture"],
        },
      ],
      experience_years: 7,
    },
    tracking: {
      status: "rate_confirmed",
      stage: "Final Debrief",
      notes: "Notice: 60 days.",
      updatedAt: new Date().toISOString(),
    },
  },
]

export const INDIAN_SEED_INTERVIEWS = [
  {
    id: "in-int-1",
    candidateName: "Rohan Sharma",
    candidateEmail: "rohan.sharma.tech@gmail.com",
    jobTitle: "SDE-2 (Backend - Go & Kafka)",
    jobId: "in-job-101",
    candidateFilename: "Rohan_Sharma_SDE2_Go.pdf",
    stage: "Technical Deep-Dive",
    scheduledFor: "Today, 3:30 PM IST",
    durationMinutes: 60,
    interviewerName: "Karthik Subramanian",
    interviewerRole: "Principal Architect (Zepto)",
    meetingUrl: "https://meet.google.com/ind-hire-blr",
    status: "scheduled",
    scorecardSubmitted: false,
    candidateSalary: "Current: ₹22 LPA | Expected: ₹34 LPA (Notice: 30 days)",
    recruiterNotes: "Ex-Swiggy Instamart pod. Strong concurrency and Kafka chops. Looking for high ownership.",
  },
  {
    id: "in-int-2",
    candidateName: "Ananya Iyer",
    candidateEmail: "ananya.iyer.dev@gmail.com",
    jobTitle: "Lead Frontend Engineer",
    jobId: "in-job-102",
    candidateFilename: "Ananya_Iyer_Lead_Frontend.pdf",
    stage: "System Architecture",
    scheduledFor: "Today, 5:00 PM IST",
    durationMinutes: 60,
    interviewerName: "Deepak Choudhary",
    interviewerRole: "Engineering Director (Razorpay)",
    meetingUrl: "https://meet.google.com/ind-razor-tech",
    status: "needs_scorecard",
    scorecardSubmitted: false,
    candidateSalary: "Current: ₹28 LPA | Expected: ₹46 LPA (Serving Notice - LWD: 15 days)",
    recruiterNotes: "Cleared Machine Coding with flying colors. Panel needs to evaluate frontend micro-architecture design.",
  },
  {
    id: "in-int-3",
    candidateName: "Siddharth Nair",
    candidateEmail: "siddharth.nair.cloud@yahoo.com",
    jobTitle: "Staff SRE / Platform Architect",
    jobId: "in-job-103",
    candidateFilename: "Siddharth_Nair_Platform_SRE.pdf",
    stage: "Technical Deep-Dive",
    scheduledFor: "Tomorrow, 11:30 AM IST",
    durationMinutes: 45,
    interviewerName: "Suresh Menon",
    interviewerRole: "Cloud Platform Lead (Swiggy)",
    meetingUrl: "https://meet.google.com/ind-swiggy-infra",
    status: "scheduled",
    scorecardSubmitted: false,
    candidateSalary: "Current: ₹38 LPA | Expected: ₹58 LPA",
    recruiterNotes: "Ex-Flipkart Big Billion Days infra experience. Evaluate Kubernetes troubleshooting and incident response.",
  },
  {
    id: "in-int-4",
    candidateName: "Priya Venkatesh",
    candidateEmail: "priya.v.data@gmail.com",
    jobTitle: "Senior Data Platform Engineer",
    jobId: "in-job-101",
    candidateFilename: "Priya_Venkatesh_Data_Platform.pdf",
    stage: "Screening Call",
    scheduledFor: "Yesterday",
    durationMinutes: 30,
    interviewerName: "Aditi Sen",
    interviewerRole: "Head of Talent Acquisition",
    meetingUrl: "https://meet.google.com/ind-hire-data",
    status: "completed",
    scorecardSubmitted: true,
    candidateSalary: "Current: ₹20 LPA | Expected: ₹32 LPA",
    recruiterNotes: "Clear communication, verified reasons for transition. Ready for technical round.",
  },
]

export const INDIAN_SEED_OFFERS = [
  {
    id: "in-off-1",
    candidateName: "Ananya Iyer",
    candidateEmail: "ananya.iyer.dev@gmail.com",
    jobTitle: "Lead Frontend Engineer",
    department: "Checkout & Payments Experience",
    baseSalary: 4200000,
    equityShares: "₹16,00,000 ESOPs (4-yr vest, 1-yr cliff)",
    signingBonus: 400000,
    targetStartDate: "March 16, 2026",
    reportingManager: "Deepak Choudhary (VP Engineering)",
    status: "approved",
    approvedByHiringManager: true,
    approvedByFinance: true,
  },
  {
    id: "in-off-2",
    candidateName: "Rohan Sharma",
    candidateEmail: "rohan.sharma.tech@gmail.com",
    jobTitle: "SDE-2 (Backend - Core Logistics)",
    department: "Supply Chain & Dark Store Pod",
    baseSalary: 3200000,
    equityShares: "₹10,00,000 ESOPs",
    signingBonus: 300000,
    targetStartDate: "April 1, 2026",
    reportingManager: "Karthik Subramanian (Director of Engineering)",
    status: "sent",
    approvedByHiringManager: true,
    approvedByFinance: true,
    sentAt: "Yesterday, 6:30 PM",
  },
  {
    id: "in-off-3",
    candidateName: "Siddharth Nair",
    candidateEmail: "siddharth.nair.cloud@yahoo.com",
    jobTitle: "Senior Platform / SRE",
    department: "Core Infrastructure",
    baseSalary: 3600000,
    equityShares: "₹12,00,000 Stock Grants",
    signingBonus: 250000,
    targetStartDate: "April 15, 2026",
    reportingManager: "Suresh Menon (Head of SRE)",
    status: "pending_approval",
    approvedByHiringManager: true,
    approvedByFinance: false,
  },
  {
    id: "in-off-4",
    candidateName: "Vikramaditya Rao",
    candidateEmail: "vikramaditya.rao@outlook.com",
    jobTitle: "Staff Systems Architect",
    department: "High Throughput Ledger",
    baseSalary: 5500000,
    equityShares: "₹25,00,000 ESOPs",
    signingBonus: 500000,
    targetStartDate: "May 2, 2026",
    reportingManager: "Tanmay Agarwal (CTO)",
    status: "signed",
    approvedByHiringManager: true,
    approvedByFinance: true,
    sentAt: "Feb 20, 2026",
    signedAt: "Feb 23, 2026",
  },
]

// End-to-end lookup helpers
export function getSeedJob(jobId: string): Job | undefined {
  return INDIAN_SEED_JOBS.find((j) => j.job_id === jobId) || INDIAN_SEED_JOBS[0]
}

export function getSeedCandidates(): any[] {
  return INDIAN_SEED_CANDIDATES
}

export function getSeedProfile(filename: string) {
  const decoded = decodeURIComponent(filename)
  return (
    INDIAN_SEED_PROFILES.find((p) => p.filename === decoded || p.filename === filename) ||
    INDIAN_SEED_PROFILES[0]
  )
}
