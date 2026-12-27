/** The agency is KS Agency (Kasper, 26 December 2026). His own name does not appear on the page. */

/**
 * The hero asks one thing: what needs to work better? Each answer shows a screen as proof, and the hero
 * cycles through them. Kasper chose the answers, their order and the screens on 26 December 2026, and said
 * better screenshots would follow.
 *
 * Marianne's Hair is described as a booking platform, not only a website (his instruction of 12 November).
 * The Pac Hub image has the customer, job, people, document titles and document numbers covered with solid
 * bars, drawn into the file itself. A replacement needs the same (Kasper, 27 December 2026).
 * "Our admin" and "Our processes" have no real job to show yet, so their screens are drawn examples and
 * their captions say so.
 */
export const heroAnswers = [
  { id: "website", pick: "Our website", cta: "Talk about websites", name: "Manuva", detail: "The website, on desktop and phone" },
  { id: "app", pick: "Our app", cta: "Talk about apps", name: "Marianne’s Hair", detail: "Salon booking platform" },
  { id: "quoting", pick: "Our quoting", cta: "Talk about AI & automation", name: "Pac Hub", detail: "Quotes and job documents in one register" },
  { id: "admin", pick: "Our admin", cta: "Talk about automation", name: "A morning of admin, done", detail: "A made-up example of a client’s admin app" },
  { id: "processes", pick: "Our processes", cta: "Talk about workflows", name: "A job tracker built around the work", detail: "A made-up example of a client’s process app" },
] as const;

export type HeroAnswerId = (typeof heroAnswers)[number]["id"];

/** Captures of the public Manuva site (12 November 2026), and two screens Kasper supplied on 26 December 2026. */
export const heroImages = {
  siteDesktop: { src: "/agency/manuva-end-desktop.jpg", width: 1920, height: 1080, alt: "The Manuva home page: a clay figure leaning back at his desk with his feet up and a mug in his hands, the Manuva logo on the wall behind him, and the headline Less chaos. More making." },
  // The same page on a phone. Decorative beside the browser image, so it carries no alt text.
  sitePhone: { src: "/agency/manuva-end-phone.jpg", width: 1170, height: 2532, alt: "" },
  booking: { src: "/agency/mh-booking-phone.jpg", width: 1080, height: 2238, alt: "The new booking screen in the Marianne’s Hair booking platform, with fields for the client, service, stylist, date and time" },
  register: { src: "/agency/pac-hub-documents-covered.jpg", width: 1905, height: 1061, alt: "Pac Hub’s document register for a job, with its documents grouped by type and a revision history open. Titles, numbers and names are covered" },
} as const;

/**
 * The drawn example for "Our admin": the morning page of an office app of the kind we build for a client,
 * listing what ran by itself before anyone sat down. Made up throughout: the client, the person, the
 * records and the counts.
 */
export const heroAdmin = {
  client: "Fern & Hill",
  mark: "FH",
  app: "Office",
  nav: ["Today", "Enquiries", "Quotes", "Invoices", "Reminders", "Automations"],
  page: "Today",
  user: { name: "Sam R.", initials: "SR" },
  date: "Monday 8 March",
  title: "Good morning, Sam",
  status: "5 done for you",
  stats: [
    { label: "New enquiries", value: "3" },
    { label: "Quotes sent", value: "2" },
    { label: "Invoices raised", value: "4" },
    { label: "Reminders sent", value: "1" },
  ],
  heading: "Done before 9 am, with nobody typing",
  columns: ["Time", "What happened", "Record", "Status"],
  rows: [
    { time: "6:02 am", task: "New enquiry added to the job list", record: "J-1051" },
    { time: "6:03 am", task: "Quote sent from the price list", record: "Q-2087" },
    { time: "7:15 am", task: "Invoice raised from the finished job", record: "INV-3310" },
    { time: "7:30 am", task: "Reminder sent for the overdue invoice", record: "INV-3298" },
    { time: "8:00 am", task: "Today’s jobs sent to the team", record: "6 jobs" },
  ],
  done: "Done",
} as const;

/**
 * The drawn example for "Our processes": a job tracker of the kind we build for a client, open on one job's
 * timeline. Made up throughout: the client, the job, the people and the figures. Starts and lengths are in
 * weeks; a length of 0 is a milestone; progress is the share of an in-progress task that is done.
 */
export const heroPlan = {
  client: "Harbour & Pine",
  mark: "HP",
  app: "Job tracker",
  nav: ["Dashboard", "Jobs", "Schedule", "Quotes", "Invoices", "Team"],
  page: "Jobs",
  user: { name: "Alex K.", initials: "AK" },
  job: "J-1042",
  title: "Shop fit-out, 14 King St",
  status: "On site",
  facts: [
    { label: "Due", value: "23 Apr" },
    { label: "Budget used", value: "62%" },
    { label: "Crew", value: "4 people" },
  ],
  tabs: ["Overview", "Timeline", "Tasks", "Files", "Invoices"],
  tab: "Timeline",
  weeks: ["1 Mar", "8 Mar", "15 Mar", "22 Mar", "29 Mar", "5 Apr", "12 Apr", "19 Apr"],
  today: 3.8,
  tasks: [
    { name: "Measure and quote", who: "AK", start: 0, length: 1, state: "done", progress: 1 },
    { name: "Design sign-off", who: "JT", start: 1, length: 1, state: "done", progress: 1 },
    { name: "Order materials", who: "AK", start: 1.5, length: 1.5, state: "done", progress: 1 },
    { name: "Strip out", who: "SM", start: 3, length: 1, state: "active", progress: 0.8 },
    { name: "Electrical and plumbing", who: "RD", start: 3.5, length: 1.5, state: "active", progress: 0.25 },
    { name: "Joinery install", who: "SM", start: 5, length: 1.5, state: "next", progress: 0 },
    { name: "Painting", who: "JT", start: 6.25, length: 1, state: "next", progress: 0 },
    { name: "Handover", who: "AK", start: 7.5, length: 0, state: "next", progress: 0 },
  ],
} as const;

