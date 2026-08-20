import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding for Axelith Insights...');

  // Clean existing database records
  await prisma.bookmark.deleteMany();
  await prisma.like.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.postTag.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.post.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();
  await prisma.newsletter.deleteMany();

  console.log('🧹 Cleaned existing database records.');

  const passwordHash = await bcrypt.hash('Password123!', 10);

  // 1. Create Users
  const adminUser = await prisma.user.create({
    data: {
      name: 'Axelith Administrator',
      username: 'admin',
      email: 'admin@axelith.io',
      passwordHash,
      role: 'ADMIN',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
      bio: 'Lead Editorial Director & Chief Technology Strategist at Axelith Insights.',
      website: 'https://axelith.io',
      github: 'https://github.com',
      twitter: 'https://twitter.com'
    }
  });

  const author1 = await prisma.user.create({
    data: {
      name: 'Alex Chen',
      username: 'alexchen',
      email: 'alex.chen@axelith.io',
      passwordHash,
      role: 'AUTHOR',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
      bio: 'Principal Staff Engineer specializing in Distributed Systems, LLMs, and High-Throughput Infrastructure.',
      github: 'https://github.com/alexchen',
      twitter: 'https://twitter.com/alexchen_dev'
    }
  });

  const author2 = await prisma.user.create({
    data: {
      name: 'Sarah Jenkins',
      username: 'sarahdev',
      email: 'sarah.dev@axelith.io',
      passwordHash,
      role: 'AUTHOR',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
      bio: 'Senior Frontend Architect passionate about React 19, Web Performance, and Modern Editorial UI Design.',
      website: 'https://sarahjenkins.dev',
      twitter: 'https://twitter.com/sarahdev_web'
    }
  });

  const author3 = await prisma.user.create({
    data: {
      name: 'Dr. Elena Rostova',
      username: 'elenaai',
      email: 'elena.ai@axelith.io',
      passwordHash,
      role: 'AUTHOR',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
      bio: 'AI Research Scientist writing about Retrieval-Augmented Generation, Autonomous Agents, and Neural Nets.',
      twitter: 'https://twitter.com/elena_ai'
    }
  });

  const regularUser = await prisma.user.create({
    data: {
      name: 'John Doe',
      username: 'johndoe',
      email: 'user@axelith.io',
      passwordHash,
      role: 'USER',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80',
      bio: 'Full-stack software developer, technology enthusiast, and avid reader.'
    }
  });

  console.log('👤 Users created successfully.');

  // 2. Create Categories
  const categories = await Promise.all([
    prisma.category.create({
      data: {
        name: 'AI & Machine Learning',
        slug: 'ai-machine-learning',
        description: 'Deep dives into artificial intelligence, LLM orchestration, neural architectures, and RAG pipelines.',
        image: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=1200&q=80'
      }
    }),
    prisma.category.create({
      data: {
        name: 'Software Engineering',
        slug: 'software-engineering',
        description: 'System design, microservices, domain-driven design, and engineering best practices.',
        image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80'
      }
    }),
    prisma.category.create({
      data: {
        name: 'Web Development',
        slug: 'web-development',
        description: 'Modern frontend frameworks, CSS architectures, web standard evolution, and browser APIs.',
        image: 'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=1200&q=80'
      }
    }),
    prisma.category.create({
      data: {
        name: 'Cloud Computing',
        slug: 'cloud-computing',
        description: 'Serverless architectures, Kubernetes orchestration, multi-cloud strategy, and edge infrastructure.',
        image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80'
      }
    }),
    prisma.category.create({
      data: {
        name: 'Cybersecurity',
        slug: 'cybersecurity',
        description: 'Zero-trust security models, application security, threat analysis, and cryptographic protocols.',
        image: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1200&q=80'
      }
    }),
    prisma.category.create({
      data: {
        name: 'Startups & Scale',
        slug: 'startups',
        description: 'Lessons from scaling engineering teams, technical co-founder insights, and product engineering.',
        image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80'
      }
    }),
    prisma.category.create({
      data: {
        name: 'Programming',
        slug: 'programming',
        description: 'In-depth explorations of modern languages including TypeScript, Rust, Go, and Python.',
        image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80'
      }
    }),
    prisma.category.create({
      data: {
        name: 'Technology Trends',
        slug: 'technology-trends',
        description: 'Perspectives on technological shifts, emerging paradigms, and the future of computing.',
        image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80'
      }
    })
  ]);

  const categoryMap = new Map(categories.map(c => [c.slug, c.id]));
  console.log('📂 Categories created successfully.');

  // 3. Create Tags
  const tagNames = [
    'AI', 'LLM', 'React', 'TypeScript', 'Node.js', 'Python', 'AWS',
    'Docker', 'Security', 'Microservices', 'System Design', 'Rust',
    'DevOps', 'GraphQL', 'Next.js', 'PostgreSQL', 'Web Development'
  ];

  const tags = await Promise.all(
    tagNames.map(name =>
      prisma.tag.create({
        data: {
          name,
          slug: name.toLowerCase().replace(/[\s.-]+/g, '-')
        }
      })
    )
  );

  const tagMap = new Map(tags.map(t => [t.name, t.id]));
  console.log('🏷️ Tags created successfully.');

  // 4. Create Articles
  const postsData = [
    {
      title: 'How Autonomous AI Agents Are Transforming Enterprise Software Development',
      slug: 'how-autonomous-ai-agents-are-transforming-enterprise-software-development',
      excerpt: 'An in-depth analysis of multi-agent LLM systems, self-healing code loops, and how modern engineering workflows are adapting to non-deterministic coding partners.',
      coverImage: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=1200&q=80',
      categorySlug: 'ai-machine-learning',
      authorId: author3.id,
      views: 4520,
      readingTime: 7,
      status: 'PUBLISHED',
      publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      tags: ['AI', 'LLM', 'System Design', 'Python'],
      content: `<h2>The Paradigm Shift in Code Generation</h2>
<p>Software engineering is undergoing its most profound structural shift since the introduction of high-level programming languages. The transition from rule-based autocompletion to <strong>autonomous multi-agent coding systems</strong> is actively changing how code is planned, executed, and validated across modern engineering organizations.</p>

<blockquote>"We are moving from AI as an auto-complete widget to AI as a collaborative agent capable of multi-step task execution, tool use, and iterative test verification."</blockquote>

<h3>Understanding the Multi-Agent Architecture</h3>
<p>Unlike single-prompt language models, agentic systems break complex engineering goals into discrete execution loops:</p>
<ul>
  <li><strong>Planner Agent:</strong> Deconstructs product requirements into component-level task items and sequence constraints.</li>
  <li><strong>Execution Agent:</strong> Writes, edits, and refactors source files with strict scope boundaries.</li>
  <li><strong>Verification Agent:</strong> Invokes test runners, inspects build logs, and suggests automated patches for failed assertions.</li>
</ul>

<pre><code class="language-typescript">// Example of an agentic retry loop interface in TypeScript
interface AgentLoopResult {
  status: 'SUCCESS' | 'RETRY_REQUIRED' | 'FATAL';
  diffs: Array<{ path: string; changes: string }>;
  logs: string[];
}

async function executeAgentCycle(taskPrompt: string): Promise<AgentLoopResult> {
  const plan = await planner.generatePlan(taskPrompt);
  const patch = await executor.applyChanges(plan);
  const testResults = await verifier.runTests();
  
  if (!testResults.passed) {
    return { status: 'RETRY_REQUIRED', diffs: patch, logs: testResults.errors };
  }
  return { status: 'SUCCESS', diffs: patch, logs: [] };
}</code></pre>

<h3>Key Challenges in Production Deployment</h3>
<p>While agent capabilities continue to accelerate, real-world enterprise adoption requires addressing critical engineering considerations:</p>
<ol>
  <li><strong>Context Window Degradation:</strong> Long repository conversations can inject noise into model context.</li>
  <li><strong>Hallucinated Dependencies:</strong> Ensuring models import validated, internal utility libraries instead of non-existent packages.</li>
  <li><strong>Determinism & Compliance:</strong> Auditing automated pull requests for security vulnerabilities and compliance requirements.</li>
</ol>
<p>The future belongs to engineering teams who learn how to orchestrate these non-deterministic agentic partners while maintaining rigorous static analysis and CI/CD gates.</p>`
    },
    {
      title: 'Architecting High-Throughput REST APIs with Express, Prisma & TypeScript',
      slug: 'architecting-high-throughput-rest-apis-with-express-prisma-typescript',
      excerpt: 'A comprehensive guide to building resilient Node.js services with service-layer abstraction, database connection pooling, and type-safe schema validations.',
      coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
      categorySlug: 'software-engineering',
      authorId: author1.id,
      views: 3180,
      readingTime: 9,
      status: 'PUBLISHED',
      publishedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      tags: ['TypeScript', 'Node.js', 'PostgreSQL', 'System Design'],
      content: `<h2>Designing Clean Service Layer Boundaries</h2>
<p>When building production backend applications, tight coupling between route controllers and database query logic is one of the quickest paths to technical debt. Clean architecture demands clear separation of concerns.</p>

<h3>The Four Layer Pattern</h3>
<p>Our recommended backend topology enforces strict directional dependencies:</p>

<pre><code class="language-text">HTTP Request -> Controller -> Service Layer -> Prisma ORM -> Database
                     |              |
                     v              v
             Input Validation    Business Logic</code></pre>

<h3>Type-Safe Error Handling</h3>
<p>Centralized custom error handlers keep controllers slim and predictable:</p>

<pre><code class="language-typescript">export class AppError extends Error {
  constructor(public message: string, public statusCode: number) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(message, 404);
  }
}</code></pre>

<p>By enforcing this structure across your codebase, unit testing services becomes effortless without relying on complex HTTP mocks.</p>`
    },
    {
      title: 'React 19 & Modern Web UX: Building Lightning-Fast Editorial Interfaces',
      slug: 'react-19-and-modern-web-ux-building-lightning-fast-editorial-interfaces',
      excerpt: 'Exploring Server Components, Optimistic State Updates, and smooth micro-interactions that make long-form reading feel like a native app.',
      coverImage: 'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=1200&q=80',
      categorySlug: 'web-development',
      authorId: author2.id,
      views: 5890,
      readingTime: 6,
      status: 'PUBLISHED',
      publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      tags: ['React', 'TypeScript', 'Web Development'],
      content: `<h2>The Editorial Reading Surface</h2>
<p>Digital readers possess high aesthetic standards. Content platforms like Medium, Hashnode, and Axelith Insights succeed because they prioritize typographic cadence, contrast, and responsive layout performance.</p>

<h3>Optimistic UI Updates for Reader Engagement</h3>
<p>When a user clicks "Like" or "Bookmark", waiting 300ms for network roundtrips breaks engagement flow. React query's optimistic updates provide instant visual feedback:</p>

<pre><code class="language-typescript">const queryClient = useQueryClient();

const likeMutation = useMutation({
  mutationFn: (postId: string) => api.post(\`/posts/\${postId}/like\`),
  onMutate: async (postId) => {
    await queryClient.cancelQueries(['post', postId]);
    const previous = queryClient.getQueryData(['post', postId]);
    queryClient.setQueryData(['post', postId], (old: any) => ({
      ...old,
      isLiked: !old.isLiked,
      likesCount: old.isLiked ? old.likesCount - 1 : old.likesCount + 1
    }));
    return { previous };
  },
  onError: (err, newTodo, context) => {
    queryClient.setQueryData(['post', postId], context.previous);
  }
});</code></pre>

<p>This subtle micro-animation pattern instantly wows readers while maintaining data integrity on backend failures.</p>`
    },
    {
      title: 'Zero-Trust Cloud Infrastructure: Securing Kubernetes & Microservices in 2026',
      slug: 'zero-trust-cloud-infrastructure-securing-kubernetes-microservices',
      excerpt: 'Why perimeter security is obsolete, and how identity-based service meshes and dynamic mTLS are rewriting cloud security playbooks.',
      coverImage: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1200&q=80',
      categorySlug: 'cybersecurity',
      authorId: author1.id,
      views: 2410,
      readingTime: 8,
      status: 'PUBLISHED',
      publishedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      tags: ['Security', 'Docker', 'AWS', 'Microservices'],
      content: `<h2>Perimeter Defense is Dead</h2>
<p>Modern cloud environments spanned across multi-region clusters and serverless edge functions cannot rely on traditional IP subnet firewalls. Zero-Trust requires continuous validation for every inter-service call.</p>

<h3>Core Principles of Zero Trust Architecture</h3>
<ol>
  <li><strong>Explicit Verification:</strong> Always authenticate and authorize based on service identity token schemas.</li>
  <li><strong>Least Privilege Access:</strong> Scope IAM credentials to explicit sub-seconds operations.</li>
  <li><strong>Assume Breach:</strong> Encrypt all internal transit payloads with automatic certificate rotation.</li>
</ol>`
    },
    {
      title: 'Introduction to Retrieval-Augmented Generation (RAG) with Vector Databases',
      slug: 'introduction-to-retrieval-augmented-generation-rag-with-vector-databases',
      excerpt: 'Learn how to combine dense vector embeddings, hybrid semantic search, and LLM prompt context to build accurate domain-specific knowledge engines.',
      coverImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
      categorySlug: 'ai-machine-learning',
      authorId: author3.id,
      views: 6120,
      readingTime: 10,
      status: 'PUBLISHED',
      publishedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
      tags: ['AI', 'LLM', 'Python'],
      content: `<h2>Why Naive LLM Generation Fails in Enterprise</h2>
<p>Large language models suffer from knowledge cutoff dates and hallucinated factual details when queried on private company knowledge bases. RAG solves this problem by retrieving grounding context dynamically.</p>

<h3>The RAG Pipeline Overview</h3>
<ol>
  <li><strong>Ingestion:</strong> Chunk domain documentation into 512-token segments.</li>
  <li><strong>Embedding:</strong> Pass text segments through embedding models to generate high-dimensional vectors.</li>
  <li><strong>Query Retrieval:</strong> Perform cosine similarity search against a vector store.</li>
  <li><strong>Augmentation:</strong> Inject top-k matching documents directly into system prompts.</li>
</ol>`
    },
    {
      title: 'Scaling Engineering Teams: From Seed Stage to Series B Architecture',
      slug: 'scaling-engineering-teams-from-seed-stage-to-series-b-architecture',
      excerpt: 'Practical lessons on maintaining code velocity, avoiding premature microservice optimization, and cultivating technical ownership.',
      coverImage: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
      categorySlug: 'startups',
      authorId: author1.id,
      views: 1890,
      readingTime: 7,
      status: 'PUBLISHED',
      publishedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
      tags: ['System Design', 'DevOps'],
      content: `<h2>The Modular Monolith Advantage</h2>
<p>Many early-stage tech startups fall into the trap of splitting their codebase into 15 microservices before product-market fit. In 90% of cases, a well-structured modular monolith is far easier to refactor, test, and deploy during rapid product iteration.</p>`
    },
    {
      title: 'Why Rust is Becoming the Backbone of Modern Cloud Tooling',
      slug: 'why-rust-is-becoming-the-backbone-of-modern-cloud-tooling',
      excerpt: 'Memory safety without garbage collection overhead makes Rust the language of choice for web assembly, CLI compilers, and high-performance proxies.',
      coverImage: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80',
      categorySlug: 'programming',
      authorId: author1.id,
      views: 3950,
      readingTime: 8,
      status: 'PUBLISHED',
      publishedAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000),
      tags: ['Rust', 'System Design', 'DevOps'],
      content: `<h2>Memory Safety Without Runtime Penalties</h2>
<p>Rust's borrow checker enforces compile-time ownership semantics, eliminating data races and null pointer dereferences without needing a garbage collector like Go or Java.</p>`
    },
    {
      title: 'Building Real-Time Collaborative Editors: Operational Transformation vs CRDTs',
      slug: 'building-real-time-collaborative-editors-ot-vs-crdts',
      excerpt: 'A deep dive into state synchronization algorithms powering Figma, Notion, and Google Docs.',
      coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
      categorySlug: 'software-engineering',
      authorId: author2.id,
      views: 2900,
      readingTime: 11,
      status: 'DRAFT',
      publishedAt: null,
      tags: ['System Design', 'TypeScript', 'Web Development'],
      content: `<h2>Conflict-Free Replicated Data Types (CRDTs)</h2>
<p>Draft article exploring Yjs, Automerge, and mathematical foundations of distributed consensus in collaborative text editors.</p>`
    }
  ];

  for (const p of postsData) {
    const categoryId = categoryMap.get(p.categorySlug);
    if (!categoryId) continue;

    const post = await prisma.post.create({
      data: {
        title: p.title,
        slug: p.slug,
        excerpt: p.excerpt,
        content: p.content,
        coverImage: p.coverImage,
        status: p.status,
        publishedAt: p.publishedAt,
        views: p.views,
        readingTime: p.readingTime,
        authorId: p.authorId,
        categoryId: categoryId,
        postTags: {
          create: p.tags
            .map(tName => tagMap.get(tName))
            .filter((tId): tId is string => Boolean(tId))
            .map(tagId => ({ tagId }))
        }
      }
    });

    // Add comments to published articles
    if (p.status === 'PUBLISHED') {
      const mainComment = await prisma.comment.create({
        data: {
          content: 'Excellent post! The section on multi-agent execution loops was particularly insightful.',
          userId: regularUser.id,
          postId: post.id,
          status: 'APPROVED'
        }
      });

      await prisma.comment.create({
        data: {
          content: 'Thank you John! We are seeing incredible results using these patterns in production.',
          userId: p.authorId,
          postId: post.id,
          parentId: mainComment.id,
          status: 'APPROVED'
        }
      });

      // Likes & Bookmarks
      await prisma.like.create({
        data: { userId: regularUser.id, postId: post.id }
      });
      await prisma.bookmark.create({
        data: { userId: regularUser.id, postId: post.id }
      });
    }
  }

  console.log('📝 Seed articles, tags, comments, and engagement metrics created successfully.');
  console.log('✅ Axelith Insights Database Seeding Completed!');
}

main()
  .catch(e => {
    console.error('❌ Seeding Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
