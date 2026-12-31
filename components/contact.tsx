/** Never invent business details: until the operator sets these, the gap stays visible. */
export function Contact() {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  return email ? <a className="link" href={`mailto:${email}`}>{email}</a> : <strong>[REQUIRED: contact email]</strong>;
}

export const operator = () => process.env.NEXT_PUBLIC_OPERATOR_NAME || "Dawoud Labs";
