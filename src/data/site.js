// All copy, links and images live here — edit this file to update the site.
// Images are currently served from your Framer CDN; drop files into /public and
// swap the URLs (e.g. '/images/bubbles.png') when you move off Framer.

const CDN = 'https://framerusercontent.com'

export const site = {
  name: 'Deepti Gupta',
  email: 'dee99.gupta@gmail.com',
  calendly: 'https://calendly.com/dee99-gupta/30min',
  resume: 'https://deeptea.framer.website/resume', // TODO: replace with /resume.pdf
  logo: '/logo-deeptea.svg',
  playgroundBadge: `${CDN}/images/FKcc8lbu6RHCVs5HPBwbb8Ju6E.png`,
  heroVideo: `${CDN}/assets/dcs4vpT5f2x5eiSsh3TGk15RNs4.webm`,
  socials: [
    { label: 'LinkedIn', short: 'in', href: 'https://www.linkedin.com/in/deepti-gupta-594592210/' },
    { label: 'Behance', short: 'Bē', href: 'https://www.behance.net/deep_tea' },
    { label: 'Instagram', short: 'ig', href: 'https://www.instagram.com/design_it_deep' },
  ],
}

// ---------- Hero: interactive pixel grid ----------
// One belief + ~three images per composition, placed on a cell grid.
// Positions are 1-based { c: column, r: row, w: width, h: height } in cells.
// `d` = desktop grid (12 × 6), `m` = mobile grid (6 × 9).
// `fit: 'contain'` keeps cut-out images (transparent PNGs) whole, like objects on the grid.
// `back` = the solid colour an image shows when it is flipped.

const unsplash = (id) => `https://images.unsplash.com/${id}?w=900&q=75&auto=format&fit=crop`

// Earthen palette for shapes and grid tiles; maroon stays the ink (type, line, logo)
export const palette = {
  paper: '#EEE8DC',
  ink: '#7A1C2A', // maroon
  coffee: '#51392B',
  terracotta: '#C77E5B',
  mustard: '#C69536',
  olive: '#70765A',
  sand: '#DDCDB3',
}
const P = palette

