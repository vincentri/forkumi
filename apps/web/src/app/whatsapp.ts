type WhatsappEnquiry = {
  locale: "id" | "en";
  name: string;
  email: string;
  pkg?: string;
  message: string;
};

/** Points a WhatsApp chat link at a prefilled enquiry, keeping its number and other params. */
export function whatsappEnquiryUrl(
  chatUrl: string,
  { locale, name, email, pkg, message }: WhatsappEnquiry,
): string {
  const text = [
    locale === "id" ? `Halo Forkumi! Saya ${name}.` : `Hi Forkumi! I'm ${name}.`,
    `Email: ${email}`,
    ...(pkg ? [`${locale === "id" ? "Paket diminati" : "Plan of interest"}: ${pkg}`] : []),
    "",
    message,
  ].join("\n");
  const url = new URL(chatUrl);
  url.searchParams.set("text", text);
  // WhatsApp shows "+" literally in some clients; %20 always works.
  url.search = url.search.replace(/\+/g, "%20");
  return url.toString();
}
