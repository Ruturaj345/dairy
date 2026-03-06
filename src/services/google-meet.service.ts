import { google, calendar_v3 } from 'googleapis';
import Meeting from '../models/meeting.model';
import credentials from './credentials'; // your service account JSON

class GoogleMeetService {
  private calendar: calendar_v3.Calendar;
  private sharedCalendarEmail: string = 'my-video-service@flash-freehold-472712-m3.iam.gserviceaccount.com'; // <-- Replace with actual user calendar shared to service account

  constructor() {
    const auth = new google.auth.GoogleAuth({
      credentials: credentials,
      scopes: ['https://www.googleapis.com/auth/calendar'],
    });

    this.calendar = google.calendar({ version: 'v3', auth });
  }

  /**
   * Generate Google Meet link and save meeting
   */
  async generateMeetLink(
    title: string,
    startTime: Date,
    endTime: Date,
    client_id: string,
    timeZone = 'Asia/Kolkata'
  ): Promise<string> {
    try {
      // Basic validation
      if (!title || !startTime || !endTime) {
        throw new Error('Title, start time, and end time are required');
      }
      if (startTime >= endTime) {
        throw new Error('Start time must be before end time');
      }

      // Event with conferenceData
      const event: calendar_v3.Schema$Event = {
        summary: title,
        start: { dateTime: startTime.toISOString(), timeZone },
        end: { dateTime: endTime.toISOString(), timeZone },
        conferenceData: { createRequest: { requestId: Date.now().toString() } },
      };

      // Insert event into shared calendar
      const response = await this.calendar.events.insert({
        calendarId: this.sharedCalendarEmail,
        conferenceDataVersion: 1,
        requestBody: event,
      });

      const meetLink = response.data.hangoutLink;

      if (!meetLink) {
        throw new Error('Google Meet link generation failed. Ensure the calendar is a Google Workspace account shared with the service account.');
      }

      // Save meeting in DB
      await Meeting.create({
        title,
        meet_link: meetLink,
        start_time: startTime,
        end_time: endTime,
        time_zone: timeZone,
        status: 'SCHEDULED',
        client_id,
      });

      return meetLink;
    } catch (error: any) {
      console.error('Generate Meet Link Error:', error);
      throw new Error(error.message || 'Unable to generate Google Meet link.');
    }
  }
}

export default new GoogleMeetService();