export const hero = {
  greetingHindi: 'नमस्ते',
  name: 'Deepti Gupta',
  role: 'Product Designer',
  meta: 'Portfolio — 2026',
  grid: { d: { cols: 12, rows: 6 }, m: { cols: 6, rows: 9 } },
  idleSeconds: 10,
  intro:
    'I’m a product designer with roots in architecture (IIT BHU) and a habit of illustrating. I design for usability, clarity and feel — products that are personal, soothing or refreshing, never a generic template.',
  closing: [
    { t: 'Designed', strong: true },
    { t: ' around people, crafted ' },
    { t: 'with intention', strong: true },
    { t: '.' },
  ],
  compositions: [
    {
      id: 'feeling',
      title: 'The feeling',
      quote: ['I design experiences', 'that feel like a', 'warm cup of chai.'],
      quotePos: { d: { c: 1, r: 2, w: 6, h: 3 }, m: { c: 1, r: 1, w: 6, h: 3 } },
      colors: [P.terracotta, P.mustard, P.sand, P.mustard],
      images: [
        { src: unsplash('photo-1786161320176-96236ee66981'), alt: 'Glass of chai in a sunlit room', back: P.terracotta,
          d: { c: 8, r: 1, w: 2, h: 3 }, m: { c: 1, r: 4, w: 2, h: 3 } },
        { src: unsplash('photo-1626785462944-60d2db56c1c5'), alt: 'Sunlight through a window', back: P.mustard,
          d: { c: 10, r: 4, w: 3, h: 2 }, m: { c: 3, r: 5, w: 4, h: 2 } },
        { src: unsplash('photo-1619581073186-5b4ae1b0caad'), alt: 'Clay kulhads on a table', back: P.sand,
          d: { c: 11, r: 1, w: 1, h: 1 }, m: { c: 6, r: 8, w: 1, h: 1 } },
      ],
      fills: [
        { c: 7, r: 5, color: P.terracotta, m: { c: 4, r: 4 } },
        { c: 12, r: 2, color: P.mustard, m: { c: 3, r: 8 } },
        { c: 2, r: 6, color: P.sand, m: { c: 1, r: 9 } },
        { c: 9, r: 6, color: P.mustard, m: { c: 5, r: 9 } },
      ],
    },
    {
      id: 'philosophy',
      title: 'The philosophy',
      quote: ['Creativity makes us', 'human — and our', 'products too.'],
      quotePos: { d: { c: 6, r: 3, w: 7, h: 3 }, m: { c: 1, r: 5, w: 6, h: 3 } },
      colors: [P.olive, P.terracotta, P.mustard, P.sand],
      images: [
        // Deepti's own digital painting
        { src: 'https://framerusercontent.com/images/0F0ydxAFTB2ramtVOw7lFH40Y.png', alt: 'Digital painting by Deepti', back: P.olive,
          d: { c: 1, r: 1, w: 2, h: 2 }, m: { c: 1, r: 1, w: 3, h: 3 } },
        { src: unsplash('photo-1783764245498-31991c8a6cae'), alt: 'Floral block-print pattern', back: P.terracotta,
          d: { c: 3, r: 4, w: 2, h: 2 }, m: { c: 4, r: 8, w: 3, h: 2 } },
        { src: unsplash('photo-1739242895622-ed842c09d596'), alt: 'Hands drawing a kolam', back: P.mustard,
          d: { c: 9, r: 1, w: 2, h: 2 }, m: { c: 5, r: 2, w: 2, h: 2 } },
      ],
      fills: [
        { c: 4, r: 2, color: P.olive, m: { c: 4, r: 1 } },
        { c: 7, r: 1, color: P.terracotta, m: { c: 6, r: 4 } },
        { c: 1, r: 5, color: P.mustard, m: { c: 1, r: 8 } },
        { c: 12, r: 1, color: P.sand, m: { c: 2, r: 9 } },
      ],
    },
    {
      id: 'craft',
      title: 'The craft',
      quote: ['Easy to use.', 'Easy on the eyes.', 'Built to work.'],
      quotePos: { d: { c: 1, r: 1, w: 6, h: 2 }, m: { c: 1, r: 1, w: 6, h: 2 } },
      colors: [P.coffee, P.sand, P.olive, P.mustard],
      images: [
        // Deepti's Bubbles app screens (cut-out PNG)
        { src: 'https://framerusercontent.com/images/SHaGvpGxFHnzYXed919YHazSorg.png', alt: 'Bubbles app screens', back: P.sand, fit: 'contain',
          d: { c: 8, r: 1, w: 3, h: 2 }, m: { c: 1, r: 3, w: 4, h: 2 } },
        { src: unsplash('photo-1581291518633-83b4ebd1d83e'), alt: 'Hand sketching wireframes', back: P.coffee,
          d: { c: 3, r: 4, w: 2, h: 2 }, m: { c: 5, r: 4, w: 2, h: 2 } },
        { src: unsplash('photo-1777783577112-97d9ba648394'), alt: 'Vintage radio tuning dial', back: P.olive,
          d: { c: 11, r: 4, w: 1, h: 1 }, m: { c: 2, r: 7, w: 2, h: 2 } },
      ],
      fills: [
        { c: 7, r: 4, color: P.coffee, m: { c: 5, r: 3 } },
        { c: 12, r: 1, color: P.mustard, m: { c: 1, r: 6 } },
        { c: 6, r: 6, color: P.terracotta, m: { c: 6, r: 7 } },
        { c: 9, r: 5, color: P.mustard, m: { c: 4, r: 9 } },
      ],
    },
    {
      id: 'approach',
      title: 'The approach',
      quote: ['Curiosity', 'before conclusions.'],
      quotePos: { d: { c: 4, r: 4, w: 7, h: 2 }, m: { c: 1, r: 6, w: 6, h: 2 } },
      colors: [P.olive, P.mustard, P.coffee, P.sand],
      images: [
        { src: unsplash('photo-1516522184673-de15e930962f'), alt: 'Geometry of a stepwell', back: P.mustard,
          d: { c: 1, r: 1, w: 3, h: 3 }, m: { c: 1, r: 1, w: 3, h: 4 } },
        { src: unsplash('photo-1767093061114-fca0e996d6cb'), alt: 'Hand holding a vintage camera', back: P.olive,
          d: { c: 9, r: 1, w: 2, h: 2 }, m: { c: 5, r: 1, w: 2, h: 2 } },
        { src: unsplash('photo-1512119706465-5f60cf4d3e2d'), alt: 'Terracotta tiles with leaves', back: P.coffee,
          d: { c: 12, r: 4, w: 1, h: 2 }, m: { c: 6, r: 8, w: 1, h: 2 } },
      ],
      fills: [
        { c: 5, r: 2, color: P.olive, m: { c: 4, r: 3 } },
        { c: 7, r: 1, color: P.mustard, m: { c: 5, r: 4 } },
        { c: 2, r: 5, color: P.terracotta, m: { c: 1, r: 9 } },
        { c: 11, r: 3, color: P.sand, m: { c: 3, r: 8 } },
      ],
    },
  ],
}

