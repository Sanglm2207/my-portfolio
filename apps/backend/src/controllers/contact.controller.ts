import { Request, Response } from 'express';
import { IApiResponse, IContactRequest } from '@portfolio/shared';
import { mailService } from '../services/mail.service';

export const handleContactSubmit = async (
  req: Request<unknown, unknown, IContactRequest>,
  res: Response<IApiResponse>
): Promise<void> => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      res.status(400).json({
        success: false,
        message: 'Vui lòng điền đầy đủ thông tin (Tên, Email, Tiêu đề, Nội dung).',
      });
      return;
    }

    await mailService.sendContactNotification({ name, email, subject, message });

    res.status(200).json({
      success: true,
      message: 'Gửi liên hệ thành công! Tôi sẽ phản hồi lại bạn sớm nhất.',
    });
  } catch (error) {
    console.error('Contact Error:', error);
    res.status(500).json({
      success: false,
      message: 'Có lỗi xảy ra khi gửi email. Vui lòng thử lại sau.',
    });
  }
};