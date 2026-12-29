// Smart Matching, Eligibility Checker, Expired Detection & Skill Gap Analyzer

export const LEARNING_CATALOG = {
  'TypeScript': {
    resource: 'TypeScript Handbook & React Strict Typing',
    duration: '4 hrs',
    keyword: 'Strict TypeScript Interfaces',
  },
  'PostgreSQL': {
    resource: 'Relational Schema Design & Indexing in Postgres',
    duration: '5 hrs',
    keyword: 'PostgreSQL Query Optimization',
  },
  'Docker': {
    resource: 'Containerizing Web Apps with Docker Compose',
    duration: '3.5 hrs',
    keyword: 'Dockerized CI/CD Workflows',
  },
  'System Design': {
    resource: 'API Rate Limiting, Caching & Queue Basics',
    duration: '6 hrs',
    keyword: 'Distributed Caching & REST Architecture',
  },
  'Supabase': {
    resource: 'Row-Level Security & Auth Policies in Supabase',
    duration: '3 hrs',
    keyword: 'Supabase RLS & Auth Integration',
  },
  'Next.js': {
    resource: 'App Router, Server Actions & SSR Patterns',
    duration: '5 hrs',
    keyword: 'Next.js App Router & SSR',
  },
  'Python': {
    resource: 'FastAPI & Async Data Pipelines in Python',
    duration: '4.5 hrs',
    keyword: 'FastAPI Microservices',
  },
  'Figma': {
    resource: 'Component Tokens & Auto-Layout Handoff',
    duration: '2.5 hrs',
    keyword: 'Design Systems & Figma Tokens',
  },
  'GraphQL': {
    resource: 'Typed Schemas & Caching with GraphQL',
    duration: '3.5 hrs',
    keyword: 'GraphQL Schema Federation',
  },
  'AWS': {
    resource: 'S3, Lambda & Serverless Deployment Fundamentals',
    duration: '5 hrs',
    keyword: 'AWS Serverless Infrastructure',
  },
  'Vector DBs': {
    resource: 'pgvector, Embeddings & Semantic Retrieval Indexing',
    duration: '4 hrs',
    keyword: 'Vector Similarity Search & RAG',
  },
  'Cloud Security': {
    resource: 'IAM Least-Privilege, Secrets & Container Hardening',
    duration: '4.5 hrs',
    keyword: 'Cloud IAM & Runtime Posture',
  },
  'Linux': {
    resource: 'Process Telemetry, Networking & Shell Automation',
    duration: '3.5 hrs',
    keyword: 'Linux Systems & Bash Automation',
  },
  'Kubernetes': {
    resource: 'Pods, Deployments & Zero-Downtime Rollouts',
    duration: '5.5 hrs',
    keyword: 'Kubernetes Orchestration & Helm',
  },
  'CI/CD': {
    resource: 'Automated Testing, Caching & Release Gates',
    duration: '3 hrs',
    keyword: 'GitHub Actions CI/CD Pipelines',
  },
  'Power BI': {
    resource: 'DAX Modeling & Operational Telemetry Dashboards',
    duration: '4 hrs',
    keyword: 'BI Data Modeling & KPI Reporting',
  },
  'Time-Series DB': {
    resource: 'TimescaleDB & High-Frequency Sensor Aggregations',
    duration: '3.5 hrs',
    keyword: 'Time-Series Telemetry Pipelines',
  },
  'Tailwind CSS': {
    resource: 'Responsive Design Tokens & Accessible Utility Architecture',
    duration: '2.5 hrs',
    keyword: 'Tailwind CSS Design Systems',
  },
  'Accessibility': {
    resource: 'WCAG 2.2 AA Keyboard Focus & ARIA Patterns',
    duration: '3 hrs',
    keyword: 'WCAG 2.2 Accessible UI Engineering',
  },
  'Machine Learning': {
    resource: 'Scikit-Learn Regression, Cross-Validation & Drift Checks',
    duration: '5 hrs',
    keyword: 'Supervised ML & Feature Engineering',
  },
  'FastAPI': {
    resource: 'Pydantic Validation & Async Python API Services',
    duration: '3.5 hrs',
    keyword: 'FastAPI Async REST Services',
  },
};

function getTodayStart() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
}

