import { supabase } from '@/lib/supabaseClient';

export async function POST(req: Request) {
  const { email } = await req.json();

  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  const { error } = await supabase.from('otps').insert([
    {
      email,
      otp,
      expires_at: new Date(Date.now() + 5 * 60 * 1000), // 5 min
    },
  ]);

  if (error) return new Response(JSON.stringify({ error }), { status: 500 });

  // Send email using Resend or your SMTP
  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'YourStore <noreply@yourdomain.com>',
      to: email,
      subject: 'Your OTP',
      html: `<p>Your OTP is <b>${otp}</b>. It expires in 5 min.</p>`,
    }),
  });

  return new Response(JSON.stringify({ success: true }));
}
