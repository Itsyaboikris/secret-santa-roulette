import { transporter } from '../config/email.js';
import 'dotenv/config';

/**
 * Send email to a participant with their Secret Santa assignment
 */
export async function sendSecretSantaEmail(giver, receiver, exchangeInfo = {}) {
  const { groupName, exchangeDate, exchangeTime, budget } = exchangeInfo;
  
  // Format date and time
  let formattedDateTime = '';
  if (exchangeDate) {
    const date = new Date(exchangeDate + 'T00:00:00');
    const formattedDate = date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    if (exchangeTime) {
      const [hours, minutes] = exchangeTime.split(':');
      const timeDate = new Date(date);
      timeDate.setHours(parseInt(hours), parseInt(minutes));
      const formattedTime = timeDate.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      });
      formattedDateTime = `${formattedDate} at ${formattedTime}`;
    } else {
      formattedDateTime = formattedDate;
    }
  }
  const mailOptions = {
    from: process.env.SMTP_USER || 'secret-santa@example.com',
    to: giver.email,
    subject: '🎄 Your Secret Santa Assignment 🎅',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5; padding: 40px 20px;">
        <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #16a34a 0%, #15803d 100%); padding: 50px 30px; text-align: center;">
            <div style="font-size: 48px; margin-bottom: 16px; line-height: 1;">🎄</div>
            <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 700; letter-spacing: -0.5px;">
              ${groupName ? groupName : 'Secret Santa'}
            </h1>
            <p style="color: #dcfce7; margin: 12px 0 0 0; font-size: 16px; font-weight: 500;">
              The Magic Has Begun! ✨
            </p>
          </div>

          <!-- Main Content -->
          <div style="padding: 40px 30px;">
            <!-- Greeting -->
            <p style="font-size: 20px; color: #1f2937; margin: 0 0 24px 0; font-weight: 600; line-height: 1.5;">
              Ho Ho Ho, <span style="color: #dc2626;">${giver.name}</span>! 🎉
            </p>

            <!-- Intro Text -->
            <p style="font-size: 16px; color: #4b5563; margin: 0 0 32px 0; line-height: 1.6;">
              The Secret Santa draw has been completed! It's time to find the perfect gift for your assigned person. 
              Let the holiday magic begin! ✨
            </p>

            <!-- Assignment Box -->
            <div style="background: #f0fdf4; border: 2px solid #16a34a; border-radius: 12px; padding: 32px; margin: 32px 0; text-align: center;">
              <div style="font-size: 32px; margin-bottom: 16px;">🎁</div>
              <p style="font-size: 14px; color: #166534; margin: 0 0 20px 0; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">
                Your Secret Santa Assignment
              </p>
              <div style="background: #ffffff; padding: 24px; border-radius: 8px; margin: 20px 0;">
                <h2 style="color: #1f2937; margin: 0 0 12px 0; font-size: 24px; font-weight: 700;">
                  ${receiver.name}
                </h2>
                ${receiver.wishlist ? `
                <div style="background: #fef3c7; padding: 16px; border-radius: 8px; margin-top: 16px; border-left: 3px solid #f59e0b; text-align: left;">
                  <p style="font-size: 13px; color: #78350f; margin: 0 0 6px 0; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">
                    🎁 Wish List
                  </p>
                  <p style="font-size: 15px; color: #92400e; margin: 0; line-height: 1.5;">
                    ${receiver.wishlist}
                  </p>
                </div>
                ` : ''}
              </div>
            </div>

            <!-- Exchange Info -->
            ${formattedDateTime || budget ? `
            <div style="background: #eff6ff; border-left: 4px solid #3b82f6; padding: 16px; border-radius: 8px; margin: 32px 0; text-align: left;">
              ${formattedDateTime ? `
              <p style="font-size: 15px; color: #1e40af; margin: 0 0 ${budget ? '8px' : '0'} 0; font-weight: 600;">
                📅 Gift Exchange: ${formattedDateTime}
              </p>
              ` : ''}
              ${budget ? `
              <p style="font-size: 15px; color: #1e40af; margin: 0; font-weight: 600;">
                💰 Budget: ${budget}
              </p>
              ` : ''}
            </div>
            ` : ''}

            <!-- Secret Reminder -->
            <div style="background: #fef2f2; border-left: 4px solid #dc2626; padding: 20px; border-radius: 8px; margin: 32px 0;">
              <p style="font-size: 15px; color: #991b1b; margin: 0; line-height: 1.6;">
                <strong>🔒 Keep it secret!</strong> Don't reveal your assignment to anyone. The surprise is what makes it special!
              </p>
            </div>

            <!-- Closing -->
            <div style="text-align: center; margin-top: 40px; padding-top: 32px; border-top: 1px solid #e5e7eb;">
              <p style="font-size: 18px; color: #1f2937; margin: 0 0 10px 0; font-weight: 600;">
                Happy Gift Hunting! 🎁
              </p>
              <p style="font-size: 16px; color: #6b7280; margin: 0;">
                Wishing you a magical and joyful holiday season! 🎄✨
              </p>
            </div>
          </div>

          <!-- Footer -->
          <div style="background: #f9fafb; padding: 24px 30px; text-align: center; border-top: 1px solid #e5e7eb;">
            <p style="font-size: 12px; color: #9ca3af; margin: 0;">
              Secret Santa Roulette • Made with ❤️ for the holidays
            </p>
          </div>

        </div>
      </body>
      </html>
    `,
    text: `
🎄 Secret Santa 🎅

Hello ${giver.name}! 👋

The Secret Santa draw has been completed! It's time to find the perfect gift for your assigned person. 
Let the holiday magic begin! ✨

🎁 YOUR SECRET SANTA ASSIGNMENT:

${receiver.name}
${budget ? `💰 Budget: ${budget}` : ''}
${receiver.wishlist ? `\n🎁 Wish List:\n${receiver.wishlist}` : ''}
${formattedDateTime ? `\n📅 Gift Exchange: ${formattedDateTime}` : ''}

🔒 Keep it secret! Don't reveal your assignment to anyone. The surprise is what makes it special!

Happy Holidays! 🎅
Have fun finding the perfect gift!
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent to ${giver.email}: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error(`Error sending email to ${giver.email}:`, error);
    return { success: false, error: error.message };
  }
}

