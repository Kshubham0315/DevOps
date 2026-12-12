export const LEARNING_CATEGORIES = [
  'All',
  'AWS Cloud',
  'Web Development',
  'Python',
  'Java',
  'Data Structures and Algorithms',
  'Artificial Intelligence',
  'Machine Learning',
  'DevOps',
];

export const LEARNING_LEVELS = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export const LEARNING_RESOURCES = [
  {
    id: 'res-1',
    title: 'AWS Cloud Practitioner & S3 Static Hosting Guide',
    description:
      'Official AWS training modules covering IAM fundamentals, Amazon S3 storage, CloudFront CDN, and cloud architecture basics.',
    difficulty: 'Beginner',
    category: 'AWS Cloud',
    provider: 'AWS Skill Builder',
    url: 'https://explore.skillbuilder.aws/',
  },
  {
    id: 'res-2',
    title: 'Amazon CloudFront & S3 Static Website Architecture',
    description:
      'Reference documentation on serving single-page React applications securely via Amazon S3 and CloudFront Origin Access Control.',
    difficulty: 'Intermediate',
    category: 'AWS Cloud',
    provider: 'AWS Documentation',
    url: 'https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Introduction.html',
  },
  {
    id: 'res-3',
    title: 'MDN Web Docs – Modern HTML, CSS & JavaScript',
    description:
      'Comprehensive web standards curriculum covering semantic HTML, responsive CSS Grid/Flexbox, and asynchronous JavaScript.',
    difficulty: 'Beginner',
    category: 'Web Development',
    provider: 'MDN Web Docs',
    url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development',
  },
  {
    id: 'res-4',
    title: 'React Official Documentation & Interactive Tutorials',
    description:
      'Learn component composition, hooks, state management patterns, and accessible UI architecture straight from the React team.',
    difficulty: 'Intermediate',
    category: 'Web Development',
    provider: 'React.dev',
    url: 'https://react.dev/learn',
  },
  {
    id: 'res-5',
    title: 'The Official Python Tutorial',
    description:
      'Structured introduction to Python syntax, data structures, modules, virtual environments, and standard library tools.',
    difficulty: 'Beginner',
    category: 'Python',
    provider: 'Python.org',
    url: 'https://docs.python.org/3/tutorial/',
  },
  {
    id: 'res-6',
    title: 'FastAPI Modern Python APIs',
    description:
      'Build high-performance, type-safe REST APIs in Python with automatic OpenAPI documentation and Pydantic validation.',
    difficulty: 'Intermediate',
    category: 'Python',
    provider: 'FastAPI Docs',
    url: 'https://fastapi.tiangolo.com/tutorial/',
  },
  {
    id: 'res-7',
    title: 'Dev.java – Learn Java Language & OOP',
    description:
      'Official Java learning path covering object-oriented design, collections, streams, generics, and modern Java releases.',
    difficulty: 'Beginner',
    category: 'Java',
    provider: 'Oracle Dev.java',
    url: 'https://dev.java/learn/',
  },
  {
    id: 'res-8',
    title: 'Spring Boot Guides & REST Services',
    description:
      'Hands-on task-oriented guides for building production-ready Java backend services, security filters, and data layers.',
    difficulty: 'Intermediate',
    category: 'Java',
    provider: 'Spring.io',
    url: 'https://spring.io/guides',
  },
  {
    id: 'res-9',
    title: 'VisuAlgo – Visualising Data Structures & Algorithms',
    description:
      'Interactive animations for sorting, binary trees, heaps, graph traversal, and shortest-path algorithms.',
    difficulty: 'Beginner',
    category: 'Data Structures and Algorithms',
    provider: 'VisuAlgo',
    url: 'https://visualgo.net/en',
  },
  {
    id: 'res-10',
    title: 'NeetCode 150 Roadmap & Problem Patterns',
    description:
      'Curated problem progression organized by core interview patterns: sliding window, two pointers, trees, graphs, and DP.',
    difficulty: 'Intermediate',
    category: 'Data Structures and Algorithms',
    provider: 'NeetCode',
    url: 'https://neetcode.io/roadmap',
  },
  {
    id: 'res-11',
    title: 'DeepLearning.AI – Generative AI & Prompt Engineering',
    description:
      'Foundational concepts in large language models, embeddings, retrieval-augmented generation, and responsible AI workflows.',
    difficulty: 'Intermediate',
    category: 'Artificial Intelligence',
    provider: 'DeepLearning.AI',
    url: 'https://www.deeplearning.ai/short-courses/',
  },
  {
    id: 'res-12',
    title: 'Stanford CS229 & AI Foundations Open Notes',
    description:
      'Rigorous academic exploration of search, probabilistic reasoning, optimization, and modern intelligent systems.',
    difficulty: 'Advanced',
    category: 'Artificial Intelligence',
    provider: 'Stanford Online',
    url: 'https://cs229.stanford.edu/',
  },
  {
    id: 'res-13',
    title: 'Google Machine Learning Crash Course',
    description:
      'Practical ML curriculum covering feature engineering, gradient descent, classification metrics, and neural networks.',
    difficulty: 'Beginner',
    category: 'Machine Learning',
    provider: 'Google Developers',
    url: 'https://developers.google.com/machine-learning/crash-course',
  },
  {
    id: 'res-14',
    title: 'Scikit-Learn User Guide & Model Evaluation',
    description:
      'Deep dive into supervised/unsupervised pipelines, cross-validation, hyperparameter tuning, and model persistence.',
    difficulty: 'Intermediate',
    category: 'Machine Learning',
    provider: 'Scikit-Learn',
    url: 'https://scikit-learn.org/stable/user_guide.html',
  },
  {
    id: 'res-15',
    title: 'Terraform AWS Infrastructure Tutorials',
    description:
      'Step-by-step tutorials for provisioning repeatable AWS infrastructure as code with state management and modules.',
    difficulty: 'Intermediate',
    category: 'DevOps',
    provider: 'HashiCorp Developer',
    url: 'https://developer.hashicorp.com/terraform/tutorials/aws-get-started',
  },
  {
    id: 'res-16',
    title: 'GitHub Actions CI/CD & OIDC Deployment Docs',
    description:
      'Automate builds, tests, and secure passwordless AWS deployments using GitHub Actions and OpenID Connect.',
    difficulty: 'Advanced',
    category: 'DevOps',
    provider: 'GitHub Docs',
    url: 'https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/configuring-openid-connect-in-amazon-web-services',
  },
];