function normalizeSkillToken(skill) {
  const raw = String(skill || '').trim().toLowerCase();
  const compact = raw.replace(/[.\-_\s]+/g, '');
  const aliases = {
    reactjs: 'react',
    react: 'react',
    nextjs: 'nextjs',
    nodejs: 'node',
    node: 'node',
    javascript: 'javascript',
    js: 'javascript',
    typescript: 'typescript',
    ts: 'typescript',
    postgresql: 'postgresql',
    postgres: 'postgresql',
    psql: 'postgresql',
    tailwind: 'tailwindcss',
    tailwindcss: 'tailwindcss',
    restapi: 'restapis',
    restapis: 'restapis',
    ml: 'machinelearning',
    machinelearning: 'machinelearning',
  };
  return aliases[compact] || raw;
}

export function isJobExpired(expiryDateStr, referenceDate = getTodayStart()) {
  if (!expiryDateStr) return false;
  const clean = String(expiryDateStr).trim().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) return false;
  const expiry = new Date(clean + 'T23:59:59');
  if (Number.isNaN(expiry.getTime())) return false;
  return expiry < referenceDate;
}

export function getDaysUntilExpiry(expiryDateStr, referenceDate = getTodayStart()) {
  if (!expiryDateStr) return 0;
  const clean = String(expiryDateStr).trim().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) return 0;
  const expiry = new Date(clean + 'T23:59:59');
  if (Number.isNaN(expiry.getTime())) return 0;
  const diffMs = expiry.getTime() - referenceDate.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function evaluateJobMatch(student, job) {
  const studentSkills = Array.isArray(student?.skills) ? student.skills : [];
  const requiredSkills = Array.isArray(job?.skills_required) ? job.skills_required : [];
  const studentSkillsNorm = new Set(studentSkills.map(normalizeSkillToken));
  const matchedSkills = [];
  const missingSkills = [];

  for (const reqSkill of requiredSkills) {
    if (studentSkillsNorm.has(normalizeSkillToken(reqSkill))) {
      matchedSkills.push(reqSkill);
    } else {
      missingSkills.push(reqSkill);
    }
  }

  const skillRatio =
    requiredSkills.length > 0 ? matchedSkills.length / requiredSkills.length : 1;

  const minCgpa = Number(job?.eligibility_criteria?.min_cgpa ?? 0);
  const studentCgpa = Number(student?.cgpa ?? 0);
  const eligibleBatches = Array.isArray(job?.eligibility_criteria?.eligible_batches)
    ? job.eligibility_criteria.eligible_batches
    : [];

  const cgpaPassed = studentCgpa >= minCgpa;
  const batchPassed =
    eligibleBatches.length === 0 || eligibleBatches.includes(Number(student?.batch));
  const studentCity = String(student?.city || '').trim().toLowerCase();
  const studentDistrict = String(student?.district || '').trim().toLowerCase();
  const jobCity = String(job?.city || '').trim().toLowerCase();
  const jobDistrict = String(job?.district || '').trim().toLowerCase();

  const locationMatch =
    job?.work_mode === 'Remote' ||
    (studentCity && jobCity.includes(studentCity)) ||
    (studentDistrict && jobDistrict && jobDistrict === studentDistrict);

  // Weighted match score (0 - 100)
  // Skills: 60 pts, CGPA: 20 pts, Batch: 10 pts, Location/Mode alignment: 10 pts
  const skillScore = Math.round(skillRatio * 60);
  const cgpaScore = cgpaPassed
    ? 20
    : minCgpa > 0
      ? Math.max(0, Math.round((studentCgpa / minCgpa) * 14))
      : 20;
  const batchScore = batchPassed ? 10 : 0;
  const locationScore = locationMatch ? 10 : 4;

  const matchPercentage = Math.min(100, Math.max(0, skillScore + cgpaScore + batchScore + locationScore));
  const isEligible = cgpaPassed && batchPassed;

  // Build actionable resume suggestions & learning paths for missing skills
  const learningSuggestions = missingSkills.map((skill) => {
    const entry = LEARNING_CATALOG[skill] || {
      resource: `${skill} Practical Project & Documentation Walkthrough`,
      duration: '3 hrs',
      keyword: `${skill} Production Experience`,
    };
    return {
      skill,
      ...entry,
    };
  });

  const resumeKeywords = [
    ...missingSkills.map((s) => (LEARNING_CATALOG[s]?.keyword ? LEARNING_CATALOG[s].keyword : s)),
    ...(job?.is_internship ? ['Quantified Project Metrics'] : ['Production Deployment & Testing']),
  ];

  return {
    matchPercentage,
    isEligible,
    cgpaPassed,
    batchPassed,
    locationMatch,
    matchedSkills,
    missingSkills,
    learningSuggestions,
    resumeKeywords,
  };
}
