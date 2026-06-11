// src/modules/contact/contact.controller.js
import { StatusCodes } from "http-status-codes";
import asyncHandler from "../../utils/asyncHandler.js";
import ContactService from "./contact.service.js";
import getPaginateOptions from "../../utils/paginateOptions.js";

const submitContactController = asyncHandler(async (req, res) => {
  const ip = req.headers["x-forwarded-for"] || req.connection.remoteAddress;

  const contactMessage = await ContactService.submitContact(req.body, ip);

  return res.status(StatusCodes.CREATED).json({
    success: true,
    message: "Message sent successfully",
    data: { contact: contactMessage },
  });
});

const getMessagesController = asyncHandler(async (req, res) => {
  try {
    const { page, limit } = getPaginateOptions(req.query);

    const messages = await ContactService.getMessages({ page, limit });

    return res.status(StatusCodes.OK).json({
      success: true,
      message: "Messages fetched successfully",
      data: messages,
    });
  } catch (error) {
    console.error("Error fetching messages:", error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to fetch messages",
    });
  }
});

const deleteMessageController = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await ContactService.deleteMessage(id);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: result.message,
  });
});

const bulkDeleteMessagesController = asyncHandler(async (req, res) => {
  const { ids } = req.body;

  const result = await ContactService.bulkDeleteMessages(ids);

  return res.status(StatusCodes.OK).json({
    success: true,
    message: result.message,
  });
});

export {
  submitContactController,
  getMessagesController,
  deleteMessageController,
  bulkDeleteMessagesController,
};
