import { NextResponse } from 'next/server';
import twilio from 'twilio';

export async function POST(request: Request) {
  try {
    const { phone_number, reservation_date, reservation_time, guest_count, customer_name } = await request.json();

    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const twilioWhatsappNumber = process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886'; // Default twilio sandbox number

    // For numbers that don't have the country code, we could format them, but we expect + prefix.
    let formattedPhone = phone_number.trim();
    if (!formattedPhone.startsWith('+')) {
      // Very basic fallback, but user should input + country code.
      formattedPhone = '+' + formattedPhone.replace(/\D/g, ''); 
    }

    if (!accountSid || !authToken) {
      console.warn("Twilio credentials not found. Mocking WhatsApp message.");

      return NextResponse.json({ success: true, mocked: true });
    }

    const client = twilio(accountSid, authToken);

    const message = await client.messages.create({
      body: `Your reservation at LEVANT has been confirmed.\n\nDate: ${reservation_date}\nTime: ${reservation_time}\nGuests: ${guest_count}\n\nWe look forward to serving you, ${customer_name}.\n\n— LEVANT`,
      from: twilioWhatsappNumber,
      to: `whatsapp:${formattedPhone}`
    });

    return NextResponse.json({ success: true, messageSid: message.sid });

  } catch (error: any) {
    console.error("Twilio WhatsApp Error:", error);
    // Graceful fallback: return 200 so the UI doesn't break, but indicate failure.
    return NextResponse.json({ success: false, error: error.message }, { status: 200 });
  }
}