/*
  Photo credits (Unsplash License — free to use, hotlinked from images.unsplash.com):
  chai glass — Giri · window light — Huma Kabakci · kulhads — Harsh Pandey
  block print — The Metropolitan Museum of Art · kolam — Karthick Gislen
  wireframes — Kelly Sikkema · radio dial — Sung Jin Cho
  stepwell — Wim Arys · vintage camera — Tuaans · terracotta tiles — Tim Mossholder
*/

// layout: 'feature' = full-width colored card, 'square' = half-width, 'wide' = full-width banner, 'small' = third
export const projectGroups = [
  {
    title: 'UI/UX Case Studies',
    projects: [
      {
        slug: 'bubbles',
        name: 'Bubbles',
        subtitle: 'Sustainable clothing for kids',
        description: 'Enhancing trust and easy selling for a pre-loved clothing marketplace',
        image: `${CDN}/images/SHaGvpGxFHnzYXed919YHazSorg.png`,
        bg: null,
        layout: 'feature',
        href: 'https://deeptea.framer.website/ux/bubbles',
        cta: true,
      },
      {
        slug: 'mybyk',
        name: 'Mybyk',
        subtitle: 'Social Cycling Experiences',
        description:
          'Introducing community engagement and curated cycling routes tailored for leisure rides and daily fitness—enhancing user confidence, well-being, and community exploration.',
        image: `${CDN}/images/VEnM2NH2vWcXCxsamdfkOerEuk.png`,
        bg: null,
        layout: 'feature',
        href: 'https://deeptea.framer.website/ux/mybyk',
        cta: true,
      },
    ],
  },
  {
    title: 'Visual Design',
    projects: [
      {
        slug: '36dot',
        name: '36 Days of Type',
        description:
          "36 DOT is a global Typography challenge open to designers' interpretation and offers an infinite choice of design style.",
        image: `${CDN}/images/A1UuZZ0sMSFbi6BuoesoIVBBHw.png`,
        layout: 'square',
        href: 'https://deeptea.framer.website/illustrations/36dot',
      },
      {
        slug: 'misc',
        name: 'Miscellaneous',
        description:
          'Created a series of digital paintings experimenting with brush styles and character concepts, aimed at refining illustration skills',
        image: `${CDN}/images/0F0ydxAFTB2ramtVOw7lFH40Y.png`,
        layout: 'square',
        href: 'https://deeptea.framer.website/illustrations/misc',
      },
      {
        slug: 'merch',
        name: 'Merch Design',
        description:
          'A visual exploration across styles, this series experiments with merchandise design and packaging',
        image: `${CDN}/images/jkefpjgAWGujS40WPoV1EV4s8.png`,
        layout: 'wide',
        href: 'https://deeptea.framer.website/illustrations/merch',
      },
    ],
  },
  {
    title: 'Logo Design & Branding',
    projects: [
      {
        slug: 'niti',
        name: 'Niti.ai',
        tag: 'Brochure Design',
        description: 'Showcasing financial solutions for Niti.ai at the Global Fintech Festival',
        image: `${CDN}/images/ztDMsu1DnKtM1q22tba129WS0YE.png`,
        layout: 'small',
        href: 'https://deeptea.framer.website/graphics/niti',
      },
      {
        slug: 'trovex',
        name: 'Trovex AI',
        tag: 'Logo Design & Branding',
        description: 'AI learning platform to enhance sales performance and customer engagement.',
        image: `${CDN}/images/7XwXJrPHgkje2tdFI199xmCZaMg.png`,
        layout: 'large',
        href: 'https://deeptea.framer.website/graphics/trovex',
      },
      {
        slug: 'rapidata',
        name: 'Rapidata.ai',
        tag: 'Logo Design & Branding',
        description: 'Human-powered data annotation for precise AI training.',
        image: `${CDN}/images/1XY38L4ibhuIdikgRL7gWyTolbs.png`,
        layout: 'wide',
        href: 'https://deeptea.framer.website/graphics/rapidata',
      },
    ],
  },
]

