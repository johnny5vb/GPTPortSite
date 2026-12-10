/**
 * Career — single source of truth for employment history and scale proof.
 *
 * Why this file exists: the same facts (titles, dates, team size, the
 * Beacon → Carelon transition, the enterprise numbers) were hand-typed in
 * About.tsx, ResumePage.tsx, ResumePreview.tsx and LeadershipPage.tsx. A
 * hiring manager reads the résumé, then LinkedIn, then this site — any drift
 * between them reads as carelessness. Everything career-related now derives
 * from here, and the LinkedIn profile should be kept in sync with it by hand.
 *
 * TITLE DISCIPLINE — read before editing.
 * John held the Creative Director title at Beacon Health Options. The Carelon
 * acquisition re-leveled the title to Design Manager; the scope did not
 * change. Both facts are published, and the Director title is shown as a role
 * that was *held* (its own stint, with dates) rather than as a "formerly"
 * footnote under the current title. Do not hide the Manager title, and do not
 * demote the Director title back to a parenthetical — an earlier version did
 * the latter and it read, to anyone screening for Director-level work, as a
 * demotion with no explanation.
 *
 * HONESTY — the enterprise figures below (~1,500 assets, ~85,000 employees,
 * ~60% / ~30%, ~75 projects a month) are published as approximations with a
 * leading "~". They are not to be sharpened into precise claims, and any
 * figure that has NOT been confirmed belongs in a visible `TODO: Confirm`
 * placeholder instead of here.
 */

export type TitleStint = {
  title: string;
  /** The entity as it was named while he held the title. */
  org?: string;
  range: string;
  current?: boolean;
  /**
   * One line saying what this era *was*, above the bullets. Each stint had
   * been opening on the same "brand, campaign, digital and creative
   * operations" list, so three genuinely different jobs — came up through the
   * craft, ran a function and carried it through an acquisition, now operate
   * across an enterprise — read as one job with different dates.
   */
  summary?: string;
  /**
   * Accomplishments belong to the title that produced them, not to the
   * employer. The rebrand and Marketing Bench both happened while John held
   * the Creative Director title; listing them under the company would let a
   * reader assume they were done at the Manager level.
   */
  bullets: string[];
};

export type Employer = {
  /** Organization as it is named today. */
  company: string;
  /** Total tenure with the organization. */
  range: string;
  /** Titles held, most recent first. Two entries = a real progression. */
  stints: TitleStint[];
};

/**
 * Employment, enterprise first.
 */
