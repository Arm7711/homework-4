import path from "path";
import { mkdir, access, writeFile, readFile } from "fs/promises";
import { v7 as uuidv7 } from "uuid";
import HttpErrors from "http-errors";

const dataDir = path.join(process.cwd(), "data");
const dataFile = path.join(dataDir, "posts.json");

async function readPosts() {
  try {
    const data = await readFile(dataFile, "utf8");
    return JSON.parse(data || "[]");
  } catch {
    return [];
  }
}

async function writePosts(posts) {
  await writeFile(dataFile, JSON.stringify(posts, null, 2));
}

export async function initializePostsFile() {
  try {
    await mkdir(dataDir, { recursive: true });
    await access(dataFile);
  } catch {
    await writeFile(dataFile, "[]");
  }
}

export async function getAllPosts(filters = {}) {
  let posts = await readPosts();

  if (filters.id) posts = posts.filter((p) => p.id === filters.id);

  if (filters.q) {
    const q = filters.q.toLowerCase();
    posts = posts.filter(
      (p) =>
        (p.title && p.title.toLowerCase().includes(q)) ||
        (p.content && p.content.toLowerCase().includes(q))
    );
  }

  if (filters.tag) {
    posts = posts.filter(
      (p) => Array.isArray(p.tags) && p.tags.includes(filters.tag)
    );
  }

  const total = posts.length;

  if (filters.sortBy) {
    const order = filters.order === "asc" ? 1 : -1;
    posts.sort((a, b) => {
      if (filters.sortBy === "title") return a.title.localeCompare(b.title) * order;
      const av = new Date(a.createdAt).getTime();
      const bv = new Date(b.createdAt).getTime();
      return (av - bv) * order;
    });
  }

  const offset = Number(filters.offset || 0);
  const limit = Number(filters.limit || posts.length);

  return { posts: posts.slice(offset, offset + limit), total };
}


export async function getPostById(postId) {
  const posts = await readPosts();
  return posts.find((p) => p.id === postId);
}

export async function getPostsByUserId(userId) {
  const posts = await readPosts();
  return posts.filter((p) => p.userId === userId);
}

export async function createPost({ title, content, userId, tags = [], username }) {
  if (!title || !content) throw HttpErrors(400, "Title and content are required");

  const posts = await readPosts();

  const newPost = {
    id: uuidv7(),
    title,
    content,
    userId,
    username,
    tags: Array.isArray(tags) ? tags : [],
    comments: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  posts.push(newPost);
  await writePosts(posts);
  return newPost;
}

export async function updatePost(postId, updates) {
  const posts = await readPosts();
  const index = posts.findIndex((p) => p.id === postId);
  if (index === -1) throw HttpErrors(404, "Post not found");

  const allowed = {};
  if (typeof updates.title !== "undefined") allowed.title = updates.title;
  if (typeof updates.content !== "undefined") allowed.content = updates.content;
  if (typeof updates.tags !== "undefined") allowed.tags = Array.isArray(updates.tags) ? updates.tags : posts[index].tags;

  posts[index] = {
    ...posts[index],
    ...allowed,
    updatedAt: new Date().toISOString(),
  };

  await writePosts(posts);
  return posts[index];
}

export async function deletePost(postId) {
  const posts = await readPosts();
  const index = posts.findIndex((p) => p.id === postId);
  if (index === -1) throw HttpErrors(404, "Post not found");

  const deleted = posts[index];
  posts.splice(index, 1);
  await writePosts(posts);
  return deleted;
}

export async function addComment(postId, { userId, content }) {
  if (!content) throw HttpErrors(400, "Comment content required");
  const posts = await readPosts();
  const index = posts.findIndex((p) => p.id === postId);
  if (index === -1) throw HttpErrors(404, "Post not found");

  const comment = {
    id: uuidv7(),
    userId,
    content,
    createdAt: new Date().toISOString(),
  };

  posts[index].comments = posts[index].comments || [];
  posts[index].comments.push(comment);
  posts[index].updatedAt = new Date().toISOString();

  await writePosts(posts);
  return comment;
}

export async function deleteComment(postId, commentId) {
  const posts = await readPosts();
  const pIndex = posts.findIndex((p) => p.id === postId);
  if (pIndex === -1) throw HttpErrors(404, "Post not found");

  const comments = posts[pIndex].comments || [];
  const cIndex = comments.findIndex((c) => c.id === commentId);
  if (cIndex === -1) throw HttpErrors(404, "Comment not found");

  const deleted = comments[cIndex];
  comments.splice(cIndex, 1);
  posts[pIndex].comments = comments;
  posts[pIndex].updatedAt = new Date().toISOString();

  await writePosts(posts);
  return deleted;
}
