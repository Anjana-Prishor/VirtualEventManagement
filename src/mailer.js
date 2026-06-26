async function sendEmail({ to, subject, text, html }) {
  await new Promise((resolve) => setTimeout(resolve, 0));
  console.log(`[EMAIL] to=${to} subject=${subject}`);
  if (text) {
    console.log(text);
  }
  return { to, subject, text, html };
}

module.exports = { sendEmail };
