// Each chapter: summary, video IDs, questions (25 per chapter)
// Unlock rule: previous chapter score >= 75% auto-unlocks; otherwise complete a task

const CHAPTERS = [
  {
    id: 1,
    title: "Chapter 1: Reality Check",
    summary: "Ade's WAEC celebration trip turns tragic when his father suffers a seizure...",
    videoYoutube: "VIDEO_ID_1",       // replace with your YouTube video ID
    videoTiktok: "TIKTOK_POST_ID_1",  // replace with TikTok post ID
    videoFacebook: "FACEBOOK_VIDEO_URL_1",
    questions: [
      {
        q: "Why were Ade, his father, and Uncle Deji on the road?",
        options: [
          "To register Jerry for a talent hunt",
          "To celebrate Ade's WAEC results with a trip to the zoo",
          "To collect a contractor's payment",
          "To visit the orphanage"
        ],
        answer: 1 // correct option index (0-based)
      }
      // ... add up to 25 questions per chapter
    ]
  }
  // Chapter 2 ... Chapter 11
];
