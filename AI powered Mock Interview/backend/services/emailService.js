
const sendSecurityEmail = async (to, subject, text) => {
  try {
    // Check email configuration
    if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) {
      if (process.env.NODE_ENV === 'production') {
        throw new Error(
          'Email delivery is not configured. Set RESEND_API_KEY and EMAIL_FROM.'
        );
      }

      console.warn('Email not sent: Resend is not configured.');
      return false;
    }

    // Validate recipient
    if (!to || typeof to !== 'string' || !to.includes('@')) {
      throw new Error('Invalid recipient email address.');
    }

    // Validate subject and message
    if (!subject || !text) {
      throw new Error('Email subject and message are required.');
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM,
        to: [to],
        subject,
        text,
      }),
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      // Log provider details, never log the API key
      console.error('Resend email error:', {
        status: response.status,
        details: result,
        sender: process.env.EMAIL_FROM,
        recipient: to,
      });

      throw new Error(
        `Email provider rejected the request (${response.status}): ${
          result.message || result.name || 'Check backend terminal for details.'
        }`
      );
    }

    console.log('Email sent successfully. Resend ID:', result.id);

    return true;
  } catch (error) {
    console.error('Email sending failed:', error.message);
    throw error;
  }
};

module.exports = { sendSecurityEmail };
