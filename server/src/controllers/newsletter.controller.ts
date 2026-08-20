import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma';
import { BadRequestError, ConflictError } from '../utils/errors';

export class NewsletterController {
  static async subscribe(req: Request, res: Response, next: NextFunction) {
    try {
      const { email } = req.body;
      if (!email || !email.includes('@')) {
        throw new BadRequestError('A valid email address is required');
      }

      const existing = await prisma.newsletter.findUnique({
        where: { email: email.toLowerCase() }
      });

      if (existing) {
        if (existing.status === 'SUBSCRIBED') {
          throw new ConflictError('You are already subscribed to Axelith Insights newsletter');
        }
        await prisma.newsletter.update({
          where: { id: existing.id },
          data: { status: 'SUBSCRIBED' }
        });
      } else {
        await prisma.newsletter.create({
          data: { email: email.toLowerCase() }
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Successfully subscribed to Axelith Insights newsletter'
      });
    } catch (error) {
      next(error);
    }
  }
}
