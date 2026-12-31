import type { Metadata } from "next";
import { Contact, operator } from "@/components/contact";

export const metadata: Metadata = { title: "Terms of use" };

export default function Terms() {
  return (
    <div className="wrap prose-page py-8">
      <h1>Terms of use</h1>
      <p>Last updated 31 December 2026. These terms have not been reviewed by a lawyer.</p>
      <h2>The service</h2>
      <p>Wonder Tales Studio is free, open-source software published by {operator()} under the MIT licence. It is provided as it is, without warranties. We may change or stop the hosted site.</p>
      <h2>Your AI account</h2>
      <p>AI features use your own provider account. You pay the provider&apos;s charges and follow its terms and age rules.</p>
      <h2>Your content</h2>
      <p>You are responsible for what you add. Use photographs, names and text only when you have the right to. Do not create content that is unlawful, abusive, sexual or harmful to children, or that copies protected characters or books.</p>
      <h2>AI output</h2>
      <p>AI text and pictures can be wrong, inconsistent or unsuitable. Read and check every page before giving a book to a child. Rights in AI-generated material vary by country and provider.</p>
      <h2>Printing</h2>
      <p>Check files against your printer&apos;s requirements and order a proof. We are not responsible for printing costs.</p>
      <h2>Your books</h2>
      <p>Books are stored in your browser. Keep your own copies; we cannot recover them.</p>
      <h2>Contact</h2>
      <p><Contact /></p>
    </div>
  );
}
