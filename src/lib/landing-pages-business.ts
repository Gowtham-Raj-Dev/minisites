import type { LandingPage } from "./landing-pages";

/** One keyword page per kind of business, each with the templates made for it. */
export const BUSINESS_LANDING_PAGES: LandingPage[] = [
  {
    slug: "restaurant-website-builder",
    label: "Restaurant & café website",
    keyword: "restaurant website",
    alsoFor: ["free restaurant website builder", "cafe website maker", "online menu website"],
    title: "Free Restaurant Website Builder with Online Menu",
    description:
      "Make a free website for your restaurant, café, bakery or food stall: menu with prices, food photos, opening hours, map and WhatsApp orders. No coding.",
    h1: "Free restaurant website builder with an online menu",
    intro:
      "People who search for your restaurant want the menu, the prices, the timings and the way there. Put all four on one page that opens fast on a phone, and let them order or book a table on WhatsApp.",
    templates: ["kadal-kitchen", "filter-coffee", "bistro", "street-food", "bakery"],
    photo: "dosa",
    sections: [
      {
        heading: "What to put on a restaurant website",
        body: [
          "Start with your best dish as the main photo, then the menu. Use one product card per dish with its photo, price and a short line about it. Group them as starters, mains, drinks and desserts so nobody has to scroll through everything.",
        ],
        bullets: [
          "Menu cards with photos and ₹ prices",
          "A WhatsApp button for orders and table bookings",
          "Opening hours, address and a Google Maps link",
          "A photo gallery of the food and the room",
          "Reviews from regular customers",
        ],
      },
      {
        heading: "Better than a PDF menu",
        body: [
          "A PDF menu has to be downloaded and zoomed on a phone, and a new price means a new file. On a web page you change one price and everyone sees it at once. The address and the QR code stay the same, so the code printed on your tables keeps working.",
        ],
      },
      {
        heading: "Working next to delivery apps",
        body: [
          "Your own page does not replace delivery apps, and it does not take card payments or track a rider. It gives regulars a direct way to reach you: they see the menu, message you on WhatsApp, and you agree on delivery and payment with them.",
        ],
      },
    ],
    steps: [
      "Sign in and choose your address, such as minisites.codelove.in/yourcafe.",
      "Pick a food template and replace the sample dishes with yours.",
      "Add your WhatsApp number, timings and map link.",
      "Publish, then print the QR code for tables, bills and parcels.",
    ],
    faqs: [
      {
        question: "Can customers order from the website?",
        answer:
          "Yes, through WhatsApp. They tap the button on a dish and a chat with you opens. There is no built-in cart or card payment.",
      },
      {
        question: "Can I make a QR code menu for my tables?",
        answer: "Yes. Every MiniSite comes with a QR code you can download and print. It opens your live page, so menu changes show at once.",
      },
      {
        question: "Does it cost anything?",
        answer: "No. The templates, menu cards, QR code and visitor counts are free, and there is no commission on orders.",
      },
    ],
    related: ["whatsapp-store-website", "small-business-mini-site", "homestay-website-builder"],
  },
  {
    slug: "wedding-website-maker",
    label: "Wedding invitation website",
    keyword: "wedding website",
    alsoFor: ["free wedding website maker", "wedding invitation website", "online wedding invitation link"],
    title: "Free Wedding Website Maker & Invitation Link",
    description:
      "Make a free wedding invitation website: couple photos, events with date and time, venue map and an RSVP form. Share one link on WhatsApp. No coding.",
    h1: "Free wedding website maker for your invitation",
    intro:
      "One link with the muhurtham time, the reception, the venue map and your photos. Send it on WhatsApp instead of a heavy video or an image that guests can't find again on the wedding day.",
    templates: ["thoranam", "wedding", "celebration"],
    photo: "mandap",
    sections: [
      {
        heading: "What guests look for",
        body: [
          "On the day, guests open the invitation for two things: what time, and where. Keep those at the top. Your story and photos can come after.",
        ],
        bullets: [
          "Each event with its own date, time and dress note",
          "A map link for every venue",
          "Photo gallery of the couple and the families",
          "Phone numbers for directions and help",
          "Answers about parking, stay and food",
        ],
      },
      {
        heading: "Collect RSVPs with a form",
        body: [
          "Add a MiniSites form that asks for the guest's name, how many are coming and which events they will attend. Every reply is saved under Entries in your dashboard, and you can export the list as a CSV file for the caterer.",
        ],
      },
      {
        heading: "Plans changed? Edit the same link",
        body: [
          "If the hall or the time changes, edit the page. The link you already sent shows the new details, so you don't have to send a corrected card to every group.",
        ],
      },
    ],
    steps: [
      "Reserve an address with both names, such as minisites.codelove.in/priya-weds-arun.",
      "Choose a wedding template and add your photos.",
      "Fill in the events, venues and map links.",
      "Add an RSVP form if you want a guest count, then share the link.",
    ],
    faqs: [
      {
        question: "Can I use Tamil, Hindi or another language?",
        answer: "Yes. Type or paste your text in any language. Many families write the invitation in their own language and the venue details in English.",
      },
      {
        question: "Can everybody see my wedding page?",
        answer: "Anyone who has the link can open it. Leave out anything private, such as home addresses you only want family to know.",
      },
      {
        question: "Can I keep the page after the wedding?",
        answer: "Yes. Many couples swap the event details for wedding photos and a thank-you note.",
      },
    ],
    related: ["photography-gallery-site", "free-mini-website-builder", "mini-website-builder-india"],
  },
  {
    slug: "salon-website-builder",
    label: "Salon & beauty parlour website",
    keyword: "salon website",
    alsoFor: ["beauty parlour website", "free salon website builder", "makeup artist website", "spa website maker"],
    title: "Free Salon Website Builder: Price List & Booking",
    description:
      "Make a free website for your salon, beauty parlour, spa or makeup work: service price list, before and after photos, reviews and WhatsApp booking.",
    h1: "Free salon website builder with prices and booking",
    intro:
      "New clients want to see your work and your prices before they call. Show both on one tidy page and let them ask for a slot on WhatsApp or through a booking form.",
    templates: ["rose-comb", "salon-luxe", "spa-zen"],
    photo: "salon-dryer",
    sections: [
      {
        heading: "A clear price list brings better enquiries",
        body: [
          "List each service with its price or a “from” price: haircut, colour, facial, threading, bridal makeup. People who message you after reading the list already know what it costs, so you spend less time repeating rates.",
        ],
        bullets: [
          "Service cards with price and short details",
          "Gallery for hair, makeup and nail work",
          "Client reviews",
          "Working hours, holiday note and map link",
          "Instagram, WhatsApp and call buttons",
        ],
      },
      {
        heading: "Take appointment requests",
        body: [
          "Start from the ready Appointment booking form and ask for the service, date and time. Requests arrive in your Entries tab, and you confirm by WhatsApp, phone or email. It is a request form, not a live calendar, so you stay in control of your slots.",
        ],
      },
      {
        heading: "For freelance makeup artists too",
        body: [
          "No shop? Use the page as a portfolio. Put bridal looks first, name the areas you travel to, and list your packages with what each one includes.",
        ],
      },
    ],
    steps: [
      "Reserve minisites.codelove.in/yoursalon.",
      "Pick a beauty template and set your brand colour.",
      "Add your services, prices and your best work photos.",
      "Add WhatsApp and the booking form, then put the link in your Instagram bio.",
    ],
    faqs: [
      {
        question: "Can clients pick a free time slot by themselves?",
        answer: "They can ask for a date and time in the form, and you confirm it. There is no automatic slot calendar.",
      },
      {
        question: "How many photos can I add?",
        answer: "Up to 20 uploaded photos per account. They are kept small so the page opens fast on mobile data.",
      },
      {
        question: "Is it free for a beauty parlour?",
        answer: "Yes. Templates, forms, QR code and visitor counts are free for any business.",
      },
    ],
    related: ["small-business-mini-site", "gym-website-builder", "freelancer-one-page-site"],
  },
  {
    slug: "gym-website-builder",
    label: "Gym & fitness trainer website",
    keyword: "gym website",
    alsoFor: ["free gym website builder", "personal trainer website", "yoga studio website"],
    title: "Free Gym Website Builder for Trainers & Studios",
    description:
      "Make a free website for your gym, yoga studio or personal training: membership plans, class timings, trainer profiles, photos and a trial enquiry form.",
    h1: "Free gym website builder for gyms, trainers and yoga studios",
    intro:
      "Someone looking for a gym nearby compares three things: fees, timings and how the place looks. Answer all three on one page and give them an easy way to ask for a trial.",
    templates: ["iron-yard", "gym-power", "yoga"],
    photo: "deadlift",
    sections: [
      {
        heading: "Pages that bring in trial visits",
        body: [
          "Show real photos of your floor and equipment. Then list your plans side by side, monthly, quarterly and yearly, with what each one includes. End with a single clear button: ask for a free trial or call.",
        ],
        bullets: [
          "Membership plans with prices",
          "Morning, evening and ladies' batch timings",
          "Trainer introductions and certificates",
          "Member reviews and results shared with their permission",
          "FAQ on fees, freezing a plan, lockers and parking",
        ],
      },
      {
        heading: "Personal trainers and online coaches",
        body: [
          "Use the same page for one-to-one coaching. Say who you help, how a week works, and what a client gets. A short enquiry form asking for the person's goal and preferred time saves many back-and-forth messages.",
        ],
      },
    ],
    steps: [
      "Reserve minisites.codelove.in/yourgym.",
      "Choose a gym or yoga template.",
      "Add your plans, batch timings and photos.",
      "Add a trial enquiry form and a WhatsApp button, then publish.",
    ],
    faqs: [
      {
        question: "Can members pay fees on the website?",
        answer: "There is no built-in payment system. You can add a button that opens your own payment link, or collect fees the way you do now.",
      },
      {
        question: "Can I show a class timetable?",
        answer: "Yes. Write the batches in a text section or use one card per class with its day, time and trainer.",
      },
      {
        question: "Can I see how many people visit?",
        answer: "Yes. The dashboard shows visits and which buttons people tapped.",
      },
    ],
    related: ["freelancer-one-page-site", "salon-website-builder", "small-business-mini-site"],
  },
  {
    slug: "clinic-website-builder",
    label: "Clinic & doctor website",
    keyword: "clinic website",
    alsoFor: ["doctor website builder free", "dental clinic website", "physiotherapy website"],
    title: "Free Clinic Website Builder for Doctors & Dentists",
    description:
      "Make a free website for your clinic, dental practice or physiotherapy centre: doctors, treatments, consulting hours, map and an appointment request form.",
    h1: "Free clinic website builder for doctors and dentists",
    intro:
      "Patients want to know which doctor is in, when, and how to reach the clinic. A calm, simple page with those answers cuts phone calls and helps new patients feel sure before they visit.",
    templates: ["pearl-dental", "clinic"],
    photo: "clinic-chair",
    sections: [
      {
        heading: "What a clinic page needs",
        body: [
          "Put consulting hours and the phone number where they can be seen without scrolling. Below that, introduce each doctor with qualification and registration details, then list your treatments in plain words.",
        ],
        bullets: [
          "Doctors, qualifications and days available",
          "Treatments explained in simple language",
          "Consulting hours, holidays and emergency number",
          "Map link, parking and lift details",
          "FAQ on first visit, reports to bring and fees",
        ],
      },
      {
        heading: "Appointment requests, not medical records",
        body: [
          "Use the Appointment booking form to ask for a name, phone number and preferred time. Please don't ask for reports, diagnoses or other health details in the form: it is made for enquiries, not for storing medical records.",
        ],
      },
      {
        heading: "Keep claims honest",
        body: [
          "Rules on how doctors may advertise differ from place to place. Stick to facts such as qualifications, services and timings, avoid promising results, and check your own council's rules before you add patient reviews.",
        ],
      },
    ],
    steps: [
      "Reserve minisites.codelove.in/yourclinic.",
      "Pick a clinic template and add the doctors.",
      "List treatments, hours and the map link.",
      "Add the appointment request form and publish.",
    ],
    faqs: [
      {
        question: "Can patients book a confirmed appointment online?",
        answer: "They send a request with their preferred time. Your front desk calls or messages back to confirm it.",
      },
      {
        question: "Is it suitable for a dental clinic?",
        answer: "Yes. The Pearl Street template was made for dental and medical clinics, with treatments, doctors and hours already laid out.",
      },
      {
        question: "Do I need a designer?",
        answer: "No. You replace the sample text and photos with your own. If you get stuck, ask for help from the Help page.",
      },
    ],
    related: ["small-business-mini-site", "salon-website-builder", "mini-website-builder-india"],
  },
  {
    slug: "tuition-website-builder",
    label: "Tuition & coaching class website",
    keyword: "tuition website",
    alsoFor: ["coaching centre website", "free website for teachers", "play school website", "tutor website builder"],
    title: "Free Tuition Website Builder for Tutors & Classes",
    description:
      "Make a free website for your tuition centre, coaching class, play school or online teaching: subjects, batches, fees, results and an admission enquiry form.",
    h1: "Free tuition website builder for tutors and coaching classes",
    intro:
      "Parents ask the same questions every June: which classes, which subjects, what timing, how much. Put the answers on one page, share it in school groups, and collect admission enquiries in one list.",
    templates: ["tutor", "academy", "kids-class", "little-banyan"],
    photo: "desk-plant",
    sections: [
      {
        heading: "Answer parents' questions first",
        body: [
          "Use one card per class or subject with the board, the days, the time and the fee. Parents can compare batches in seconds and message you about the right one.",
        ],
        bullets: [
          "Classes, subjects and boards covered",
          "Batch timings and seats per batch",
          "Teacher introduction and experience",
          "Words from parents and past students",
          "Address, map and online class details",
        ],
      },
      {
        heading: "One list for all admission enquiries",
        body: [
          "Instead of names spread over calls, chats and paper, add a form that asks for the student's class, subjects and the parent's phone number. Each entry can be marked as read and answered with one tap, and the full list exports to Excel or Google Sheets.",
        ],
      },
      {
        heading: "Showing results",
        body: [
          "Results help, but ask before you publish a student's name, photo or marks. Without permission, use totals instead, such as how many students passed or how many years you have taught.",
        ],
      },
    ],
    steps: [
      "Reserve minisites.codelove.in/yourclasses.",
      "Choose an education template.",
      "Add subjects, batches and fees.",
      "Add the enquiry form, publish, and share the link with parents.",
    ],
    faqs: [
      {
        question: "Can I hold online classes on the site?",
        answer: "The page doesn't host video classes. Add a button to your Zoom, Google Meet or YouTube link and students join from there.",
      },
      {
        question: "Can I put notes and question papers there?",
        answer: "You can add buttons that open files you keep in Google Drive or another service.",
      },
      {
        question: "Is it free for a single home tutor?",
        answer: "Yes. It is free for a home tutor and for a full coaching centre.",
      },
    ],
    related: ["freelancer-one-page-site", "small-business-mini-site", "resume-website-maker"],
  },
  {
    slug: "resume-website-maker",
    label: "Resume & CV website",
    keyword: "resume website",
    alsoFor: ["free online resume website", "CV website maker", "resume link for job application"],
    title: "Free Resume Website Maker: Your CV as a Link",
    description:
      "Turn your resume into a free website: experience, skills, projects and contact buttons on one link for job applications, LinkedIn and email. No coding.",
    h1: "Free resume website maker for students and job seekers",
    intro:
      "A PDF says what you did. A resume website also shows it, with projects, photos and working links. Send one short address with your application and keep it up to date without attaching a new file each time.",
    templates: ["metro-resume", "resume", "developer", "minimal-me"],
    photo: "cowork-loft",
    sections: [
      {
        heading: "What to include",
        body: [
          "Recruiters skim, so lead with your name, the role you want and your strongest proof. Then give your experience, newest first, with one or two results per job.",
        ],
        bullets: [
          "A two-line summary with your target role",
          "Experience and internships with results",
          "Projects with links to the live work or code",
          "Skills, education and certificates",
          "Email, LinkedIn and GitHub buttons",
        ],
      },
      {
        heading: "For freshers with little experience",
        body: [
          "College projects, internships, volunteering and competitions all count. Pick three, and for each write what the problem was, what you did and what came out of it. That tells more than a long list of skills.",
        ],
      },
      {
        heading: "Keep the PDF as well",
        body: [
          "Many job portals only read an uploaded file, so keep a PDF resume and add your website link at the top of it. Leave your home address and date of birth off the public page.",
        ],
      },
    ],
    steps: [
      "Reserve minisites.codelove.in/yourname.",
      "Pick a résumé template.",
      "Fill in your experience, projects and skills.",
      "Publish and add the link to your PDF, LinkedIn and email signature.",
    ],
    faqs: [
      {
        question: "Resume website or portfolio website?",
        answer: "Use a resume page when you are applying for jobs and your history matters most. Use a portfolio when the work itself, such as design or photos, should come first.",
      },
      {
        question: "Can recruiters download my CV?",
        answer: "Yes. Add a button that links to your PDF in Google Drive or another file service.",
      },
      {
        question: "Will my name show up on Google?",
        answer: "It can. The Google & SEO tab lets you set the page title and description, but Google decides what it lists and when.",
      },
    ],
    related: ["portfolio-mini-website", "freelancer-one-page-site", "free-mini-website-builder"],
  },
  {
    slug: "homestay-website-builder",
    label: "Homestay & small hotel website",
    keyword: "homestay website",
    alsoFor: ["free hotel website builder", "guest house website", "farm stay website", "travel agency website"],
    title: "Free Homestay Website Builder for Direct Bookings",
    description:
      "Make a free website for your homestay, guest house or small hotel: rooms, rates, photos, house rules, map and direct booking requests on WhatsApp.",
    h1: "Free homestay website builder for direct booking requests",
    intro:
      "Guests who find you on a booking site often search your name next. Give them a page of your own with rooms, rates and real photos, so they can write to you directly.",
    templates: ["kurinji-house", "travel"],
    photo: "mist-valley",
    sections: [
      {
        heading: "Show the stay, not just the rooms",
        body: [
          "Use one card per room with its photo, the number of guests and the rate. Then show what makes the place worth the drive: the view, the food, the walk nearby, the family who runs it.",
        ],
        bullets: [
          "Rooms with rates and what's included",
          "Photos of the rooms, bathroom, view and food",
          "Check-in time, house rules and cancellation terms",
          "How to reach you by bus, train or car",
          "Places to see nearby with rough travel times",
        ],
      },
      {
        heading: "Take booking requests directly",
        body: [
          "Add a form for dates and number of guests, or a WhatsApp button. You check your own calendar, reply with the rate and take the advance your usual way. The site takes no commission. It also has no live availability calendar, so always confirm the dates yourself.",
        ],
      },
    ],
    steps: [
      "Reserve minisites.codelove.in/yourstay.",
      "Choose the homestay or travel template.",
      "Add rooms, rates, photos and house rules.",
      "Add WhatsApp and a request form, then put the link on Google Maps and Instagram.",
    ],
    faqs: [
      {
        question: "Will it show which dates are free?",
        answer: "No. Guests send a request with their dates and you confirm it. That works well for a few rooms; a large hotel needs a proper booking system.",
      },
      {
        question: "Do you charge commission?",
        answer: "No. Guests contact you directly and the page itself is free.",
      },
      {
        question: "Can I use it with booking sites?",
        answer: "Yes. You can also add buttons to your listings there. Check the terms of each booking site about showing different rates.",
      },
    ],
    related: ["restaurant-website-builder", "photography-gallery-site", "small-business-mini-site"],
  },
];
