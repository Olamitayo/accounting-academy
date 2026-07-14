/**
 * Mail delivery abstraction. In development (no provider configured) emails
 * are printed to the server console so flows like password reset remain
 * fully testable. Swap the transport for Resend/SES/SMTP in production —
 * callers never change.
 */
export async function sendMail(opts: { to: string; subject: string; text: string }) {
  // TODO(increment 10): wire a real provider behind an env flag.
  console.log(
    `\n━━━ MAIL (dev transport) ━━━\nTo: ${opts.to}\nSubject: ${opts.subject}\n\n${opts.text}\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`
  );
}
