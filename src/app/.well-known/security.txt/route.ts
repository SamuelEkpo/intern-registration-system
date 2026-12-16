export function GET() {
  const body = [
    `Contact: mailto:${process.env.SUPPORT_EMAIL||"samueljackie157@gmail.com"}`,
    "Expires: 2027-12-16T00:00:00.000Z",
    "Preferred-Languages: en",
    "Canonical: https://intern-registration-system.onrender.com/.well-known/security.txt",
    "Policy: Please report security issues privately by email. Do not access other users' data.",
    "",
  ].join("\n");
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
