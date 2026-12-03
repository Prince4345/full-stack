const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');
const Blog = require('../models/Blog');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

let useMongo = false;

const PUBLISHED_FILTER = {
  $or: [{ status: 'published' }, { status: { $exists: false } }]
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const setUseMongo = (value) => {
  useMongo = Boolean(value);
  if (!useMongo) {
    ensureSeededLocalDB();
  }
};

const isUsingMongo = () => useMongo;

const createSeedData = () => {
  const now = Date.now();
  const hash = bcrypt.hashSync('blinkwell123', 10);

  const author1Id = new mongoose.Types.ObjectId().toString();
  const author2Id = new mongoose.Types.ObjectId().toString();

  const users = [
    {
      _id: author1Id,
      name: 'Clara Vance',
      email: 'clara@blinkwell.dev',
      password: hash,
      bio: 'Editorial designer & software architect writing about calm tools, typography, and resilient web systems.',
      createdAt: new Date(now - 1000 * 60 * 60 * 24 * 30).toISOString(),
      updatedAt: new Date(now - 1000 * 60 * 60 * 24 * 30).toISOString()
    },
    {
      _id: author2Id,
      name: 'Marcus Reid',
      email: 'marcus@blinkwell.dev',
      password: hash,
      bio: 'Full-stack engineer exploring developer experience, AI workflows, and thoughtful product craft.',
      createdAt: new Date(now - 1000 * 60 * 60 * 24 * 20).toISOString(),
      updatedAt: new Date(now - 1000 * 60 * 60 * 24 * 20).toISOString()
    }
  ];

  const blogs = [
    {
      _id: new mongoose.Types.ObjectId().toString(),
      title: 'Designing Calm Interfaces for Deep Reading',
      content: `Great editorial software gets out of the reader's way. When every pixel competes for attention, comprehension drops and reading feels like work.

## Start with Measure and Rhythm

A comfortable line length—typically between 60 and 72 characters—lets the eye sweep smoothly from line to line without fatigue. Generous vertical spacing gives each paragraph room to breathe.

> Typography is what language looks like when given space to think.

- Choose one expressive serif for headlines and long-form prose.
- Pair it with a crisp, neutral sans-serif for metadata, filters, and controls.
- Keep surface contrast gentle so long sessions stay effortless.`,
      tags: ['Design', 'Writing', 'Culture'],
      status: 'published',
      author: author1Id,
      createdAt: new Date(now - 1000 * 60 * 60 * 24 * 6).toISOString(),
      updatedAt: new Date(now - 1000 * 60 * 60 * 24 * 6).toISOString()
    },
    {
      _id: new mongoose.Types.ObjectId().toString(),
      title: 'Small Architecture Decisions That Age Gracefully',
      content: `Most engineering regrets do not come from choosing the wrong framework. They come from coupling business logic too tightly to transport layers and skipping clear boundaries early on.

## Keep Data Access Predictable

Whether your data lives in MongoDB or a local development store, separating query semantics from Express route handlers makes testing straightforward and refactors low-risk.

- Validate inputs at the boundary before touching persistence.
- Return consistent error shapes so the UI can surface helpful feedback.
- Design read endpoints around what the screen actually needs.`,
      tags: ['Engineering', 'Technology'],
      status: 'published',
      author: author2Id,
      createdAt: new Date(now - 1000 * 60 * 60 * 24 * 4).toISOString(),
      updatedAt: new Date(now - 1000 * 60 * 60 * 24 * 4).toISOString()
    },
    {
      _id: new mongoose.Types.ObjectId().toString(),
      title: 'Why Writing Clearly Sharpens Technical Thinking',
      content: `If you cannot explain an architecture decision in three plain paragraphs, you probably have not finished designing it yet.

Writing forces ambiguity out into the open. Diagrams hide missing edge cases behind arrows, whereas prose demands cause, effect, and explicit trade-offs.

## A Simple Weekly Habit

Keep a private drafts folder for half-formed engineering notes. Publish only the ideas that survive a fresh read the next morning.`,
      tags: ['Writing', 'Productivity', 'Career'],
      status: 'published',
      author: author1Id,
      createdAt: new Date(now - 1000 * 60 * 60 * 24 * 2).toISOString(),
      updatedAt: new Date(now - 1000 * 60 * 60 * 24 * 2).toISOString()
    },
    {
      _id: new mongoose.Types.ObjectId().toString(),
      title: 'Practical Patterns for Human-Centered AI Workflows',
      content: `The best AI-assisted workflows feel less like magic black boxes and more like responsive studio tools. Users stay in control when drafts, tags, and previews remain inspectable at every step.

## Fast Feedback Beats Automation

Instead of automating away the author's voice, focus on eliminating friction around formatting, organization, and discovery so creators can spend energy on original ideas.`,
      tags: ['AI', 'Technology', 'Design'],
      status: 'published',
      author: author2Id,
      createdAt: new Date(now - 1000 * 60 * 60 * 12).toISOString(),
      updatedAt: new Date(now - 1000 * 60 * 60 * 12).toISOString()
    }
  ];

  return { users, blogs };
};

const ensureSeededLocalDB = () => {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const seed = createSeedData();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf8');
  }
};

