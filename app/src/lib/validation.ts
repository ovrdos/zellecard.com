import { z } from 'zod';
export const createCardSchema = z.object({templateId:z.string().min(1).max(80),occasion:z.enum(['Birthday','Thank you','Love','Congratulations','Just because']),headline:z.string().trim().min(1).max(100),message:z.string().trim().min(1).max(1500),senderName:z.string().trim().min(1).max(80),recipientName:z.string().trim().max(80).optional(),motif:z.enum(['flower','heart','sparkle','sun','leaf']),deliveryMode:z.enum(['DIGITAL','PRINTABLE'])});
export type CreateCardInput=z.infer<typeof createCardSchema>;
