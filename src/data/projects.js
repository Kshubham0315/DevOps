export const PROJECT_CATEGORIES = [
  'All',
  'Web Apps',
  'Cloud & DevOps',
  'AI / ML',
  'Data Engineering',
  'Developer Tools',
];

export const PROJECTS = [
  {
    id: 'proj-1',
    title: 'Serverless Campus Event Check-In (Demo)',
    description:
      'Sample student project: QR-based attendance tracker with static React frontend, role-based views, and CSV export.',
    category: 'Web Apps',
    stack: ['React', 'Vite', 'CSS3', 'QR Code'],
    author: 'Aarav Mehta (Demo)',
    githubUrl: 'https://github.com/topics/react-student-project',
    liveDemoUrl: '#demo-preview',
    isDemo: true,
  },
  {
    id: 'proj-2',
    title: 'Terraform S3 + CloudFront Static Deployer (Demo)',
    description:
      'Sample student project: Reusable Terraform module configuring S3 private bucket, CloudFront OAC, and GitHub OIDC role.',
    category: 'Cloud & DevOps',
    stack: ['Terraform', 'AWS S3', 'CloudFront', 'GitHub Actions'],
    author: 'Priya Nair (Demo)',
    githubUrl: 'https://github.com/topics/terraform-aws',
    liveDemoUrl: null,
    isDemo: true,
  },
  {
    id: 'proj-3',
    title: 'Smart Syllabus Summarizer & Quizzer (Demo)',
    description:
      'Sample student project: NLP pipeline extracting key concepts from lecture notes to generate spaced-repetition flashcards.',
    category: 'AI / ML',
    stack: ['Python', 'FastAPI', 'Scikit-Learn', 'React'],
    author: 'Rohan Kulkarni (Demo)',
    githubUrl: 'https://github.com/topics/nlp-python',
    liveDemoUrl: '#demo-preview',
    isDemo: true,
  },
  {
    id: 'proj-4',
    title: 'Placement Prep Telemetry Pipeline (Demo)',
    description:
      'Sample student project: Automated ETL workflow aggregating coding practice metrics and visualizing weekly consistency.',
    category: 'Data Engineering',
    stack: ['Python', 'PostgreSQL', 'dbt', 'Apache Airflow'],
    author: 'Sneha Iyer (Demo)',
    githubUrl: 'https://github.com/topics/data-engineering',
    liveDemoUrl: null,
    isDemo: true,
  },
  {
    id: 'proj-5',
    title: 'Accessible Component Kit for Student Clubs (Demo)',
    description:
      'Sample student project: Zero-dependency WCAG-compliant modal, tabs, and filter primitives tailored for university portals.',
    category: 'Developer Tools',
    stack: ['JavaScript', 'CSS Variables', 'ARIA', 'Vitest'],
    author: 'Kabir Sharma (Demo)',
    githubUrl: 'https://github.com/topics/design-system',
    liveDemoUrl: '#demo-preview',
    isDemo: true,
  },
  {
    id: 'proj-6',
    title: 'CloudWatch Cost & Latency Alert Bot (Demo)',
    description:
      'Sample student project: Lightweight anomaly detector that parses static site metrics and formats concise daily digests.',
    category: 'Cloud & DevOps',
    stack: ['AWS Lambda', 'CloudWatch', 'Python', 'IAM'],
    author: 'Ananya Verma (Demo)',
    githubUrl: 'https://github.com/topics/aws-cloudwatch',
    liveDemoUrl: null,
    isDemo: true,
  },
];
