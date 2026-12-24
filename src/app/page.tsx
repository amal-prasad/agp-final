import { Dock } from "@/components/agp/Dock";
import { EnquireDialog } from "@/components/agp/Enquire";
import { Contact } from "@/components/agp/sections/Contact";
import { Film } from "@/components/agp/sections/Film";
import { FiveJobs } from "@/components/agp/sections/FiveJobs";
import { Industries } from "@/components/agp/sections/Industries";
import { Opening } from "@/components/agp/sections/Opening";
import { Work } from "@/components/agp/sections/Work";
import { PACE } from "@/components/agp/turns";
import { company, hero } from "@/content/agp";
import type { CSSProperties } from "react";

const business = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: company.name,
  description: hero.intro.replaceAll("**", ""),
  telephone: "+91 7999787808",
  email: company.email,
  foundingDate: "2019",
  address: {
    "@type": "PostalAddress",
    streetAddress: "A36/104, Treasure Fantasy",
    addressLocality: "Indore",
    addressRegion: "Madhya Pradesh",
    postalCode: "453331",
    addressCountry: "IN",
  },
};

export default function Home() {
  return (
    <>
      <main style={{ "--pace": PACE } as CSSProperties}>
        <Opening />
        <div id="jobs">
          <FiveJobs />
        </div>
        <Film />
        <Industries />
        <Work />
        <div id="contact">
          <Contact />
        </div>
      </main>
      <Dock />
      <EnquireDialog />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(business) }} />
    </>
  );
}
