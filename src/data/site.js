// All copy, links and images live here — edit this file to update the site.
// Images are currently served from your Framer CDN; drop files into /public and
// swap the URLs (e.g. '/images/bubbles.png') when you move off Framer.

const CDN = 'https://framerusercontent.com'

export const site = {
  name: 'Deepti Gupta',
  email: 'dee99.gupta@gmail.com',
  calendly: 'https://calendly.com/dee99-gupta/30min',
  resume: 'https://deeptea.framer.website/resume', // TODO: replace with /resume.pdf
  logo: `${CDN}/images/Pvo6m7hRy5vAc2pZZF5iPoEzA.png`,
  playgroundBadge: `${CDN}/images/FKcc8lbu6RHCVs5HPBwbb8Ju6E.png`,
  heroVideo: `${CDN}/assets/dcs4vpT5f2x5eiSsh3TGk15RNs4.webm`,
  socials: [
    { label: 'LinkedIn', short: 'in', href: 'https://www.linkedin.com/in/deepti-gupta-594592210/' },
    { label: 'Behance', short: 'Bē', href: 'https://www.behance.net/deep_tea' },
    { label: 'Instagram', short: 'ig', href: 'https://www.instagram.com/design_it_deep' },
  ],
}

export const hero = {
  greetingHindi: 'नमस्ते',
  eyebrow: 'Deepti Gupta',
  role: 'Product designer & illustrator',
  // Headline: line1 + [typed word] + line2Rest, then line3 in grey
  line1: 'I design',
  typedWords: [
    { text: 'products', color: '#895486' },
    { text: 'brands', color: '#d9734e' },
    { text: 'illustrations', color: '#4f8f9b' },
    { text: 'experiences', color: '#6f9f4a' },
  ],
  line2Rest: 'that feel',
  line3: 'like a warm cup of chai.',
  // Full intro (TL;DR off). `strong` segments are highlighted.
  long: [
    { t: 'I’m a product designer and illustrator from ' },
    { t: 'IIT (BHU) Varanasi', strong: true },
    { t: '. I studied architecture, found my way to product design, and learned the product journey at ' },
    { t: 'Niti.ai', strong: true },
    { t: '. As Secretary of the ' },
    { t: 'Design Club', strong: true },
    { t: ', I ran workshops and led design teams for college fests. I care about usability, aesthetics and function, and I’m always experimenting with painting, digital art and motion.' },
  ],
  // Short version (TL;DR on)
  short: [
    'Product Design',
    'UI/UX',
    'Illustration',
    'Branding',
    'Logo Design',
    'Visual Design',
    'Merch & Packaging',
    'Motion Design',
  ],
}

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
        bg: '#CCDDE0',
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
        bg: '#BBDB95',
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