const readLocalDB = () => {
  ensureSeededLocalDB();
  const raw = fs.readFileSync(DB_FILE, 'utf8');
  const parsed = JSON.parse(raw);
  return {
    users: Array.isArray(parsed.users) ? parsed.users : [],
    blogs: Array.isArray(parsed.blogs) ? parsed.blogs : []
  };
};

const writeLocalDB = (db) => {
  ensureSeededLocalDB();
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
};

const sanitizePublicUser = (user) => {
  if (!user) return null;
  const obj = typeof user.toObject === 'function' ? user.toObject() : { ...user };
  delete obj.password;
  return obj;
};

const populateLocalBlog = (blog, users) => {
  if (!blog) return null;
  const authorObj = users.find((u) => u._id === String(blog.author));
  return {
    ...blog,
    status: blog.status || 'published',
    tags: Array.isArray(blog.tags) ? blog.tags : [],
    author: authorObj
      ? {
          _id: authorObj._id,
          name: authorObj.name,
          bio: authorObj.bio || '',
          createdAt: authorObj.createdAt
        }
      : null
  };
};

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const findUserByEmail = async (email, { includePassword = false } = {}) => {
  if (useMongo) {
    const query = User.findOne({ email });
    return includePassword ? query.select('+password') : query;
  }
  const db = readLocalDB();
  const user = db.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase()) || null;
  return includePassword ? user : sanitizePublicUser(user);
};

const findUserById = async (id, { includePassword = false } = {}) => {
  if (!isValidId(id)) return null;
  if (useMongo) {
    const query = User.findById(id);
    return includePassword ? query : query.select('-password');
  }
  const db = readLocalDB();
  const user = db.users.find((u) => u._id === String(id)) || null;
  return includePassword ? user : sanitizePublicUser(user);
};

const createUser = async ({ name, email, password }) => {
  if (useMongo) {
    const user = await User.create({ name, email, password });
    return sanitizePublicUser(user);
  }
  const db = readLocalDB();
  const now = new Date().toISOString();
  const user = {
    _id: new mongoose.Types.ObjectId().toString(),
    name,
    email,
    password,
    bio: '',
    createdAt: now,
    updatedAt: now
  };
  db.users.push(user);
  writeLocalDB(db);
  return sanitizePublicUser(user);
};

const updateUserById = async (id, updates) => {
  if (!isValidId(id)) return null;
  if (useMongo) {
    return User.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true
    }).select('-password');
  }
  const db = readLocalDB();
  const idx = db.users.findIndex((u) => u._id === String(id));
  if (idx === -1) return null;
  db.users[idx] = {
    ...db.users[idx],
    ...updates,
    updatedAt: new Date().toISOString()
  };
  writeLocalDB(db);
  return sanitizePublicUser(db.users[idx]);
};

const findPublishedBlogs = async ({ search, tag, sort, author } = {}) => {
  if (useMongo) {
    const conditions = [PUBLISHED_FILTER];

    if (typeof tag === 'string' && tag.trim()) {
      conditions.push({
        tags: { $regex: new RegExp(`^${escapeRegex(tag.trim())}$`, 'i') }
      });
    }

    if (typeof author === 'string' && isValidId(author)) {
      conditions.push({ author });
    }

    if (typeof search === 'string' && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      conditions.push({
        $or: [{ title: regex }, { content: regex }, { tags: regex }]
      });
    }

    const query = conditions.length > 1 ? { $and: conditions } : conditions[0];
    const sortOrder = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };
    return Blog.find(query).populate('author', 'name bio').sort(sortOrder).lean();
  }

  const db = readLocalDB();
  let items = db.blogs
    .filter((b) => (b.status || 'published') === 'published')
    .map((b) => populateLocalBlog(b, db.users));

  if (typeof tag === 'string' && tag.trim()) {
    const tagLower = tag.trim().toLowerCase();
    items = items.filter((b) => b.tags.some((t) => t.toLowerCase() === tagLower));
  }

  if (typeof author === 'string' && isValidId(author)) {
    items = items.filter((b) => b.author?._id === String(author));
  }

  if (typeof search === 'string' && search.trim()) {
    const q = search.trim().toLowerCase();
    items = items.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.content.toLowerCase().includes(q) ||
        b.tags.some((t) => t.toLowerCase().includes(q)) ||
        b.author?.name?.toLowerCase().includes(q)
    );
  }

  items.sort((a, b) => {
    const da = new Date(a.createdAt).getTime();
    const dbTime = new Date(b.createdAt).getTime();
    return sort === 'oldest' ? da - dbTime : dbTime - da;
  });

  return items;
};