export const EMPLOYERS: Employer[] = [
  {
    // Current employer entry. Kept deliberately lean: this is a recent role,
    // so it carries a one-line summary and no bullets yet. Add responsibilities
    // as they settle, and do NOT invent duties here.
    company: "Eleos Health",
    range: "2026 – Present",
    stints: [
      {
        title: "Creative Manager",
        range: "2026 – Present",
        current: true,
        summary:
          "A behavioral health AI company, and a return to the field where most of my enterprise career has been spent.",
        bullets: [],
      },
    ],
  },
  {
    // A past enterprise stint now (dates in the range fields below). Beacon
    // Health Options is its own employer below: this entry did not employ him
    // from 2010 — it acquired the company that did. LinkedIn is structured this
    // way and it is the literally accurate version; the dates butt up, so a
    // reader still sees an unbroken run from 2010.
    company: "Elevance Health",
    range: "2023 – 2026",
    stints: [
      {
        // SCOPE — corrected, do not narrow it again. Three things had been
        // wrong here and each one understated or overstated the job:
        //   1. The team is the STUDIO PRODUCTION team, and John CO-manages
        //      ten designers. He is not its sole manager. The five-person
        //      team he ran on his own is the Beacon/Creative Director stint
        //      below — do not move that number up here.
        //   2. The remit is ALL Elevance Health lines of business. It is not
        //      behavioral health, and "behavioral health outward" framed a
        //      whole-enterprise job as a specialty one. (Written as "Elevance
        //      Health lines of business", which covers Anthem: Elevance is the
        //      parent and Anthem is a brand within it — see #71. Never write
        //      "the Anthem umbrella".)
        //   3. John was PART OF THE TEAM that rebuilt Workfront. He did not
        //      rebuild it. The earlier wording claimed sole authorship of a
        //      group effort; that is the kind of thing a former colleague
        //      would notice, and it is not what he said he did.
        title: "Design Manager",
        range: "2023 – 2026",
        // THE FIRST SENTENCE IS LOAD-BEARING — do not delete it as a
        // "scope-narrowing opener". Reverse-chronological, a reader meets
        // "Design Manager" immediately before the Creative Director stint
        // below it, and with nothing to explain the order it reads as a
        // demotion. Naming the acquisition inside the entry lets the reader
        // resolve it on the spot. (This stint is past tense, 2023 to 2026; the
        // current role sits above it in the array.)
        //
        // Note the difference from the version #75 removed: that one opened
        // on "creative lead for Carelon Behavioral Health", which framed a
        // whole-enterprise job as a behavioral-health specialty. This names
        // the ACQUISITION and the PRIOR TITLE, then states the full remit in
        // the next sentence. It adds history without narrowing scope.
        //
        // It is deliberately NOT an explanation of the title change. No
        // "restructuring", no "the work did not shrink". Stating the fact
        // argues the point; defending it concedes it.
        summary:
          "Came to Elevance Health through its acquisition of Beacon Health Options, where I was Creative Director. Was on the Studio Production team, the in-house studio serving all lines of business across an ~85,000-person enterprise, on point to produce a high volume of work accurately and on brand.",
        bullets: [
          "Co-managed a team of ten designers producing brand, campaign, and digital work across every Elevance Health line of business.",
          // CONFIRMED: the WebbMason relationship began while John was Manager
          // of Creative Services (2016) and has run continuously since, so the
          // ten years and the three roles are both literal. The other outside
          // partner of that era, the design agency Sway, ended at the 2023
          // Carelon rebrand — which is why Sway appears on the two Beacon
          // stints below and deliberately NOT here.
          "Managed the relationship with WebbMason, the external production and event-support partner, a ten-year account carried across three roles.",
          "Part of the team that rebuilt Workfront intake, review, and approval around ~75 projects a month. The group took the process apart around the pain points it named rather than patching the existing instance.",
          "Owned creative review and quality control, and built the templates, governance, and systems that held quality and accuracy steady as volume grew.",
          "Led the push for AI in the studio's creative work, moving generative tools into live production and carrying it across the wider creative organization.",
        ],
      },
    ],
  },
  {
    // Thirteen years and three titles at one company through one merger.
    // ValueOptions merged with Beacon Health Strategies to form Beacon Health
    // Options in 2014; the ValueOptions brand was phased out through mid-2016,
    // which is when John moved from designing to running creative services.
    company: "Beacon Health Options",
    range: "2010 – 2023",
    stints: [
      {
        title: "Creative Director",
        // October 2018 — March 2023, the month Beacon became Carelon
        // Behavioral Health. The title change and the rebrand are the same
        // date, which is what makes the re-level self-evident.
        range: "2018 – 2023",
        summary:
          "Ran the creative function for a national behavioral health company (the team, the systems, and the brand), then carried all three through its acquisition by Elevance Health.",
        bullets: [
          // Four, managed solo. This is the outright-management number and it
          // belongs to this stint, not to the co-managed studio team above.
          "Led a five-person creative team (four designers and creatives reporting to me) and directed Sway, the external design agency, setting the creative standard across brand, campaign, and digital work.",
          "Led the Beacon to Carelon rebrand team, which grew to about 20 people (in-house designers, a video artist, project managers, writers and freelancers) and rebuilt about 1,500 assets.",
          "Led the design and managed the rebuild of Marketing Bench from the Beacon version into the Carelon-branded self-serve print-on-demand platform, adding functionality, a BI dashboard for metrics and analytics, and more self-service for sales and field teams. Launched March 2023.",
          "Led Stamp Out Stigma, a national mental-health awareness campaign, including out-of-home placement in Times Square.",
        ],
      },
      {
        // June 2016 — September 2018. TITLE: confirmed, and worth recording
        // how, because LinkedIn was briefly self-contradictory. It carried an
        // old catch-all entry, "Manager of Creative Services, Aug 2010 — Oct
        // 2018", which overlapped both the ValueOptions Graphic Designer years
        // and a separate "Design Manager, Jun 2016 — Sep 2018". John deleted
        // the 2010 — 2018 overlap and retitled Design Manager to Manager of
        // Creative Services, which is the accurate version: the function was
        // named Creative Services, and these are the dates he actually held
        // it. Do not revert this to "Design Manager" or "Manager of Design".
        title: "Manager of Creative Services",
        range: "2016 – 2018",
        summary:
          "Took over the creative services function: the in-house team, the budget, the vendor relationships, and the standards behind the brand.",
        bullets: [
          "Managed the in-house creative team: hiring, training, design direction, and presentation support.",
          "Owned the creative budget and the outside relationships that ran alongside the in-house team: Sway as the design agency, WebbMason for production and event support.",
          "Wrote and maintained the company style guide and the brand-compliance standards behind it.",
          // TIMING, resolved. These figures came from the deleted 2010 — 2018
          // catch-all entry, which spanned the 2014 merger as well as this
          // role — which is why the numbers looked mis-dated. The split that
          // makes them true: managing the two legacy brands through the
          // merger was the Graphic Designer era (2014 — mid-2016); rolling the
          // new Beacon brand out began when the ValueOptions brand was retired
          // in mid-2016, which is exactly when this title started. So the
          // bullet claims the ROLLOUT only, never the merger. Do not widen it.
          "Rolled the merged Beacon brand out across 54 offices, 5,000 employees, and 270 customers.",
        ],
      },
      {
        // August 2010 — May 2016. Confirmed from the LinkedIn entry.
        title: "Graphic Designer",
        org: "ValueOptions → Beacon Health Options",
        range: "2010 – 2016",
        summary:
          "Joined ValueOptions producing brand, campaign, print, and member-facing work, and stayed through the 2014 merger that created Beacon Health Options.",
        bullets: [
          "Design and production across brand, campaign, and member communications for a national behavioral health organization.",
          "Worked through the ValueOptions to Beacon merger, the first of several brand transitions at this company.",
        ],
      },
    ],
  },
  {
    company: "Carman Creative",
    range: "2006 – Present",
    stints: [
      {
        // The anchor for the "Creative Director" positioning used across the
        // site. It is true, present tense, and his own practice: he directs
        // the creative on every engagement here. Elevance stays Design
        // Manager and Beacon stays Creative Director (2018-2023), so nothing
        // on the site contradicts the LinkedIn record.
        title: "Founder & Creative Director",
        range: "2006 – Present",
        current: true,
        summary:
          "Independent practice: brand, identity, web, campaign, and creative-systems work for small organizations and nonprofits. More than 30 clients since 2006, across retail, hospitality, real estate, legal, financial services, education, and nonprofits.",
        bullets: [
          "Selected work includes Friends Rehabilitation Program, Colony Coffee, Special Forces Trust, and Spike's K9 Fund.",
          // Built on his own time, so it belongs here and not under Elevance.
          "Built CQAP on my own time, a creative QA prototype designed to support the creative reviews I ran at Elevance and to work at any organization. It checks work against a brand standards library and cites the rule behind each finding.",
        ],
      },
    ],
  },
  {
    // Kept short on purpose. It is seventeen years old and its job is to close
    // the record, not to compete for attention.
    company: "ASAP Printing & Graphics",
    range: "2009 – 2010",
    stints: [
      {
        title: "Graphic Designer",
        range: "2009 – 2010",
        summary:
          "Design and production for a commercial print shop: the grounding in how a file actually becomes a printed thing.",
        bullets: [],
      },
    ],
  },
];

