export interface HowToStep {
  label?: string;
  text: string;
}

export interface HowToExampleInput {
  label: string;
  value: string;
}

export interface HowToLink {
  label: string;
  to: string;
  external?: boolean;
}

export interface HowToSlide {
  id: string;
  section: string;
  title: string;
  summary?: string;
  image: string;
  imageAlt: string;
  steps: HowToStep[];
  exampleInputs?: HowToExampleInput[];
  tip?: string;
  links?: HowToLink[];
}

export const HOW_TO_PDF_URL = '/how-to/partner-masjid-admin-guide.pdf';

export const HOW_TO_SLIDES: readonly HowToSlide[] = [
  {
    id: 'welcome',
    section: 'Getting Started',
    title: 'Welcome',
    summary: 'Manage your masjid prayer times, team, and Claude AI in minutes.',
    image: '/how-to/slides/01-welcome.webp',
    imageAlt:
      'Overview of the public prayer times screen alongside the Partner Masjid Admin dashboard.',
    steps: [
      { label: 'Public & TV Display', text: 'Share live prayer times and lobby TV widgets.' },
      { label: 'Rules & Overrides', text: 'Set permanent defaults plus temporary date changes.' },
      { label: 'Team & Claude AI', text: 'Add staff roles or update times via Claude.' },
    ],
  },
  {
    id: 'request-masjid',
    section: 'Getting Started',
    title: 'Request Your Masjid',
    image: '/how-to/slides/02-request-masjid.webp',
    imageAlt:
      'Public prayer page footer switcher and the Request to add your masjid form with example inputs.',
    steps: [
      { text: 'Tap the masjid name in the bottom footer.' },
      { text: 'Tap "Request to add your masjid".' },
      { text: 'Enter name, address, and email, then Submit.' },
    ],
    exampleInputs: [
      { label: 'Name', value: 'Masjid Al-Noor' },
      { label: 'Address', value: '1234 Main St, Surrey, BC' },
      { label: 'Email', value: 'admin@masjidalnoor.org' },
    ],
  },
  {
    id: 'sign-in',
    section: 'Getting Started',
    title: 'Sign In (/admin)',
    image: '/how-to/slides/03-sign-in.webp',
    imageAlt: 'Admin sign-in screen showing Continue with Google and Email + Password fields.',
    steps: [
      { label: 'New admins', text: 'Click Continue with Google.' },
      { label: 'Invited staff', text: 'Sign in with your email and temporary password.' },
    ],
    tip: 'Bookmark iqama.theisbc.ca/admin for quick access.',
  },
  {
    id: 'request-access',
    section: 'Getting Started',
    title: 'Request Admin Access',
    image: '/how-to/slides/04-request-access.webp',
    imageAlt:
      'Onboarding access request form and Pending Approval screen with Check approval status button.',
    steps: [
      { text: 'Pick your masjid (or "My masjid isn\'t listed").' },
      { text: 'Add a short note about your role and Submit.' },
      { text: 'Tap Check approval status while waiting.' },
    ],
    exampleInputs: [{ label: 'Note', value: 'Secretary at Masjid Al-Noor, managing iqama times.' }],
  },
  {
    id: 'masjid-profile',
    section: 'Masjid Setup',
    title: 'Masjid Profile & Logo',
    image: '/how-to/slides/05-masjid-profile.webp',
    imageAlt:
      'Masjid Settings page highlighting Name, Address, Coordinates, Timezone, Logo upload, Brand Color, and Save button.',
    steps: [
      { text: 'Enter Name, Address (auto-fills coordinates), and Timezone.' },
      { text: 'Upload a square masjid logo.' },
      { text: 'Pick a brand color and click Save.' },
    ],
    tip: 'Wrong Azan times? Check coordinates and timezone here first.',
  },
  {
    id: 'public-links',
    section: 'Masjid Setup',
    title: 'Share & Embed Links',
    image: '/how-to/slides/06-public-links.webp',
    imageAlt:
      'Public Links & Website Embed card showing Public Page URL, Widget URL, and Copy Embed Code button.',
    steps: [
      { label: 'Public URL', text: 'Share iqama.theisbc.ca/<slug> with your community.' },
      { label: 'TV Display', text: 'Open /widget/<slug> full-screen on lobby TVs.' },
      { label: 'Website', text: 'Copy the <iframe> embed code into your site.' },
    ],
  },
  {
    id: 'rules-vs-overrides',
    section: 'Iqama Management',
    title: 'Rules vs. Overrides',
    image: '/how-to/slides/07-rules-vs-overrides.webp',
    imageAlt:
      'Side-by-side comparison of Iqama Rules (permanent defaults) and Iqama Overrides (temporary date exceptions).',
    steps: [
      { label: 'Iqama Rules', text: 'Permanent defaults (e.g. Maghrib +5 min, Dhuhr 1:30 PM).' },
      { label: 'Overrides', text: 'Temporary date exceptions (e.g. Fajr 6:00 AM Dec 20–Jan 5).' },
    ],
    tip: 'Expired overrides automatically fall back to your Rules.',
  },
  {
    id: 'iqama-rules',
    section: 'Iqama Management',
    title: 'Edit Iqama Rules',
    image: '/how-to/slides/08-iqama-rules.webp',
    imageAlt:
      'Iqama Rules editor showing prayer cards, Rule Sheet modal, sticky unsaved bar, and Review & Save preview dialog.',
    steps: [
      { text: 'Open Iqama → Rules tab.' },
      { text: 'Tap a prayer card (e.g. Fajr) and set Fixed or Offset.' },
      { text: 'Click Review & save → check preview → Confirm.' },
    ],
    exampleInputs: [
      { label: 'Fixed', value: '06:00' },
      { label: 'Offset', value: '+15 min' },
    ],
  },
  {
    id: 'iqama-overrides',
    section: 'Iqama Management',
    title: 'Add an Override',
    image: '/how-to/slides/09-iqama-overrides.webp',
    imageAlt:
      'Overrides page and New Override modal with Prayer, Type, Time/Offset, Start Date, End Date, and Save.',
    steps: [
      { text: 'On Iqama → Overrides, click + New Override.' },
      { text: 'Pick Prayer, Fixed time or Offset, and Start/End dates.' },
      { text: 'Click Save.' },
    ],
    exampleInputs: [
      { label: 'Prayer', value: 'Fajr' },
      { label: 'Value', value: '06:15 (or +20 min)' },
      { label: 'Dates', value: 'Dec 20 – Dec 31' },
    ],
    tip: 'Dates for the same prayer cannot overlap.',
  },
  {
    id: 'weekly-view',
    section: 'Iqama Management',
    title: 'Verify Weekly View',
    image: '/how-to/slides/10-weekly-view.webp',
    imageAlt: 'Weekly View page showing date range picker and 7-day table of Azan and Iqama times.',
    steps: [
      { text: 'Open Weekly View in the sidebar.' },
      { text: 'Select the target week.' },
      { text: 'Double-check Azan, Iqama, and Jumuah times.' },
    ],
  },
  {
    id: 'ramadan-eid',
    section: 'Iqama Management',
    title: 'Ramadan & Eid',
    image: '/how-to/slides/11-ramadan-eid.webp',
    imageAlt:
      'Ramadan & Eid settings page highlighting moon sighting confirmation, Eid prayer times, and Qiyam controls.',
    steps: [
      { text: "Confirm 29 or 30 days for Ramadan / Dhul Qi'dah." },
      { text: 'Set 1st and optional 2nd Eid prayer times.' },
      { text: 'Configure Qiyam time if displayed.' },
    ],
    exampleInputs: [
      { label: '1st Eid', value: '08:00' },
      { label: '2nd Eid', value: '09:30' },
    ],
  },
  {
    id: 'team-roles',
    section: 'Team Management',
    title: 'Add a Team Member',
    image: '/how-to/slides/12-team-roles.webp',
    imageAlt:
      'Users & Roles page showing Add user form (Email, Temporary Password, Role) and team list with Reset password and Deactivate.',
    steps: [
      { text: 'Open Users & Roles (/admin/staff).' },
      { text: 'Enter email, temporary password (11+ chars), and role.' },
      { text: 'Click Add user.' },
    ],
    exampleInputs: [
      { label: 'Email', value: 'imam@masjidalnoor.org' },
      { label: 'Password', value: 'MasjidNoor#2026' },
      { label: 'Role', value: 'Editor / Admin / Owner' },
    ],
    tip: 'Owner: full access · Admin: settings & staff · Editor: overrides & Eid only.',
  },
  {
    id: 'claude-mcp-url',
    section: 'Claude AI (MCP)',
    title: 'Copy Claude MCP URL',
    image: '/how-to/slides/13-claude-mcp-url.webp',
    imageAlt: 'Claude MCP page highlighting the Connector URL and Copy button.',
    steps: [
      { text: 'Open Claude MCP in the sidebar (/admin/partner-mcp).' },
      { text: 'Click Copy next to your Connector URL.' },
    ],
    tip: 'MCP activates automatically once your masjid is approved.',
  },
  {
    id: 'claude-mcp-authorize',
    section: 'Claude AI (MCP)',
    title: 'Connect & Approve Claude',
    image: '/how-to/slides/14-claude-mcp-authorize.webp',
    imageAlt:
      'Claude custom connector dialog paired with the Iqama Admin OAuth consent screen showing the Approve button.',
    steps: [
      { text: 'In Claude: Settings → Connectors → Add custom connector.' },
      { text: 'Paste the URL and name it "Masjid Iqama".' },
      { text: 'Click Approve on the OAuth consent screen.' },
    ],
    exampleInputs: [{ label: 'Connector Name', value: 'Masjid Iqama' }],
  },
  {
    id: 'claude-mcp-project',
    section: 'Claude AI (MCP)',
    title: 'Claude Project & Sessions',
    image: '/how-to/slides/15-claude-mcp-project.webp',
    imageAlt:
      'Bottom half of Claude MCP page showing the copyable System Prompt card and Connected Sessions list with Revoke button.',
    steps: [
      { text: 'Paste the System Prompt into a Claude Project (optional).' },
      { text: 'Ask Claude to check or update Iqama times.' },
      { text: 'Revoke access anytime under Connected Sessions.' },
    ],
    exampleInputs: [{ label: 'Try asking', value: 'Add a Fajr override at 6:00 AM next week.' }],
  },
  {
    id: 'wrapup',
    section: 'Quick Reference',
    title: 'Quick Reference',
    image: '/how-to/slides/16-wrapup.webp',
    imageAlt: 'Quick reference checklist summarizing the 5 common Partner Masjid Admin tasks.',
    steps: [
      { label: 'Profile & Links', text: '/admin/masjid' },
      { label: 'Rules & Overrides', text: '/admin/iqama & /admin' },
      { label: 'Weekly & Eid', text: '/admin/schedule & /admin/eid' },
      { label: 'Team & Claude', text: '/admin/staff & /admin/partner-mcp' },
    ],
    links: [
      { label: 'Go to Admin', to: '/admin' },
      { label: 'Prayer Times', to: '/' },
      { label: 'Download PDF', to: HOW_TO_PDF_URL, external: true },
    ],
  },
];
