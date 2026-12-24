/**
 * Every word on the AGP site lives here. Sections import from this file and never invent copy.
 * **Two stars** mark the words that carry the point; `say()` sets them heavier, in full ink. One phrase per line of copy.
 */

const phone = "917999787808";

export const company = {
  name: "AGP Enterprises",
  phoneLabel: "79997 87808",
  phoneHref: "tel:+917999787808",
  email: "agpent2019@gmail.com",
  address: ["A36/104, Treasure Fantasy", "Indore 453331"],
  mapHref: "https://www.google.com/maps/search/?api=1&query=Treasure+Fantasy+Indore+453331",
  whatsapp: (message: string) => `https://wa.me/${phone}?text=${encodeURIComponent(message)}`,
} as const;

/** The box where visitors write to AGP without leaving the page. */
export const enquire = {
  open: "Message us",
  title: "Tell us **what you need.**",
  needsLabel: "I need",
  needs: [
    { label: "Website", text: "a website" },
    { label: "AI assistant", text: "an AI assistant" },
    { label: "CRM", text: "a CRM" },
    { label: "Automation", text: "automation" },
    { label: "E-paper app", text: "an e-paper app" },
  ],
  textLabel: "Your message",
  placeholder: "Type your message here",
  send: "Send on WhatsApp",
  call: "or call",
  close: "Close",
} as const;

/** The WhatsApp message made from the picked needs and the typed words. */
export function enquiryMessage(needs: readonly string[], typed: string) {
  const list = needs.length > 1 ? `${needs.slice(0, -1).join(", ")} and ${needs[needs.length - 1]}` : needs[0];
  return ["Hi AGP,", list ? `I need ${list}.` : "", typed.trim() || (list ? "" : "I want to talk about my business.")].filter(Boolean).join(" ");
}

export const hero = {
  title: ["Hand off", "**the busywork.**"],
  intro: "**AI assistants, CRMs and websites,** built for your business.",
};

export const problem = {
  time: "11:47 pm",
  topic: "The message",
  title: "It came in at 11:47\u00a0pm. **Nobody replied.**",
  body: "By morning, the customer had **booked with someone else.**",
  counter: "No reply for",
};

export const enquiry = {
  name: "Ananya",
  text: "Hi, what is the price for Kasar Devi and Munsiyari? We are 8 people.",
  time: "11:47 pm",
};

export const answer = {
  header: "Your WhatsApp inbox",
  time: "11:47 pm",
  topic: "AI assistant",
  title: "Same message. **This\u00a0time, answered.**",
  left: "Answers in seconds, from **your real prices.**",
  right: "Calls you in when **a\u00a0deal needs\u00a0you.**",
  chat: [
    { from: "bot", text: "Hi Ananya! Yes, January is open. 6 days, ₹15,500 each. Here is the plan.", file: "Itinerary.pdf" },
    { from: "customer", text: "Can you do a better price for 8?" },
    { from: "bot", text: "Our team decides group prices. I have asked them.", tag: "Handed to team" },
    { from: "team", name: "Priya, team", text: "For 8 of you, ₹14,500 each. Shall I hold 15 Jan?" },
  ],
  note: "Sample conversation",
} as const;

export const jobs = {
  time: "11:48 pm",
  topic: "What we build",
  title: "One message in. **Five jobs done.**",
  rows: [
    { when: "11:47 pm", service: "AI assistants", line: "Answer customers **day and night.**", image: "/agp/jobs/assistant.webp" },
    { when: "11:47 pm", service: "Custom CRM", line: "Every enquiry **on file.**", image: "/agp/jobs/crm.webp" },
    { when: "Next day", service: "Automation", line: "Follow-ups **send themselves.**", image: "/agp/jobs/followup.webp" },
    { when: "Every day", service: "Websites", line: "That bring **the next enquiry.**", image: "/agp/jobs/website.webp" },
    { when: "Monday", service: "Reports", line: "See **which ads work.**", image: "/agp/jobs/reports.webp" },
  ],
};

export const film = {
  topic: "The film",
  title: "See it work **in\u00a050\u00a0seconds.**",
  wide: { src: "/agp/film/agp-launch-720.mp4", poster: "/agp/film/launch-wide.webp" },
  tall: { src: "/agp/film/agp-launch-tall-720.mp4", poster: "/agp/film/launch-tall.webp" },
  captions: "/agp/film/captions.vtt",
  play: "Play the film",
  note: "Sample names and numbers",
};

export const industries = {
  title: "Built around **how\u00a0you\u00a0work.**",
  label: "Sample screens, by industry",
  items: [
    { id: "hospital", name: "Hospital", does: "Appointments" },
    { id: "school", name: "School", does: "Admissions" },
    { id: "office", name: "Office", does: "Invoices" },
    { id: "property", name: "Real estate", does: "Site visits" },
    { id: "salon", name: "Salon", does: "Time slots" },
    { id: "travel", name: "Travel", does: "Trip bookings" }, // last: this picture opens into the Work chapter
  ],
};

export const work = {
  title: "Already **at work.**",
  untouch: {
    name: "Untouch Destination",
    built: "WhatsApp assistant and CRM",
    note: "Sample data",
    asks: [
      "Do you have anything for January?",
      "Please send the stay photos",
      "Can someone call me about the payment?",
      "What is included in the price?",
      "We are 8 friends. Can you do a better price?",
    ],
    steps: [
      { label: "The problem", line: "Ads bring questions **all\u00a0day.**" },
      { label: "WhatsApp assistant", line: "The assistant **answers them.**" },
      { label: "Team handover", line: "Discounts **go\u00a0to a\u00a0person.**" },
      { label: "CRM", line: "Every customer **on one list.**" },
      { label: "Reports", line: "See **which ads bring bookings.**" },
    ],
  },
  janshakti: {
    name: "Janshakti Ujala",
    built: "E-paper app and news website",
    steps: [
      { label: "The problem", line: "Fitting a page by hand **is\u00a0slow\u00a0work.**" },
      { label: "E-paper app", line: "Paste a story. **It\u00a0finds its\u00a0place.**" },
      { label: "E-paper app", line: "Check the\u00a0page. **Make\u00a0the press\u00a0PDF.**" },
      { label: "News website", line: "And a news site, **open all\u00a0day.**" },
    ],
  },
  print: {
    lead: "And in print since 2019, for",
    clients: ["IIM Indore", "IIT Indore", "BARC Mumbai", "RRCAT Indore", "Panasonic", "Choithram Hospital", "Heavy Water Plant Manuguru", "Ralson Tyres"],
  },
};

export const contact = {
  title: "What can we take **off\u00a0your\u00a0desk?**",
};
