import type { NextFunction, Request, Response } from "express";
import { successResponse } from "../../utils/api.response.js";
import { AppError } from "../../utils/app.error.js";
import type { ChatRequestBody } from "./chat.schema.js";
import { processChatRequest } from "./chat.service.js";

export const chatController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const authorizationHeader = req.headers.authorization;
    if (!authorizationHeader) {
      throw new AppError("Access token is required", 401);
    }

    const body = req.validated!.body as ChatRequestBody;
    const userRole = req.user?.role ?? "Employee";

    const data = await processChatRequest(body, authorizationHeader, userRole);

    successResponse(res, {
      statusCode: 200,
      message: "Chat response generated successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};