export const services = [
  {
    id: "websites", title: "Websites", talk: "Talk about websites", lead: "Make it easy to find you, understand what you do and get in touch.",
    examples: "Business websites, online bookings, stores and website refreshes.",
    detail: "We plan the pages around your customers, help organise the content and build a site that works on phones as well as computers. Booking tools, enquiry forms and content editing are included where your business needs them.",
    fit: "A new business, an outdated website, or a site that makes it too hard for customers to take the next step.",
  },
  {
    id: "software", title: "Business software", talk: "Talk about business software", lead: "Give your team a better way to get the job done.",
    examples: "Customer portals, internal tools, reporting and web or mobile apps.",
    detail: "When spreadsheets or off-the-shelf tools no longer fit, we build software around the way your business works. We start with one useful version and include your team in trying it before it goes live.",
    fit: "A growing team that needs clearer job tracking, shared information or a customer-facing product.",
  },
  {
    id: "automation", title: "AI & automation", talk: "Talk about AI & automation", lead: "Put AI to work on the tasks that take up too much of your day.",
    examples: "Custom AI agents, connected systems, document assistants and workflow automation.",
    detail: "We design AI agents that use your business information and tools to work through multi-step tasks. From sorting enquiries to preparing reports, we connect the workflow, define what the agent can do and build in review where your team needs it.",
    fit: "Repeated admin, information spread across systems, or a useful AI idea you want to turn into a working business tool.",
  },
  {
    id: "support", title: "Digital support", talk: "Talk about digital support", lead: "Someone to help with the next change, fix or decision.",
    examples: "Website updates, troubleshooting, practical advice and ongoing improvements.",
    detail: "Support can start with something small: a broken enquiry form, a new page, a confusing workflow or help choosing a tool. We review what you have, agree the work and explain what will happen before making changes.",
    fit: "A business that needs reliable technical help without hiring an in-house developer. Availability and any ongoing arrangement are agreed with you.",
  },
] as const;

/** One example of an agent at work, shown as a sequence in the AI section. */
export const aiSteps = [
  { title: "An enquiry arrives", text: "A customer describes the work they need." },
  { title: "Your agent does the legwork", text: "Finds the relevant information, checks what’s missing and prepares a draft response." },
  { title: "Your team takes it from here", text: "Review the details, make the decision and send it on." },
] as const;

/**
 * The made-up example behind the three screens in the AI section: a painter answering a quote request.
 * Nothing here is a real customer or job. Kasper chose the layout on 12 November 2026; the wording is a
 * draft for him to change.
 */
export const aiExample = {
  enquiry: {
    initials: "JR",
    from: "Jess R.",
    meta: "Website enquiry, 9:12 am",
    status: "New",
    message: "Hi, can I get a quote to repaint a two bedroom unit in Brunswick? Hoping to start in March.",
  },
  agent: {
    title: "Your agent",
    meta: "Working through it",
    /** For the version that plays on scroll: before the first step, and after the last. */
    starting: "Starting up",
    finished: "Draft ready",
    /** What each step says while it is running, in the order of the checks. */
    doing: ["Fetching your price list", "Looking for similar jobs", "Checking the calendar for March", "Checking what’s missing", "Drafting a reply"],
    checks: [
      { text: "Found your price list", done: true },
      { text: "Found two similar jobs", done: true },
      { text: "Checked the calendar for March", done: true },
      { text: "Room sizes and photos are missing", done: false },
      { text: "Drafted a reply that asks for them", done: true },
    ],
  },
  draft: {
    title: "Draft reply",
    meta: "To Jess R.",
    status: "Waiting for you",
    message: "Thanks Jess. To quote properly we need the room sizes and a few photos. Can you send them through? We can start from 9 March.",
    actions: ["Edit", "Approve and send"],
  },
  /** The made-up mail client the reply is typed into at the end of the scroll. */
  mail: {
    inbox: "Enquiries",
    app: "Mail",
    folders: ["Inbox", "Drafts", "Sent", "Archive"],
    folder: "Drafts",
    sentFolder: "Sent",
    badge: "Drafted by your agent",
    sentBadge: "Approved by you",
    sent: "Sent to Jess R. at 9:14 am",
    subject: "Re: Quote to repaint a two bedroom unit",
    to: "To",
    from: "From",
    sender: "You",
  },
  note: "One example. We design the workflow around your business.",
} as const;

export const aiCapabilities = [
  {
    title: "Custom AI agents",
    description: "Agents that work across your tools to sort enquiries, gather job details, draft follow-ups or prepare reports. We build the steps around your process, with clear permissions and handover points.",
  },
  {
    title: "Business knowledge assistants",
    description: "Give your team a way to find answers across your procedures, product information and internal documents. Responses link back to their sources so people can check the details.",
  },
  {
    title: "AI strategy & optimisation",
    description: "Find where AI can make a useful difference, then test it on a real workflow. We compare time, cost and quality, refine what works and help your team put it into everyday use.",
  },
] as const;

// Credential supplied by Kasper on 12 November 2026. Level and public badge URL were not supplied.
// Use the generic credential name; do not imply company partner status or an independently verified badge.
export const aiCredential = "Claude Certified Architect";

