// All homepage content lives here, so the design can change without touching the data.

export const profile = {
  name: 'Ahmed Sami',
  title: 'Software Engineer',
  tagline: "I love software and I'm trying to get better every day.",
};

const email = 'mailto:ahmed.sami.elsherif@gmail.com';
const linkedin = 'https://www.linkedin.com/in/a-sami';
const github = 'https://github.com/asamiz';

// Your profiles on other sites. Search engines use these to link them to this site.
export const profileLinks = [linkedin, github];

// Links on the homepage, each shown as a manga panel. `word` is the lettering on the panel (letters must exist in
// src/fonts/blade.py) and `panel` is the picture in src/assets/hero. To update the CV, replace public/cv.pdf.
export const introLinks = [
  { label: 'Email', word: 'EMAIL', panel: 'email', href: email },
  { label: 'LinkedIn', word: 'LINKEDIN', panel: 'linkedin', href: linkedin },
  { label: 'GitHub', word: 'GITHUB', panel: 'github', href: github },
  { label: 'CV', word: 'CV', panel: 'cv', href: '/cv.pdf' },
];
