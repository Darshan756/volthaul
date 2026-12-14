// The brand in one place: change the name here and it changes everywhere (title, header, footer, copy).
// A fictional brand for this demo — change it here and it changes everywhere.
export const BRAND = {
  name: "VoltHaul",
  short: "VoltHaul",
  // the hero's h1: the job, then the promise. Each sentence is split into phrases that never break inside, so a phone
  // shows "Move anything / across town. / No surge. / No surprises." (never "No surge. No / surprises."); wider screens
  // join each sentence back onto one line. Longest phrase: 259 px at the phone size (40 px), fits a 320 px screen (288).
  headline: [["Move anything", "across town."], ["No surge.", "No surprises."]],
  tagline: "Fixed-price goods transport across the city, on an electric-first fleet.",
} as const;
