/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  FREQUENTLY ASKED QUESTIONS
 * ─────────────────────────────────────────────────────────────────────────────
 *
 *  This file is the single source of truth for every FAQ on the site. Editing
 *  it updates BOTH what visitors read AND the structured data Google uses to
 *  show these questions directly in search results — you never have to touch
 *  two places.
 *
 *  TO EDIT: change the text between the quotes below.
 *  TO ADD:  copy a { question, answer } block and paste it into the list.
 *  TO REMOVE: delete the whole { question, answer } block.
 *  TO REORDER: move blocks up or down — they display in this order.
 *
 *  Two rules worth keeping:
 *    1. Keep answers factual. Google can penalise FAQ markup that does not
 *       match what is visible on the page, and these are the same text.
 *    2. Every answer is a chance to invite a message. Ending with a nudge to
 *       get in touch is deliberate, not filler.
 */

export type Faq = {
  question: string;
  answer: string;
};

/**
 * Shown on /tours and on every individual tour page.
 * These carry the weight of the questions we deliberately do not answer with
 * a price list — because every trip is quoted per group.
 */
export const tourFaqs: Faq[] = [
  {
    question: "How much does a tour cost?",
    answer:
      "We do not sell fixed packages, so there is no single price list. Every trip is built around your group, your dates and how far you want to travel, and we quote it individually. Send us a message with roughly when you are coming and how many of you there are, and we will come back with a price.",
  },
  {
    question: "How long are your tours?",
    answer:
      "Anything from a single day out of Tbilisi to a multi-week journey across the country. We shape the route around the time you actually have rather than the other way around, so tell us your dates and we will tell you what fits comfortably.",
  },
  {
    question: "Can you build a tour just for us?",
    answer:
      "Yes — that is how we work by default. Every tour we run is private and put together for the specific people travelling. If you have seen an itinerary you like but want it slower, longer, or pointed at different places, we will simply rebuild it.",
  },
  {
    question: "Do your guides speak English?",
    answer:
      "Yes. Our guides work in English, Russian and Georgian. Just let us know which you would prefer when you get in touch.",
  },
  {
    question: "Can you collect us from the airport?",
    answer:
      "We do, at any hour — Tbilisi, Kutaisi and Batumi included. Late arrivals are normal in Georgia and we plan for them. Send us your flight number and we will be waiting.",
  },
  {
    question: "What is included?",
    answer:
      "Typically transport with a driver, your guide, and the planning that goes into the route. Accommodation, entrance fees and meals can all be arranged as part of the trip or left to you — whichever you prefer. We will spell out exactly what is covered in the quote so there are no surprises.",
  },
  {
    question: "When is the best time to visit Georgia?",
    answer:
      "Georgia works year-round. Spring and autumn bring mild weather and the best light for the mountains, summer opens up high-altitude trekking in Svaneti and Tusheti, and winter is the season for skiing in the Caucasus. Tell us when you can travel and we will tell you what is at its best.",
  },
  {
    question: "Is Georgia safe for travellers?",
    answer:
      "Georgia is consistently ranked among the safest countries in the region, with very low crime against visitors. You will also have a local guide with you who knows the roads and the conditions, which matters most in the mountains.",
  },
  {
    question: "Are your tours suitable for families or older travellers?",
    answer:
      "Very much so. Because we build each trip from scratch, we set the pace to the people travelling — shorter driving days, gentler walks and more comfortable stops are all easy to plan for. Just mention who is coming.",
  },
  {
    question: "What happens if the weather turns?",
    answer:
      "Mountain weather changes quickly here, so we plan with alternatives in mind. If a pass is closed or a trail is not safe, your guide will reroute you to something worth seeing instead. You will not simply lose the day.",
  },
  {
    question: "How do we pay?",
    answer:
      "We keep this flexible and agree it with you when the trip is confirmed. Message us and we will walk you through the options.",
  },
];

/**
 * Shown on /contact. Aimed at the last hesitations someone has with their
 * thumb hovering over the send button.
 */
export const contactFaqs: Faq[] = [
  {
    question: "How quickly will you reply?",
    answer:
      "Usually within a few hours, and almost always the same day. WhatsApp is the fastest way to reach us — it is where we actually work.",
  },
  {
    question: "What should I include in my message?",
    answer:
      "Your rough dates, how many of you are travelling, and anything you already know you want to see. That is genuinely enough for us to come back with a real suggestion and a price rather than a follow-up questionnaire.",
  },
  {
    question: "Do I need WhatsApp to contact you?",
    answer:
      "No. WhatsApp is simply the quickest, but a phone call or an email reaches us just as well — both are listed on this page and we answer them all.",
  },
  {
    question: "Am I committing to anything by getting in touch?",
    answer:
      "Not at all. Most conversations start months before anyone travels, and plenty are just people working out whether Georgia is right for their trip. Ask us anything — there is no obligation and no follow-up sales pressure.",
  },
  {
    question: "I have not decided on dates yet. Is it too early?",
    answer:
      "It is never too early. Knowing what you would like to do helps us tell you which months actually suit it, and the best guides and mountain guesthouses do book up in high season. Getting in touch early usually means more choice, not less.",
  },
];

/** Reads a tour's own FAQs from its JSON column; null when there are none. */
export function parseFaqs(value: unknown): Faq[] | null {
  if (!Array.isArray(value)) return null;
  const faqs = value.filter(
    (item): item is Faq =>
      typeof item?.question === "string" &&
      typeof item?.answer === "string" &&
      item.question.trim() !== "" &&
      item.answer.trim() !== ""
  );
  return faqs.length > 0 ? faqs : null;
}
