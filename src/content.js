/*
  ─────────────────────────────────────────────────────────────
  YOUR CONTENT
  Fill in this file. Everything here appears on the site.
  Leave a list empty and the site shows empty "frames" with the
  fields still to fill, so nothing is ever made up for you.

  Images: put your artwork files in public/works/ and
  write the path, e.g. "works/my-piece.jpg".
  ─────────────────────────────────────────────────────────────
*/
const SITE = {
  artist: {
    name: "Binit Barui",
    email: "binitbarui9090@gmail.com",
    // Optional links. Remove any you don't use.
    links: [
      // { label: "Instagram", url: "https://instagram.com/..." },
      // { label: "Behance",   url: "https://behance.net/..." },
    ],
  },

  /* 04 — SELECTED WORKS: your strongest pieces (3–6 is plenty)
     These are studies in looking: a print of someone else's painting, read closely
     with circles and colour-coded notes (yellow: what I see, pink: what I ask,
     green: what I think it means). The words come from the notes on each sheet. */
  works: [
    {
      title: "Close, and worlds apart",
      year: "2025",
      image: "works/study-echo-and-narcissus.jpg",
      inspiration: "Echo and Narcissus, John William Waterhouse, 1903.",
      concept:
        "Two people a few feet apart who never meet. Echo loses herself loving another; Narcissus loses himself loving only himself.",
      story:
        "I circled his hand at the water's edge and her face. The yellow notes are what I saw: he is deeply in love with himself, his reflection, and she looks sad and lost. The pink ones are what I couldn't answer, like why he is so obsessed with his own face. The green one is my reading: they are physically close, but emotionally worlds apart.",
      tools: "A printed reproduction, ink, dashed circles and colour-coded sticky notes.",
    },
    {
      title: "The outline in the shadow",
      year: "2025",
      image: "works/study-the-shadow.jpg",
      inspiration: "The Shadow, Edmund Blair Leighton, 1909.",
      concept:
        "A farewell in one frame. The ship is waiting, he is in a hurry, and she traces the outline of his shadow on the wall instead of looking at him.",
      story:
        "My first questions were pink: why draw an outline on a shadow, and what is this moment? The green notes are where I landed: she knows he might not return; maybe he is leaving for a war. Then, honestly: I don't know, man. The last thing I wrote was the love. I gave it 9.5.",
      tools: "A printed reproduction, ink, dashed circles and colour-coded sticky notes.",
    },
    {
      title: "Only two are not looking",
      year: "2025",
      image: "works/study-las-meninas.jpg",
      inspiration: "Las Meninas, Diego Velázquez, 1656.",
      concept:
        "A room full of people, a painter behind a huge canvas, and only two of them not looking out towards us.",
      story:
        "This sheet has the most notes: ten things seen before a single question. An artist with a long canvas, a girl holding the little princess's hand, a man standing on the stairs, a foot resting on the dog. Then the questions: why is that man on the stairs, and why does the dog show no reaction? My reading: the dog shows loyalty, even when someone in the house hurts him. Or is the painting about wealth, or jealousy? 8.8.",
      tools: "A printed reproduction, ink, circles and colour-coded sticky notes.",
    },
  ],

  /* 05 — ART COLLECTION: everything. `category` builds the filter buttons. */
  collection: [
    { title: "Close, and worlds apart", year: "2025", medium: "Notes on Waterhouse, Echo and Narcissus (1903)",
      category: "Study", image: "works/study-echo-and-narcissus.jpg" },
    { title: "The outline in the shadow", year: "2025", medium: "Notes on Blair Leighton, The Shadow (1909)",
      category: "Study", image: "works/study-the-shadow.jpg" },
    { title: "Only two are not looking", year: "2025", medium: "Notes on Velázquez, Las Meninas (1656)",
      category: "Study", image: "works/study-las-meninas.jpg" },
    { title: "Why the candle?", year: "2025", medium: "Notes on Van Eyck, The Arnolfini Portrait (1434)",
      category: "Study", image: "works/study-the-arnolfini-portrait.jpg" },
    { title: "Five minutes before", year: "2025", medium: "Notes on Waterhouse, Ophelia (1894)",
      category: "Study", image: "works/study-ophelia.jpg" },
    { title: "Not worthy enough", year: "2025", medium: "Notes on Van Gogh, The Starry Night (1889)",
      category: "Study", image: "works/study-the-starry-night.jpg" },
  ],

  /* 06 — CREATIVE PROCESS: one project, followed from start to finish.
     Each step's text/image is optional; empty steps show a prompt. */
  process: {
    project: "one study, The Shadow",
    steps: [
      { key: "Initial thought", text: "A print clipped to the board, the title and the painter written across the top.", image: "" },
      { key: "Inspiration", text: "The Shadow, Edmund Blair Leighton, 1909: a knight about to leave, and a woman tracing the outline of his shadow on the wall.", image: "" },
      { key: "Exploration", text: "Dashed circles around what holds the eye: the outline in the shadow, the ship waiting, his sword. Yellow notes list what is there.", image: "" },
      { key: "Experimentation", text: "Pink notes ask what the picture doesn't say: why draw an outline on a shadow? What is the moment?", image: "" },
      { key: "Final result", text: "Green notes read it: she knows he might not return. Then a score: 9.5.", image: "works/study-the-shadow.jpg" },
    ],
  },
};

export default SITE;
