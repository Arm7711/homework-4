import { Router } from 'express';
import controller from "../controllers/posts.js";
import users from "./users.js";
import posts from "./posts.js";

const router = Router();

router.get('/', controller.getAllPosts);

router.use('/users', users);
router.use('/posts', posts);

export default router;