export const about = {
  heading: 'Hi! I am Deepti Gupta',
  photo: `${CDN}/images/32cwSG8udHPAexPl4UDsfUW9PI.png`,
  bio: [
    'I am a passionate designer graduated from ',
    { strong: 'IIT(BHU) Varanasi' },
    '. Formally, I studied architecture but it kindled my interest towards design. With few more learning steps here n there, I finally found my way to product design. There has been no stopping to that endless exploration to different domains of creativity ever since. I am always curious to try new things - whether its painting, digital art or motion design. I like to experiment everyday.',
  ],
  philosophy: {
    title: 'Yoda Philosophies',
    aside: "( it's not that boring, promise)",
    text: 'There will always be one more texture, little more whitespace, or some weird font stopping the design from perfection. Our job is to iterate, not until it looks pleasing to the eyes but when it solves a problem and conveys our idea most efficiently.',
    highlight: "Design Sense isn't achieved in a day, we make mistakes & learn gradually",
    image: `${CDN}/images/3LaLKJgVP125E388VmOK3SFHVA.png`,
  },
  journey: {
    title: 'My Journey',
    aside: '(masters in writing a biography)',
    // NOTE: on the live site this intro repeats the philosophy text — likely a placeholder. Replace when ready.
    intro:
      'There will always be one more texture, little more whitespace, or some weird font stopping the design from perfection. Our job is to iterate, not until it looks pleasing to the eyes but when it solves a problem and conveys our idea most efficiently.',
    milestones: [
      {
        year: '2021',
        title: 'Design Rush | E-Cell IIT BHU',
        points: [
          'I worked along with my friend Rafee. We designed an app called “FinHelp”',
          'I hadn’t touched Figma before that, all I knew was how to make random shapes on Illustrator. But this was the perfect head-start.',
        ],
        note: 'But Oh my my! we still find that design so cringe.',
      },
      {
        year: '2022',
        title: 'Design Club, IIT (BHU) & MAS',
        points: [
          'The ‘actual’ design lesson started in the design club with a bunch of lovely seniors. We worked day n night to make that one perfect poster for college fests.',
          'My Analytics School was my first internship. The first wireframes and design which actually came live.',
        ],
        note: 'The grind was totally worth it to actually learn design',
      },
      {
        year: '2023',
        title: 'Niti.ai & Becoming the “Secy”',
        points: [
          'Meeting the loveliest founders at Niti.ai with a great work culture. They taught me everything about product journey and also about the industry',
          'I was nominated the Secretary of Design Club (IIT BHU). I took up responsibility of workshops, learning and heading design teams of various fests including FMC Weekend & Spardha.',
        ],
        note: 'Professional growth peaked here',
        after: '& the learning continues…',
      },
    ],
  },
  photobooth: [
    { caption: "Orientation 23'", src: `${CDN}/images/lvffdWoMPxmcSJ7VZKHExL3M2Ho.jpg` },
    { caption: 'The Design Club', src: `${CDN}/images/FZQl8HgZPN3MYz7xQKV6EfSF4.jpg` },
    { caption: "Orientation 22'", src: `${CDN}/images/UkWTffPEZ7ijQcjqWKfjhqgR7to.jpg` },
    { caption: 'Hosting Workshops', src: `${CDN}/images/KEHXEHxsx4WWf1zO2tql0RQUTXw.jpg` },
    { caption: "Vista 23'", src: `${CDN}/images/EUA8jTDgCB8Pk8IfHerLB0CQA.jpg` },
    { caption: "Orientation '24", src: `${CDN}/images/RyI1epCTFseiTJYwvcuSggC8wM.jpg` },
  ],
}
