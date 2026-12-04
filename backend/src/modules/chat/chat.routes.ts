import { Router } from "express";
import { authenticate } from "../../middleware/auth.middleware.js";
import { chatLimiter } from "../../middleware/rate-limit.middleware.js";
import { validate } from "../../middleware/validate.middleware.js";
import { chatController } from "./chat.controller.js";
import { chatSchema } from "./chat.schema.js";

const router = Router();

router.post("/", authenticate, chatLimiter, validate(chatSchema), chatController);

export default router;
