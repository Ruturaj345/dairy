import { FastifyRequest, FastifyReply } from 'fastify';
import MeetingService from '../services/google-meet.service';

class MeetingController {
  static async generateMeetLink(
    req: FastifyRequest,
    reply: FastifyReply
  ) {
    try {
      const { title, start_time, end_time } = req.body as {
        title: string;
        start_time: string;
        end_time: string;
      };

      const { client_id } = req.params as { client_id: string };
    //   const created_by = (req.user as any).user_id;

      if (!title || !start_time || !end_time) {
        return reply.code(400).send({
          success: false,
          message: 'title, start_time and end_time are required',
        });
      }

      const startTime = new Date(start_time);
      const endTime = new Date(end_time);

      if (isNaN(startTime.getTime()) || isNaN(endTime.getTime())) {
        return reply.code(400).send({
          success: false,
          message: 'Invalid date format. Use ISO or YYYY-MM-DD HH:mm',
        });
      }

      const meetLink = await MeetingService.generateMeetLink(
        title,
        startTime,
        endTime,
        client_id,
        // created_by
      );

      return reply.code(201).send({
        success: true,
        message: 'Google Meet link generated successfully',
        data: {
          meet_link: meetLink,
        },
      });
    } catch (error: any) {
      console.error('Controller Error:', error);

      return reply.code(500).send({
        success: false,
        message:
          error.message ||
          'Failed to generate Google Meet link',
      });
    }
  }
}

export default MeetingController;