const findBlogsByAuthor = async (authorId, { status } = {}) => {
  if (!isValidId(authorId)) return [];
  if (useMongo) {
    const filter = { author: authorId };
    if (status === 'published') {
      Object.assign(filter, PUBLISHED_FILTER);
    } else if (status === 'draft') {
      filter.status = 'draft';
    }
    return Blog.find(filter)
      .populate('author', 'name bio')
      .sort({ updatedAt: -1, createdAt: -1 })
      .lean();
  }

  const db = readLocalDB();
  let items = db.blogs
    .filter((b) => String(b.author) === String(authorId))
    .map((b) => populateLocalBlog(b, db.users));

  if (status === 'published') {
    items = items.filter((b) => (b.status || 'published') === 'published');
  } else if (status === 'draft') {
    items = items.filter((b) => b.status === 'draft');
  }

  items.sort(
    (a, b) =>
      new Date(b.updatedAt || b.createdAt).getTime() -
      new Date(a.updatedAt || a.createdAt).getTime()
  );

  return items;
};

const findBlogById = async (id) => {
  if (!isValidId(id)) return null;
  if (useMongo) {
    const blog = await Blog.findById(id).populate('author', 'name bio createdAt').lean();
    if (!blog) return null;
    blog.status = blog.status || 'published';
    blog.tags = blog.tags || [];
    return blog;
  }

  const db = readLocalDB();
  const blog = db.blogs.find((b) => b._id === String(id));
  return blog ? populateLocalBlog(blog, db.users) : null;
};

const findRelatedBlogs = async (blog) => {
  let candidates = [];
  if (useMongo) {
    candidates = await Blog.find({
      _id: { $ne: blog._id },
      ...PUBLISHED_FILTER
    })
      .populate('author', 'name')
      .sort({ createdAt: -1 })
      .limit(24)
      .lean();
  } else {
    const db = readLocalDB();
    candidates = db.blogs
      .filter((b) => b._id !== String(blog._id) && (b.status || 'published') === 'published')
      .map((b) => populateLocalBlog(b, db.users))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 24);
  }

  const currentTags = new Set((blog.tags || []).map((t) => t.toLowerCase()));
  const scored = candidates.map((candidate) => {
    const overlap = (candidate.tags || []).filter((t) =>
      currentTags.has(t.toLowerCase())
    ).length;
    const sameAuthor =
      blog.author &&
      candidate.author &&
      String(blog.author._id) === String(candidate.author._id)
        ? 0.5
        : 0;
    return { candidate, score: overlap * 2 + sameAuthor };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 3).map((item) => item.candidate);
};

const createBlog = async ({ title, content, tags, status, authorId }) => {
  if (useMongo) {
    const blog = await Blog.create({
      title,
      content,
      tags,
      status,
      author: authorId
    });
    return Blog.findById(blog._id).populate('author', 'name bio');
  }

  const db = readLocalDB();
  const now = new Date().toISOString();
  const blog = {
    _id: new mongoose.Types.ObjectId().toString(),
    title,
    content,
    tags,
    status,
    author: String(authorId),
    createdAt: now,
    updatedAt: now
  };
  db.blogs.push(blog);
  writeLocalDB(db);
  return populateLocalBlog(blog, db.users);
};

const updateBlogById = async (id, updates) => {
  if (!isValidId(id)) return null;
  if (useMongo) {
    return Blog.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true
    }).populate('author', 'name bio');
  }

  const db = readLocalDB();
  const idx = db.blogs.findIndex((b) => b._id === String(id));
  if (idx === -1) return null;
  db.blogs[idx] = {
    ...db.blogs[idx],
    ...updates,
    updatedAt: new Date().toISOString()
  };
  writeLocalDB(db);
  return populateLocalBlog(db.blogs[idx], db.users);
};

const deleteBlogById = async (id) => {
  if (!isValidId(id)) return false;
  if (useMongo) {
    const blog = await Blog.findById(id);
    if (!blog) return false;
    await blog.deleteOne();
    return true;
  }

  const db = readLocalDB();
  const idx = db.blogs.findIndex((b) => b._id === String(id));
  if (idx === -1) return false;
  db.blogs.splice(idx, 1);
  writeLocalDB(db);
  return true;
};

module.exports = {
  setUseMongo,
  isUsingMongo,
  isValidId,
  findUserByEmail,
  findUserById,
  createUser,
  updateUserById,
  findPublishedBlogs,
  findBlogsByAuthor,
  findBlogById,
  findRelatedBlogs,
  createBlog,
  updateBlogById,
  deleteBlogById
};

