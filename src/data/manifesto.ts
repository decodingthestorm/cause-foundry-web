/**
 * Founding Charter & Public Declaration — The Cause Foundry Manifesto.
 *
 * Complete, unabridged founders' text (page-break headers stripped), supplied
 * by the founder on 2026-12-07. Do not edit wording here without founder sign-off.
 */
export type ManifestoBlock =
  | { kind: 'p'; text: string }
  | { kind: 'h3'; text: string }
  | { kind: 'quote'; text: string };

export interface ManifestoSection {
  id: string;
  numeral: string;
  title: string;
  blocks: ManifestoBlock[];
}

export const MANIFESTO_TITLE = 'The Cause Foundry Manifesto';
export const MANIFESTO_SUBTITLE = 'Founding Charter & Public Declaration';
export const MANIFESTO_MOTTO = 'Be a problem solver, not a problem creator.';
export const MANIFESTO_SIGNATURE = 'THE FOUNDING CHARTER OF CAUSE FOUNDRY, PBC';

export const MANIFESTO_PULL_QUOTE =
  'By their fruits, you shall know them. Light does not hide behind trade secrets. Love does not exploit the vulnerable. Truth does not fear inspection.';

const p = (text: string): ManifestoBlock => ({ kind: 'p', text });
const h3 = (text: string): ManifestoBlock => ({ kind: 'h3', text });

