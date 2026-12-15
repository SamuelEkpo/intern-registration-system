export function staffActivationEmail(name: string, role: string) {
  return {
    subject: "Your Intern Registration System account — activate within 72 hours",
    body: (url: string) =>
      `Hi ${name}, an account has been created for you on the Intern Registration System (role: ${role.replaceAll("_", " ")}). ` +
      `Activate it and set your own password within 72 hours: ${url}\nThis link works once. If it expires, ask HR to resend it.`,
  };
}