/**
 * Education. A blank education field is a hard filter on a lot of
 * large-company screens, and the résumé carried none at all until now.
 */
export const EDUCATION = {
  school: "Virginia Commonwealth University",
  degree: "BFA, Graphic Design",
  honors: "cum laude",
  year: "2008",
} as const;

/**
 * The scale numbers that qualify the work as enterprise. These belong wherever
 * the screen actually happens — the home hero, the résumé summary — not only
 * on a secondary page someone may never reach.
 */
export const SCALE = {
  assets: "~1,500",
  assetsLabel: "Brand assets rebranded from Beacon to Carelon",
  orgSize: "~85,000",
  orgLabel: "Person organization served",
  /** Managed solo, as Creative Director at Beacon. The cleanest people claim. */
  team: 4,
  teamLabel: "Designers led as a creative lead",
  /** The current Studio Production team, which John co-manages. */
  studioTeam: 10,
  /** Note the label carries "co-managed". The number never travels without
   *  it — an unqualified 10 would claim sole management of a team he shares. */
  studioTeamLabel: "Designers co-managed on the studio team",
  /** Counts from the first paid design work, during the VCU degree. */
  years: 20,
  yearsLabel: "Years in creative & brand",
  enterpriseYears: 15,
  enterpriseYearsLabel: "Years in enterprise healthcare",
  /**
   * Behavioral health specifically: ValueOptions 2010, through Beacon Health
   * Options, to the Carelon Behavioral Health rebrand in 2023. A narrower and
   * far more specific claim than `enterpriseYears`, and the one that matters
   * to anyone in that field, so it gets its own figure rather than hiding
   * inside "enterprise healthcare". Stamp Out Stigma sits inside this span.
   */
  behavioralYears: 13,
  behavioralYearsLabel: "Years in behavioral health",
  throughput: "~75",
  throughputLabel: "Projects a month",
  /**
   * Carman Creative's client count since 2006, John's own conservative figure.
   * It is the breadth claim the case studies cannot make on their own: the
   * site shows six engagements, so a reader would otherwise size the practice
   * at six. Published with a "+" and no sector counted twice.
   */
  clients: "30+",
  clientsLabel: "Clients served",
  /**
   * Brand and campaign launches delivered across the enterprise and the
   * independent practice — John's own conservative figure, like `clients`.
   * The hero proof row shows this in place of the operational throughput /
   * asset figures, which describe the employer's studio rather than John.
   */
  launches: "40+",
  launchesLabel: "Brand & campaign launches",
} as const;

/**
 * The transition, stated once.
 *
 * DELIBERATELY RENDERED NOWHERE. Kept as the canonical phrasing if the facts
 * are ever needed in conversation or a cover letter, but no surface should
 * import it: explaining the Director → Manager change in the site's own voice
 * draws attention to the re-level instead of the work, and a reader who is not
 * already suspicious is handed a reason to be. The job this note used to do is
 * now done by the Elevance stint's first sentence, which names the acquisition
 * and the prior title as plain biography and lets the reader conclude for
 * themselves. The dates already corroborate it: Creative Director ends March
 * 2023 and Design Manager begins March 2023, the month Beacon became Carelon.
 *
 * If you are about to render this, read the Elevance stint comment first.
 */
export const TRANSITION_NOTE =
  "Beacon Health Options became Carelon Behavioral Health inside Elevance Health in 2023, and I led the creative transition. The restructuring moved my title from Creative Director to Design Manager; the work did not shrink with it. I was on the Studio Production team at Elevance Health, across all lines of business rather than one company, through December 2026, and I am now Creative Manager at Eleos Health.";
