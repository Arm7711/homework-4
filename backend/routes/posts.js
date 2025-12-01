import { Router } from "express";
import controller from "../controllers/posts.js";
import authorize from "../middlewares/authorize.js";

const router = Router();

router.get("/", controller.getAllPosts);
router.get("/:id", controller.getPost);

router.post("/", authorize, controller.createPost);
router.put("/:id", authorize, controller.updatePost);
router.delete("/:id", authorize, controller.deletePost);

router.post("/:id/comments", authorize, controller.createComment);
router.delete("/:id/comments/:commentId", authorize, controller.deleteComment);

export default router;
