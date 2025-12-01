import {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  addComment,
  deleteComment,
} from "../models/posts.js";

import { findUserByID } from "../models/users.js";
import HttpErrors from "http-errors";

export default {
  async getAllPosts(req, res, next) {
    try {
      const filters = {
        id: req.query.id,
        q: req.query.q,
        tag: req.query.tag,
        limit: req.query.limit,
        offset: req.query.offset,
        sortBy: req.query.sortBy,
        order: req.query.order,
      };

      const { posts, total } = await getAllPosts(filters);

      const postsWithUser = await Promise.all(
        posts.map(async (p) => ({
          ...p,
          user: await findUserByID(p.userId),
          comments: (p.comments || []).map((c) => ({ ...c })),
        }))
      );

      res.json({ status: "ok", posts: postsWithUser, total });
    } catch (err) {
      next(err);
    }
  },


  async getPost(req, res, next) {
    try {
      const post = await getPostById(req.params.id);
      if (!post) throw HttpErrors(404, "Post not found");
      const user = await findUserByID(post.userId);
      res.json({ status: "ok", post: { ...post, user } });
    } catch (err) {
      next(err);
    }
  },

  async createPost(req, res, next) {
    try {
      const { title, content, tags } = req.body;
      const { id: userId, username } = req.user;
      const post = await createPost({ title, content, userId, tags, username });
      res.json({ status: "ok", post });
    } catch (err) {
      next(err);
    }
  },

  async updatePost(req, res, next) {
    try {
      const postId = req.params.id;
      const { id: userId } = req.user;
      const post = await getPostById(postId);
      if (!post) {
        throw HttpErrors(404, "Post not found");
      }

      if (post.userId !== userId) {
        throw HttpErrors(403, "Forbidden");
      }

      const updates = {
        title: req.body.title,
        content: req.body.content
      };

      if (typeof req.body.tags !== "undefined") {
        updates.tags = req.body.tags;
      }

      const updated = await updatePost(postId, updates);
      res.json({ status: "ok", post: updated });
    } catch (err) {
      next(err);
    }
  },

  async deletePost(req, res, next) {
    try {
      const postId = req.params.id;
      const { id: userId } = req.user;
      const post = await getPostById(postId);

      if (!post) {
        throw HttpErrors(404, "Post not found");
      }

      if (post.userId !== userId) {
        throw HttpErrors(403, "Forbidden");
      }

      const deleted = await deletePost(postId);
      res.json({ status: "ok", post: deleted });
    } catch (err) {
      next(err);
    }
  },

  async createComment(req, res, next) {
    try {
      const postId = req.params.id;
      const { id: userId } = req.user;
      const { content } = req.body;
      const comment = await addComment(postId, { userId, content });
      res.json({ status: "ok", comment });
    } catch (err) {
      next(err);
    }
  },

  async deleteComment(req, res, next) {
    try {
      const postId = req.params.id;
      const commentId = req.params.commentId;
      const { id: userId } = req.user;
      const post = await getPostById(postId);
      if (!post) {
        throw HttpErrors(404, "Post not found");
      }

      const comment = (post.comments || []).find((c) => c.id === commentId);

      if (!comment) {
        throw HttpErrors(404, "Comment not found");
      }
      if (comment.userId !== userId && post.userId !== userId) {
        throw HttpErrors(403, "Forbidden");
      }

      const deleted = await deleteComment(postId, commentId);
      res.json({ status: "ok", comment: deleted });
    } catch (err) {
      next(err);
    }
  },
};