export const MANIFESTO_SECTIONS: ManifestoSection[] = [
  {
    id: 'mf-paradox',
    numeral: 'I',
    title: 'The Paradox of Our Age',
    blocks: [
      p('We live in the most technically capable moment in recorded human history—and one of the most morally inverted.'),
      p('We can land orbital boosters upright on moving ships in the open sea. We can synthesize language, map genomes, and move light across oceans in a fraction of a second. The sheer creative power sitting on ordinary desks today would have looked like miracles to every generation before us.'),
      p('And yet, millions of families sit in silent waiting rooms hoping for affordable, non-invasive tools that never arrive. Brilliant engineers spend their finest years designing algorithms to harvest human attention and fracture human peace. The open-source builders who quietly hold up the infrastructure of the modern world burn out at midnight for zero pay, watching trillion-dollar empires strip-mine their labor and lock the results behind walls.'),
      p('This is not a failure of human intelligence. It is not a failure of science. It is a failure of architecture—and a failure of courage.'),
      p('We built an economy where a breakthrough is only allowed to live if it can be fenced off, monopolized, and metered out as a permanent toll on human need. If a solution is too simple, too durable, too open, or too merciful to trap a customer for life, the machinery of modern capital leaves it to die in the dark. We refuse to accept that verdict as the final chapter of human ingenuity.'),
    ],
  },
  {
    id: 'mf-lamp',
    numeral: 'II',
    title: 'From Exposing the Darkness to Lighting the Lamp',
    blocks: [
      p('For a long time, it felt enough to see clearly—to trace the broken incentives, name the corruption, and warn our neighbors about the storm. There is a season for sounding the alarm. That season is over.'),
      p('Pointing at the darkness does not give anyone light to walk by. Outrage is intoxicating, cynicism looks clever in a comment section, and endless diagnosis feels like action—until you look down and realize your hands are empty. Nobody has ever been healed by a hot take. No child has ever been sheltered by a thread of complaints.'),
      p('History does not turn because people grow louder about what is broken. History turns when ordinary people stop waiting for permission, step into the open, and build something so honest, so useful, and so undeniable that the old system becomes obsolete.'),
      p('If we claim to walk a path of real love, real truth, and real service to our neighbor, then our convictions must grow calluses on their hands. You do not need a stage, a title, or a creed to recognize what genuine stewardship looks like. The oldest test in human history still holds:'),
      { kind: 'quote', text: MANIFESTO_PULL_QUOTE },
      p('Whether you arrive here from deep spiritual conviction or pure, uncompromising engineering rigor, you know honest fruit when you hold it in your hands.'),
    ],
  },
  {
    id: 'mf-covenants',
    numeral: 'III',
    title: 'The Four Covenants of the Foundry',
    blocks: [
      p('Cause Foundry is not a charity asking for blind sympathy. It is not a venture fund chasing a ten-times exit. It is not a personality cult built around a guru on a pedestal. It is a mission-locked Public Benefit workbench built on four unbreakable covenants:'),
      h3('1. Truth Over Theater'),
      p('In the old world, funding follows whoever writes the slickest pitch deck, holds the right pedigree, or commands the loudest crowd. In the Foundry, ego has no vote. Every line of code, every schematic, and every technical claim runs through objective, automated verification gates in broad daylight. If it passes the test, it stands. If it fails, we fix it. Merit and reproducible proof are the only currency here.'),
      h3('2. Synthesis Over Hoarding'),
      p('Secrecy is the tax monopoly charges on human progress. When ten brilliant minds race in hidden labs to own a patent, nine breakthroughs are buried in a vault and the tenth is priced beyond reach. In the Foundry, builders fork the same hard human problem in the open, stress-test competing designs side by side, and splice the strongest discoveries from every contributor into one stronger public standard. Competition serves the commons instead of starving it.'),
      h3('3. Proof-Locked Stewardship'),
      p('The public is exhausted by broken promises and donations that evaporate into administrative overhead. We do not ask anyone for blind trust or blank checks. Funding in the Foundry is bound to verifiable milestones in the daylight—resources unlock when real, auditable work is delivered, never on hype alone. Trust the math, inspect the ledger, and hold us to the evidence.'),
      h3('4. The Permanent Commons & The Vow of Safety'),
      p('What is built for the public good must never be captured and turned against the public. Through Public Benefit legal locks and defensive open licensing, the core commons remains protected from predatory enclosure.'),
      p('And where our open research touches human health and next-generation non-invasive hardware, we make an iron vow: we will never cut corners with a human life. We reject miracle claims, reckless DIY shortcuts, and deceptive hype. Real mercy demands the highest discipline—open schematics, transparent bench validation, rigorous electrical and biological safety testing, and full respect for clinical and regulatory pathways. Sunlight does not make engineering sloppy. Sunlight makes it safer, cleaner, and worthy of trust.'),
    ],
  },
  {
    id: 'mf-bench',
    numeral: 'IV',
    title: 'Our Seat at the Bench — A Call to Four Kinds of People',
    blocks: [
      p('We are not building an audience of spectators. A movement dies the day it turns into entertainment. We are opening the workshop doors and calling four groups of people forward:'),
      h3('To the Families and Patients Still Waiting'),
      p('We know how heavy the silence is when the tools you need don’t exist yet. We will never sell you false promises or pretend that safe, validated hardware appears overnight. But you deserve to know that the workbench is no longer empty. Real builders are refusing to accept “unprofitable” as a death sentence for good ideas. Bring your lived reality to the front of the table—tell us the exact bottlenecks you face every day—so the people who need solutions most are the ones who aim the compass.'),
      h3('To the Silent Builders and Open-Source Maintainers'),
      p('You built the backbone of the twenty-first century, often in the margins of your life, for little thanks and less reward. You did not learn your craft just to optimize ad clicks or feed surveillance engines. Bring your code, your firmware, your CAD files, your physics, and your grit. Come build tools you can look your children in the eye and explain with pride.'),
      h3('To the Nurses, Doctors, and Biomedical Realists'),
      p('You have stood on the front lines of human suffering while watching broken systems tie your hands. We need your clinical eyes, your skepticism, your safety standards, and your bedside wisdom. Help us ensure that open-source R&D never drifts into fantasy—and that every blueprint we forge is clean enough to earn real clinical partners and cross the finish line safely.'),
      h3('To the Honest Skeptics and Ruthless Auditors'),
      p('Do not take our word for a single sentence in this manifesto. Come red-team the charter. Audit the repositories. Break our assumptions. Challenge our math. A mission built on truth welcomes every honest critic, because the flaws you expose today are the failures we prevent tomorrow.'),
    ],
  },
  {
    id: 'mf-oath',
    numeral: 'V',
    title: 'The Oath of the Builder',
    blocks: [
      p('We did not wait for a billionaire to save us. We did not wait for an institution to reform itself. We did not wait for the storm to pass. We put working, local-first tools on the table first. We set up two microphones at home so you can look us in the eye and question every step in real time. We locked the mission into law before the first brick was laid.'),
      p('There will be setbacks. There will be hard technical walls, long regulatory roads, and days when building in the open feels slower than shouting from the sidelines. We choose the harder road anyway—because the only work that survives history is work forged in integrity.'),
      p('Pick up a hammer. Bring your skill, your honesty, your lived experience, or your sharpest questions. The storm has had the microphone long enough. Let us open the blueprints, step into the light, and build what the world has been waiting for.'),
    ],
  },
];

/** Historical / legal note shown beneath the signature block (founder-approved substance). */
export const MANIFESTO_LEGAL_NOTE =
  'The original Founding Declaration carries the “Cause Foundry, PBC” signature block. It is legally enacted through Cause Foundry, Inc., an Illinois Close Benefit Corporation (in formation) governed under the Illinois Benefit Corporation Act (805 ILCS 40) and Close Corporation Article 2A (805 ILCS 5/Art. 2A).';
