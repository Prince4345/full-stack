const express = require('express');
const router = express.Router();
const dataStore = require('../utils/dataStore');
const { protect, optionalProtect } = require('../middleware/auth');

const sanitizeTags = (rawTags) => {
  let list = [];
  if (Array.isArray(rawTags)) {
    list = rawTags;
  } else if (typeof rawTags === 'string') {
    list = rawTags.split(',');
  }

  const seen = new Set();
  const result = [];

  for (const item of list) {
    if (typeof item !== 'string') continue;
    const cleaned = item.trim().replace(/\s+/g, ' ').slice(0, 30);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(cleaned);
    }
    if (result.length >= 8) break;
  }

  return result;
};

const normalizeStatus = (status) => {
  return status === 'draft' ? 'draft' : 'published';
};

// @desc    Get published blogs (with optional search, tag, sort, author)
// @route   GET /api/blogs
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { search, tag, sort, author } = req.query;
    const blogs = await dataStore.findPublishedBlogs({ search, tag, sort, author });
    return res.status(200).json(blogs);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get logged-in author's own blogs (published & drafts)
// @route   GET /api/blogs/my
// @access  Private
router.get('/my', protect, async (req, res) => {
  try {
    const { status } = req.query;
    const blogs = await dataStore.findBlogsByAuthor(req.user._id, { status });
    return res.status(200).json(blogs);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get public author profile & published blogs
// @route   GET /api/blogs/author/:authorId
// @access  Public
router.get('/author/:authorId', async (req, res) => {
  try {
    const { authorId } = req.params;
    if (!dataStore.isValidId(authorId)) {
      return res.status(404).json({ message: 'Author not found' });
    }

    const author = await dataStore.findUserById(authorId);
    if (!author) {
      return res.status(404).json({ message: 'Author not found' });
    }

    const blogs = await dataStore.findPublishedBlogs({ author: authorId, sort: 'newest' });
    return res.status(200).json({
      author: {
        _id: author._id,
        name: author.name,
        bio: author.bio || '',
        createdAt: author.createdAt
      },
      blogs
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Get single blog + up to 3 related published blogs
// @route   GET /api/blogs/:id
// @access  Public (drafts visible only to owner)
router.get('/:id', optionalProtect, async (req, res) => {
  try {
    if (!dataStore.isValidId(req.params.id)) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    const blog = await dataStore.findBlogById(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    const isOwner =
      req.user &&
      blog.author &&
      req.user._id.toString() === blog.author._id.toString();

    if (blog.status === 'draft' && !isOwner) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    const relatedBlogs = await dataStore.findRelatedBlogs(blog);
    return res.status(200).json({
      ...blog,
      relatedBlogs
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Create a blog
// @route   POST /api/blogs
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    const content = typeof req.body.content === 'string' ? req.body.content.trim() : '';

    if (!title || !content) {
      return res.status(400).json({ message: 'Please provide both title and content' });
    }

    const tags = sanitizeTags(req.body.tags);
    const status = normalizeStatus(req.body.status);

    const populatedBlog = await dataStore.createBlog({
      title,
      content,
      tags,
      status,
      authorId: req.user._id
    });

    return res.status(201).json(populatedBlog);
  } catch (error) {
    console.error(error);
    if (error.name === 'ValidationError') {
      const firstMsg = Object.values(error.errors)[0]?.message || 'Invalid blog data';
      return res.status(400).json({ message: firstMsg });
    }
    return res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Update a blog
// @route   PUT /api/blogs/:id
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    if (!dataStore.isValidId(req.params.id)) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    const blog = await dataStore.findBlogById(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    const blogAuthorId = blog.author?._id ? blog.author._id.toString() : String(blog.author);
    if (blogAuthorId !== req.user._id.toString()) {
      return res.status(403).json({ message: 'User not authorized to update this blog' });
    }

    const updates = {};
    if (typeof req.body.title === 'string') {
      const trimmedTitle = req.body.title.trim();
      if (!trimmedTitle) {
        return res.status(400).json({ message: 'Title cannot be empty' });
      }
      updates.title = trimmedTitle;
    }

    if (typeof req.body.content === 'string') {
      const trimmedContent = req.body.content.trim();
      if (!trimmedContent) {
        return res.status(400).json({ message: 'Content cannot be empty' });
      }
      updates.content = trimmedContent;
    }

    if (req.body.tags !== undefined) {
      updates.tags = sanitizeTags(req.body.tags);
    }

    if (req.body.status !== undefined) {
      updates.status = normalizeStatus(req.body.status);
    }

    const updatedBlog = await dataStore.updateBlogById(req.params.id, updates);
    return res.status(200).json(updatedBlog);
  } catch (error) {
    console.error(error);
    if (error.name === 'ValidationError') {
      const firstMsg = Object.values(error.errors)[0]?.message || 'Invalid blog data';
      return res.status(400).json({ message: firstMsg });
    }
    return res.status(500).json({ message: 'Server error' });
  }
});

// @desc    Delete a blog
// @route   DELETE /api/blogs/:id
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    if (!dataStore.isValidId(req.params.id)) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    const blog = await dataStore.findBlogById(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    const blogAuthorId = blog.author?._id ? blog.author._id.toString() : String(blog.author);
    if (blogAuthorId !== req.user._id.toString()) {
      return res.status(403).json({ message: 'User not authorized to delete this blog' });
    }

    await dataStore.deleteBlogById(req.params.id);
    return res.status(200).json({ message: 'Blog removed' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
