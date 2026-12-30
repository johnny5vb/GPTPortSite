/**
 * Project data — single source of truth for both the Work list and the
 * individual /work/[slug] pages.
 *
 * Content quotes are verbatim from carmancreative.com (Apr 2026 capture).
 * Images live in /public/work/{slug}/.
 */

export type ProjectImage = {
  src: string;
  alt: string;
  /** Tailwind aspect class — defaults to aspect-[4/3] when omitted */
  aspect?: string;
};

/**
 * Which shelf a project sits on. "leadership" work is enterprise, strategic,
 * and leads the site; "independent" is selected client work; "systems" is
 * self-initiated — tools and products John designed and built himself, kept
 * deliberately separate so nothing self-initiated reads as a client
 * engagement; "secondary" is smaller production work kept in a compact
 * gallery, not on the front line.
 */
export type ProjectTier =
  | "leadership"
  | "independent"
  | "systems"
  | "secondary";

/**
 * Extended, leadership-oriented case-study content. Present only on flagship
 * projects. Fields may contain "TODO: …" strings where a fact/metric is not
 * yet confirmed — those render as visible placeholders, never as claims.
 */
/** One image inside a work moment. An empty `src` renders an elegant labeled
 *  placeholder in the correct frame, so a case study's layout + captions can
 *  be designed before the real assets arrive. */
export type WorkImage = { src: string; alt: string };

/**
 * "The work" is composed of editorial *moments*, not a grid dump — each a
 * deliberate way to show a piece, with a caption on what it demonstrates.
 */
export type WorkMoment =
  | {
      kind: "full";
      image: WorkImage;
      caption?: string;
      tall?: boolean;
      /** Override the frame aspect (e.g. "3 / 2") so a complete, self-contained
       *  composition shows uncropped instead of being forced to 16:9. */
      aspect?: string;
    }
  | {
      kind: "browser";
      image: WorkImage;
      /** Frame ratio. Defaults to 16/10 in the renderer. */
      aspect?: string;
      caption?: string;
      url?: string;
    }
  | {
      kind: "pair";
      /** Frame ratio for both halves. Defaults to 16/10 in the renderer. */
      aspect?: string;
      a: WorkImage;
      b: WorkImage;
      labelA?: string;
      labelB?: string;
      caption?: string;
    }
  | { kind: "detail"; image: WorkImage; caption?: string }
  | { kind: "gallery"; images: WorkImage[]; caption?: string }
  /** A playable film with controls and sound — loads nothing until pressed. */
  | {
      kind: "video";
      src: string;
      poster: string;
      alt: string;
      aspect?: string;
      caption?: string;
      /** WebVTT captions, offered in the player's CC menu (off by default). */
      captions?: string;
    };

export type CaseStudy = {
  overview: { label: string; value: string }[];
  challenge: string;
  mandate: string;
  context: string;
  /** What John personally did. */
  role: string[];
  /** Collaborators — so authorship reads honestly. */
  team: string[];
  decisions: { title: string; body: string }[];
  outcomes: string[];
  reflection: string;
  /** Curated "The work" moments. Omit until assets are chosen. */
  work?: WorkMoment[];
  /**
   * Third-party images that appear in the work, listed at the foot of the case
   * study. `note` introduces the list (what's public domain, what's excerpted).
   */
  credits?: {
    note?: string;
    items: { work: string; source: string; href?: string; license: string }[];
  };
};

export type Project = {
  slug: string;
  num: string;
  title: string;
  client: string;
  year: string;
  category: string;
  duration?: string;
  tags: string[];
  blurb: string;
  /** Short tag-line shown on the project hero */
  oneLiner: string;
  brief: string;
  process: {
    label: string;
    body: string;
  }[];
  services: string[];
  palette: string[];
  display: string;
  /** Cover/hero image relative to /public. Empty on flagship (gradient hero). */
  cover: string;
  /**
   * Shape of the hero frame. Covers range from tall documents to wide
   * screenshots, and forcing a portrait piece into 16:9 leaves acres of dead
   * space either side. Set this to match the artwork; defaults to 16/9.
   */
  coverAspect?: string;
  /**
   * A muted, looping clip that replaces the cover in the case-study hero.
   * `cover` still supplies the Work thumbnail and the poster. Keep it short
   * (~30s), 720p, no audio — it autoplays, so it has to be light.
   */
  coverVideo?: { src: string; poster?: string };
  gallery: ProjectImage[];
  externalUrl?: string;
  /** Defaults to "independent" when omitted. */
  tier?: ProjectTier;
  /**
   * Written but deliberately unpublished — kept in the file, kept off the site.
   * Draft projects are filtered out of every listing and no route is built for
   * them, so nothing links to a page that doesn't exist. Use this for work that
   * isn't cleared to show yet (an unsigned engagement, an NDA still in play)
   * rather than deleting the case study. Flip it off to publish.
   */
  draft?: boolean;
  /** Enterprise leadership case study — renders the extended template. */
  flagship?: boolean;
  /** One-line "what John led" summary for leadership cards. */
  roleSummary?: string;
  caseStudy?: CaseStudy;
};

export const PROJECTS: Project[] = [
  /* ── Featured leadership work ──────────────────────────────────────────
     Enterprise, strategic, and leadership-forward. These are scaffolded from
     John's own account of the work; specific metrics and named collaborators
     are marked "TODO: Confirm" and must be verified before they read as facts.
     ───────────────────────────────────────────────────────────────────── */
  {
    slug: "beacon-carelon-transformation",
    num: "L01",
    tier: "leadership",
    flagship: true,
    title: "Beacon Health Options → Carelon",
    client: "Beacon Health Options / Carelon (Elevance Health)",
    year: "2022 – 2023",
    category: "Enterprise Brand Transformation",
    duration: "~9 months (2022–2023)",
    tags: ["Enterprise", "Rebrand", "Governance"],
    blurb:
      "Leading creative through the acquisition and rebrand of a national behavioral-health organization, holding brand quality steady while the company itself changed.",
    oneLiner:
      "Transforming an enterprise brand through organizational change.",
    brief:
      "When Beacon Health Options was acquired and folded into Carelon and Elevance Health, roughly 1,500 brand assets had to move to a new identity, without disrupting the people who depend on them. The identity itself arrived from the enterprise as a 115-page brand system. My job was the harder half: translating it into Carelon Behavioral Health's own materials, building the templates the work would run on, and controlling quality as a team of twenty produced against them.",
    process: [],
    services: [
      "Creative direction",
      "Brand governance",
      "Design systems & templates",
      "Stakeholder alignment",
    ],
    palette: ["#0e2a3f", "#1cb791", "#2b8fb8", "#f2f1ec"],
    display: "CARELON REBRAND",
    // The owner's own cover: the two stacked marks on a two-tone ground,
    // grey left, white right. Supplied at 1672×941, upscaled 2× and the two
    // grounds extended top and bottom to 4:3 so the Work thumbnail keeps
    // both wordmarks (a 16:9 source would have been centre-cropped).
    cover: "/work/beacon-carelon-transformation/card-owner-v5.jpg",
    coverAspect: "4 / 3",
    gallery: [],
    roleSummary:
      "Led the creative transition through an enterprise acquisition and rebrand.",
    caseStudy: {
      overview: [
        { label: "Organization", value: "Beacon Health Options → Carelon / Elevance Health" },
        { label: "Role", value: "Creative Director, Creative Services" },
        { label: "Focus", value: "Brand transition, governance, quality control" },
        { label: "Scale", value: "~1,500 assets rebranded, Beacon to Carelon" },
        { label: "Team", value: "Scaled to about 20 (a core team of 5, plus freelancers)" },
        { label: "Timeline", value: "2022 – 2023 (9-month rebrand; Beacon became Carelon Behavioral Health March 1, 2023)" },
      ],
      challenge:
        "An acquisition meant a national behavioral-health brand had to migrate to a new identity across a very large body of existing work, while the audience (members, providers, and internal teams) kept relying on those materials every day. The risk wasn't just visual inconsistency; it was eroding trust during a period of organizational uncertainty.",
      mandate:
        "As Creative Director, I led the transition end to end on the Beacon side: reading the enterprise brand system into Carelon Behavioral Health's design system and templates, directing vendors and partners, rebuilding merchandise, and standing up a print-on-demand platform from scratch, everything between the guidelines and a finished piece in a member's hand.",
      context:
        "Enterprise healthcare adds real constraints, compliance and legal review, accessibility requirements, legacy templates and systems, many stakeholder groups, and tight timelines. Decisions had to survive executive review while staying usable for the teams producing day-to-day work.",
      role: [
        "Translated the enterprise brand system into Carelon Behavioral Health's own guidelines and application rules",
        "Built the design system first, then the templates the work would run on",
        "Directed vendors and partners; rebuilt merchandise and the print-on-demand platform end to end",
        "Four designers and creatives reported to me (including a video production artist), working alongside project managers and writers",
        "Ran a near-daily cadence and a live progress dashboard to keep hundreds of assets on track",
      ],
      team: [
        "Four designers and creatives reporting to me",
        "A video production artist on that team",
        "Project managers and writers alongside",
        "Creative Circle freelancers, the team scaled to ~20 people across the year",
      ],
      decisions: [
        {
          title: "Build the system before the assets",
          body: "The enterprise handed us the identity, logo, palette, type, supergraphics, imagery rules. Rather than migrating piece by piece, I built the Behavioral Health design system and templates on top of it first, then produced against them. Slower to start, but it made about 1,500 assets repeatable and consistent as volume spiked.",
        },
        {
          title: "Batch the work to make it finishable",
          body: "Hundreds of assets are overwhelming as one list, so we batched them by type of piece, client, and product and worked through them in waves, steady, measurable progress instead of drift.",
        },
        {
          title: "Scale the team, and keep it in sync",
          body: "We brought in Creative Circle freelancers, scaling to ~20 people, and held it together with near-daily check-ins and a shared progress dashboard so everyone could see exactly where things stood.",
        },
      ],
      outcomes: [
        "~1,500 brand assets rebranded to the new identity",
        "Merchandise and the print-on-demand platform rebuilt end to end",
        "The full rebrand delivered in ~9 months with a team that scaled to ~20",
      ],
      reflection:
        "What I'd change: stand up a single shared project-management system from day one so everyone stays on the same page and can see progress. What it taught me: hundreds of assets look overwhelming on paper, but with the right system and the right people, you chip away at it, and finishing something at that scale is its own reward. This is the project that changed how I lead.",
      work: [
        {
          kind: "full",
          aspect: "1.819 / 1",
          image: {
            src: "/work/beacon-carelon-transformation/cbg-at-a-glance-v2.jpg",
            alt: "Carelon brand guidelines, the brand at a glance: web, social, print, presentations and app, all on one system",
          },
          caption:
            "Where it all had to land. The enterprise system across every surface at once, web, social, print, presentations, app, and the target that about 1,500 Beacon assets had to be carried into.",
        },
        {
          kind: "pair",
          aspect: "1.72 / 1",
          a: {
            src: "/work/beacon-carelon-transformation/bg-logo.jpg",
            alt: "Beacon Health Options brand guidelines, the corporate logo in its horizontal and stacked versions, positive, reversed and black",
          },
          b: {
            src: "/work/beacon-carelon-transformation/cbg-logo-forms.jpg",
            alt: "Carelon brand guidelines, how we use our logo: the horizontal logo, the logo with modifier, and the forms in use",
          },
          labelA: "Before, the Beacon logo",
          labelB: "After, the Carelon logo",
          caption:
            "The mark. Beacon's lighthouse in Beacon Blue, two versions and three colorways; Carelon's interlocking Cs, a governed family of forms with a modifier for every line of business.",
        },
        {
          kind: "pair",
          aspect: "1.45 / 1",
          a: {
            src: "/work/beacon-carelon-transformation/bg-logo-sizing.jpg",
            alt: "Beacon brand guidelines, logo size guides and clearance areas for the horizontal and stacked logos",
          },
          b: {
            src: "/work/beacon-carelon-transformation/cbg-logo-sizing.jpg",
            alt: "Carelon brand guidelines, logo sizing and clear space, with minimum sizes in print and digital",
          },
          labelA: "Before, sizing and clearance",
          labelB: "After, sizing and clear space",
          caption:
            "The rules that matter at volume. Both systems set clear space from the symbol itself and minimum sizes in print and on screen, the constraints every one of our templates had to honor without anyone checking.",
        },
        {
          kind: "pair",
          aspect: "1.5 / 1",
          a: {
            src: "/work/beacon-carelon-transformation/bg-color.jpg",
            alt: "Beacon brand guidelines, the extended color palette: Beacon Blue, Navy and Gray, with secondary and accent colors",
          },
          b: {
            src: "/work/beacon-carelon-transformation/cbg-color.jpg",
            alt: "Carelon brand guidelines, the color palette: primary purple and white, with a secondary palette of purples, cyans and grays",
          },
          labelA: "Before, Beacon color",
          labelB: "After, Carelon color",
          caption:
            "Color. Beacon ran on a calming blue with green, beige and lemon for warmth; Carelon leads with purple and builds out through cyan, turquoise and a set of grays. Every template's swatches, tints and chart colors had to move with it.",
        },
        {
          kind: "pair",
          aspect: "1.5 / 1",
          a: {
            src: "/work/beacon-carelon-transformation/bg-type.jpg",
            alt: "Beacon brand guidelines, typography in use: Proxima Nova headings with Utopia body copy, on a Who we are spread",
          },
          b: {
            src: "/work/beacon-carelon-transformation/cbg-type.jpg",
            alt: "Carelon brand guidelines, how we use typography: one family across headline, intro, body and callout",
          },
          labelA: "Before, Proxima Nova and Utopia",
          labelB: "After, a single proprietary family",
          caption:
            "Type. Beacon paired a sans for headlines with a serif for reading; Carelon set everything in one proprietary family, in sentence case. Paragraph styles across ~1,500 documents were rebuilt to that hierarchy.",
        },
        {
          kind: "full",
          aspect: "1.807 / 1",
          image: {
            src: "/work/beacon-carelon-transformation/cbg-toolkit.jpg",
            alt: "Carelon brand guidelines, the brand toolkit: logo, supergraphic, typography, color, photography, iconography, data visualization and illustration",
          },
          caption:
            "Eight elements in the toolkit, logo, supergraphic, type, color, photography, iconography, data visualization, illustration. Every one of them had a Beacon equivalent to retire, and a template to rebuild.",
        },
        {
          kind: "pair",
          aspect: "17 / 22",
          a: {
            src: "/work/beacon-carelon-transformation/collateral-salessheet.jpg",
            alt: "Carelon Behavioral Health sales sheet, Help members reach their full potential",
          },
          b: {
            src: "/work/beacon-carelon-transformation/collateral-crisis.jpg",
            alt: "Carelon Behavioral Health crisis capability sheet",
          },
          labelA: "Sales sheet",
          labelB: "Crisis capability sheet",
          caption:
            "What the team built with it: market- and member-facing collateral for Carelon Behavioral Health, carried across from Beacon without losing the plain language people rely on.",
        },
        {
          kind: "pair",
          aspect: "1.8 / 1",
          a: {
            src: "/work/beacon-carelon-transformation/cbg-stationery-v2.jpg",
            alt: "Carelon brand guidelines, stationery: business cards and letterhead on the purple supergraphic",
          },
          b: {
            src: "/work/beacon-carelon-transformation/cbg-posters-v2.jpg",
            alt: "Carelon brand guidelines, posters in an office lobby, the supergraphic at environmental scale",
          },
          labelA: "Stationery",
          labelB: "Environment",
          caption:
            "The system at its smallest and largest, a business card and a lobby wall, and the reason a template library had to hold together across every one of those sizes.",
        },
        {
          kind: "full",
          aspect: "1.462 / 1",
          image: {
            src: "/work/beacon-carelon-transformation/collateral-folder.jpg",
            alt: "Carelon Behavioral Health pocket folder design",
          },
          caption:
            "The pocket folder, the piece that carries everything else into a meeting, rebuilt on the new supergraphic.",
        },
      ],
    },
  },
  {
    slug: "creative-operations-marketing-bench",
    num: "L02",
    tier: "leadership",
    flagship: true,
    title: "Creative Operations & Marketing Bench",
    client: "Elevance Health / Carelon",
    year: "2022 – 2023",
    category: "Creative Operations",
    duration: "2022 – 2023 (launched March 2023)",
    tags: ["Print on Demand", "Creative Ops", "UI"],
    blurb:
      "Rebuilding Marketing Bench as a variable print-on-demand platform: self-serve materials that took designers out of routine production entirely.",
    oneLiner:
      "Print-on-demand that runs without a designer in the loop.",
    brief:
      "Marketing Bench let sales and leadership order branded materials and merchandise, but on the old platform every change ran through a designer and the print vendor first. As part of the Carelon rebrand, I rebuilt it as a variable print-on-demand site stakeholders could self-serve: configurable brochures, flyers and capability documents that co-brand and populate themselves, taking designers out of routine production entirely. It launched to the organization in March 2023.",
    process: [],
    services: [
      "Creative operations",
      "Workflow & governance",
      "Intake & prioritization",
      "Team enablement",
    ],
    palette: ["#0e1a18", "#1cb791", "#1f8a6d", "#f3f1ea"],
    display: "MARKETING BENCH",
    // The full Carelon-era homepage — hero, Quick links and the Featured
    // items strip, stitched from the two deck screenshots — on the same
    // light plate the other flagship covers use. The Beacon-era platform
    // survives inside "The work" as the before.
    cover: "/work/creative-operations-marketing-bench/cb-cover-v2.jpg",
    coverAspect: "4 / 3",
    gallery: [],
    roleSummary:
      "Rebuilt Marketing Bench so sales and field teams could build and order on-brand materials without waiting on a designer.",
    caseStudy: {
      overview: [
        { label: "Organization", value: "Elevance Health / Carelon (with WebbMason)" },
        { label: "Role", value: "Creative lead / UI design" },
        { label: "Focus", value: "Variable print-on-demand, self-serve materials" },
        { label: "Timeline", value: "2022 – 2023; launched to the organization March 2023" },
      ],
      challenge:
        "Marketing Bench let sales, leadership, and stakeholders order branded materials and merchandise, but the old platform routed every change through a designer: edit the layout, get it approved, hand it to the print vendor, wait for them to upload it. A designer sat in the critical path of routine production, and speed to market suffered.",
      mandate:
        "The Carelon rebrand was the opening to rebuild Marketing Bench as a proper variable print-on-demand site: materials intentionally designed with placeholder image and content areas that stakeholders could self-serve across clients, products, and purposes, with no designer in the loop.",
      context:
        "An enterprise environment, an external print vendor (WebbMason) whose print-on-demand capability was still light, funding to secure with leadership, and a live audience of sales and leadership already relying on the tool.",
      role: [
        "Rebuilt Marketing Bench as a variable print-on-demand platform",
        "Designed the site's interface (UI)",
        "Led the designers producing the rebranded, templatized materials",
        "Worked daily with the WebbMason print-vendor team and with leadership",
        "Secured funding for the refresh with leadership and kept the work on track",
      ],
      team: [
        "In-house designers, led the rebranding and production work",
        "WebbMason, print-on-demand vendor",
        "Leadership and stakeholders, funding and sponsorship",
      ],
      decisions: [
        {
          title: "Design the designer out of the loop",
          body: "Built materials with intentional placeholder image and content areas so stakeholders could self-serve across clients and products, replacing the edit → approve → hand-off → upload chain that used to need a designer for every change.",
        },
        {
          title: "Free designers for the work that matters",
          body: "The point wasn't more output from the team. It was removing routine production from designers' plates so their bandwidth went to projects that actually moved the business.",
        },
        {
          title: "Own the vendor relationship, don't hold it at arm's length",
          body: "Worked daily with WebbMason and secured funding with leadership rather than treating the vendor as a hand-off. Their print-on-demand capability was light; we designed to what the platform could be, not what it had done before.",
        },
      ],
      outcomes: [
        "Eliminated a designer bottleneck and the production-level work that came with it",
        "Adopted across the organization: sales, leadership, and stakeholders all used it",
        "Became WebbMason's flagship print-on-demand case, used to sell their platform to other companies",
      ],
      reflection:
        "What I'd change: use AI to automate and track the site's contents and publishing. There's real organizational overhead in uploading, updating, running maintenance cycles, and sunsetting older materials, exactly the kind of work AI is good at staying on top of.",
      work: [
        {
          kind: "pair",
          aspect: "1.55 / 1",
          a: {
            src: "/work/creative-operations-marketing-bench/platform-homepage-annotated-v2.jpg",
            alt: "The Beacon-era Marketing Bench homepage, 2019, annotated in its user guide",
          },
          b: {
            src: "/work/creative-operations-marketing-bench/cb-home.jpg",
            alt: "Carelon Marketing Bench, Welcome to your new Marketing Bench, with Quick Links to every material type",
          },
          labelA: "Before, the 2019 platform",
          labelB: "After, Carelon Marketing Bench, 2023",
          caption:
            "The old platform was a catalog with a designer behind it. The rebuild is a front door: quick links to every kind of material, and behind each one a form instead of a request.",
        },
        {
          kind: "full",
          aspect: "1.321 / 1",
          image: {
            src: "/work/creative-operations-marketing-bench/cb-configurator-flyer-c.jpg",
            alt: "Configuring a member-facing toolkit flyer, profile, co-branding, client logo and contact fields on the right, live preview on the left",
          },
          caption:
            "The moment that takes the designer out of the loop. Pick a profile, choose co-branded or not, fill the client fields, logo, program name, phone, URL, and the flyer builds itself in the preview. View proof, order, done.",
        },
        {
          kind: "pair",
          aspect: "1.1 / 1",
          a: {
            src: "/work/creative-operations-marketing-bench/cb-configurator-brochure.jpg",
            alt: "Configuring the member-facing core brochure, a multi-page piece with the same field-driven configurator",
          },
          b: {
            src: "/work/creative-operations-marketing-bench/cb-configurator-capability.jpg",
            alt: "Configuring a sales capability document, placeholder image and content areas populate from the form",
          },
          labelA: "Core brochure",
          labelB: "Capability document",
          caption:
            "The same pattern at every scale, a multi-page member brochure and a sales capability document, each designed with intentional placeholder image and content areas so a field owner can produce it without asking anyone.",
        },
        {
          kind: "full",
          aspect: "1.963 / 1",
          image: {
            src: "/work/creative-operations-marketing-bench/cb-configurable-table-v2.jpg",
            alt: "What files are configurable, a table of file types with a yes/no column and the fields each one exposes",
          },
          caption:
            "The governance behind it. Every file type is either configurable or static, and the table says exactly which fields a configurable piece exposes, client logo, program name, URL, phone, image, disclaimer, so the brand stays governed while the production runs itself.",
        },
        {
          kind: "pair",
          aspect: "1.5 / 1",
          a: {
            src: "/work/creative-operations-marketing-bench/cb-featured.jpg",
            alt: "Featured items, Carelon-branded stationery and translations, ordered from the same platform",
          },
          b: {
            src: "/work/creative-operations-marketing-bench/cb-translations.jpg",
            alt: "The translation request form, languages, quantities and turnaround, submitted without a designer",
          },
          labelA: "Stationery and translations",
          labelB: "The translation request",
          caption:
            "Beyond print: business cards and stationery, and a translation request that used to be an email thread, now a form with a price list attached.",
        },
        {
          kind: "pair",
          aspect: "1.6 / 1",
          a: {
            src: "/work/creative-operations-marketing-bench/cb-saleshub.jpg",
            alt: "SalesHub, the repository for finished marketing collateral, the platform Marketing Bench sits beside",
          },
          b: {
            src: "/work/creative-operations-marketing-bench/cb-overview-slide.jpg",
            alt: "Marketing Bench overview, the homepage annotated for training: hero banner, quick links, featured items, search and support",
          },
          labelA: "The other platform, SalesHub",
          labelB: "The platform, as taught",
          caption:
            "Two platforms with two jobs: SalesHub holds the finished collateral; Marketing Bench makes it. And it shipped with training, the March 2023 guide walks every user through the homepage before they touch a configurator.",
        },
      ],
    },
  },
  {
    slug: "workfront-workflow-transformation",
    num: "L06",
    tier: "leadership",
    flagship: true,
    // Pulled from the site while a stronger third leadership example is
    // chosen. Written and fully wired — flip this off to republish.
    draft: true,
    title: "Workfront Workflow Transformation",
    client: "Elevance Health / Carelon",
    year: "2025",
    category: "Workflow & Production",
    duration: "2025",
    tags: ["Workfront", "Workflow", "Ops"],
    blurb:
      "Reworking how creative moves through Workfront at ~75+ projects a month, realistic phase timelines, smarter batching, and intake that finally made sense.",
    oneLiner:
      "Realistic timelines, faster work, fewer rush jobs.",
    brief:
      "A high-volume creative operation needed a more reliable way to route work: clearer intake, better prioritization, smoother reviews and approvals, and reporting leadership could trust. I helped shape how that ran in Workfront.",
    process: [],
    services: [
      "Workflow design",
      "Workfront rebuild",
      "Reviews & approvals",
      "Reporting & templates",
    ],
    palette: ["#0a1729", "#1cb791", "#1f3a5c", "#e8ecf2"],
    display: "WORKFRONT RESTART",
    // The future-state model — planning, execution, reporting — says what was
    // rebuilt in one frame, which a screenshot of the tool never could.
    cover: "/work/workfront-workflow-transformation/future-state-plate.jpg",
    coverAspect: "4 / 3",
    gallery: [],
    // John was part of the rebuild team, not its author. Kept honest even
    // though this project is still `draft` — a claim does not get to be loose
    // because it is unpublished.
    roleSummary:
      "On the team that rebuilt how creative moves through Workfront.",
    caseStudy: {
      overview: [
        { label: "Organization", value: "Elevance Health / Carelon" },
        { label: "Role", value: "Creative representative on the rebuild team" },
        { label: "Platform", value: "Workfront" },
        { label: "Volume", value: "~75+ projects monthly" },
        { label: "Timeline", value: "2025" },
      ],
      challenge:
        "The legacy instance, “Single Spine,” the consolidation of five separate Workfront systems into one, drew constant complaints from writers, designers, project managers, and requesters. Phase timing was the core issue: on paper, the timeline for each task ran so long that PMs and requesters balked the moment they saw it, and rushed, haphazard jobs filled the gap. Work sat buried under numeric job codes and nested folders, and the process no longer matched how creative actually worked.",
      mandate:
        "Rather than keep patching Single Spine, the team stood up a new instance from scratch, “Workfront Restart”, built around every pain point the old one had exposed. Rework how creative moves through it at ~75+ projects a month: phase timelines, batching, delegation, intake, and storage, so the timeline was realistic and the work actually moved faster.",
      context:
        "An enterprise environment with many stakeholders and a platform in daily use, the migration had to land without stopping the work. A large cross-functional effort with many people involved; I led the creative side through both the legacy instance and the rebuild.",
      role: [
        "Represented the creative side through both instances, Single Spine and the Workfront Restart rebuild",
        "Served as the point person for the creative team",
        "Sat on the workgroup committee implementing the changes and reporting to leadership",
        "Redrew the phase strategy for every type of tactic and deliverable, and for shared pieces",
        "Reworked how work was batched, delegated to designers and writers, and shared across tasks",
        "Changed intake and what it captured, server file storage, and how VPOD (Marketing Bench) materials were handled",
      ],
      team: [
        "Creative team, writers and designers",
        "Project managers and requesters",
        "Workgroup committee and leadership",
      ],
      decisions: [
        {
          title: "Fix the phase timelines that scared everyone off",
          body: "The task-by-task timeline was so long on paper that PMs and requesters balked immediately. We analyzed the overall timeline for every tactic and deliverable and drew a new phase strategy per piece type, a realistic timeline people could actually trust.",
        },
        {
          title: "Batch, delegate, and share tasks",
          body: "Reworked how work was grouped and handed to designers and writers, creating shared tasks where it made sense, to cut duplicated effort and speed the whole workflow.",
        },
        {
          title: "Restart rather than keep patching",
          body: "Single Spine had consolidated five Workfront systems into one, but the problems ran deeper than configuration. We captured every pain point across intake, management, and execution, then stood up a new instance from scratch built around them, a restart rather than another round of fixes on a foundation nobody trusted.",
        },
        {
          title: "Change everything the workflow touched",
          body: "Not just the phases, intake and what it captured, how files were stored on the server, and how variable print-on-demand materials were handled, so the efficiency held end to end.",
        },
      ],
      outcomes: [
        "Faster speed to market and time savings the business felt and appreciated",
        "Fewer haphazard 'rush' jobs coming through the queue",
        "A realistic timeline PMs and requesters would actually trust",
        "Shipped as a staged launch, MVP in January 2026, full launch that April",
      ],
      reflection:
        "What it taught me: the best process fixes come from the people doing the work. Our team banded together to name every pain point across intake, management, and execution, then broke the process down and rebuilt it, improving it tremendously. With Workfront redesigned and relaunched, the team is working far more efficiently and communicating more effectively. Make the system honest and the work and the people both move better.",
      work: [
        {
          kind: "full",
          aspect: "4 / 3",
          image: {
            src: "/work/workfront-workflow-transformation/legacy-model-change.jpg",
            alt: "Process model change, from independent planning and development to coordinated planning and development",
          },
          caption:
            "The transformation in one frame: from an “attack and fend for self” model, where every team planned independently, to coordinated planning against shared resources.",
        },
        {
          kind: "pair",
          a: {
            src: "/work/workfront-workflow-transformation/legacy-file-chaos.jpg",
            alt: "Single Spine file management, deeply nested folders under numeric job codes",
          },
          b: {
            src: "/work/workfront-workflow-transformation/restart-phases.jpg",
            alt: "Workfront Restart, a task template with per-phase durations, ready-to-start flags, and staged reviewers",
          },
          labelA: "Single Spine",
          labelB: "Workfront Restart",
          caption:
            "What we were actually fixing: work buried under numeric job codes and nested folders, replaced by phases with real durations, ready-to-start flags, and named reviewers at each stage.",
        },
        {
          kind: "full",
          aspect: "4 / 3",
          image: {
            src: "/work/workfront-workflow-transformation/legacy-process-flow.jpg",
            alt: "The six-phase creative process, portfolio planning through reporting and optimization",
          },
          caption:
            "The spine of it, six phases from portfolio planning to reporting, with creative carrying a role in almost every one. Redrawing where creative actually belonged is what made the timelines honest.",
        },
        {
          kind: "full",
          aspect: "16 / 9",
          image: {
            src: "/work/workfront-workflow-transformation/process-enablers.jpg",
            alt: "Process and system enablers, marketing map, standard operating procedures, and microlearning videos, beside an end-to-end workflow map with per-role hours",
          },
          caption:
            "A new instance is only half of it. The end-to-end marketing map put every phase, duration, and role in one view, down to the hours each role carries, with desk-level SOPs and short microlearning videos so the process could be taught, not just published.",
        },
        {
          kind: "pair",
          a: {
            src: "/work/workfront-workflow-transformation/platform-roles-annotated.jpg",
            alt: "A live Workfront project with the designer, writer, or both assignment field called out",
          },
          b: {
            src: "/work/workfront-workflow-transformation/restart-proof-flow.jpg",
            alt: "Proof workflow with three review stages and assigned reviewers",
          },
          labelA: "Who picks it up",
          labelB: "Who signs it off",
          caption:
            "In the running system: a task can be pointed at a designer, a writer, or both, and review became three visible stages with named approvers instead of a thread nobody could track.",
        },
        {
          kind: "full",
          aspect: "16 / 9",
          image: {
            src: "/work/workfront-workflow-transformation/task-reviews-training.jpg",
            alt: "Training page, how to complete Workfront tasks with reviews, including the percent-complete convention tied to review stages",
          },
          caption:
            "The rule people actually needed: percent complete tied to review stages, not to how someone felt about their progress. Tasks that start when work starts and close when it ends are what make duration data honest enough to plan against.",
        },
        {
          kind: "gallery",
          images: [
            {
              src: "/work/workfront-workflow-transformation/restart-mywork.jpg",
              alt: "My Work dashboard showing tasks ready to start and outstanding proofs",
            },
            {
              src: "/work/workfront-workflow-transformation/template-structure.jpg",
              alt: "A creative development template with phases, durations, and planned hours",
            },
            {
              src: "/work/workfront-workflow-transformation/restart-timeline.jpg",
              alt: "Launch milestone graphic, MVP launched January 2026, full launch April 2026",
            },
          ],
          caption:
            "The everyday surface: one place to see what's ready to start, templates carrying real durations and planned hours, and a staged launch the team could track, MVP in January, full launch in April.",
        },
        {
          kind: "full",
          aspect: "16 / 9",
          image: {
            src: "/work/workfront-workflow-transformation/restart-roadmap.jpg",
            alt: "Restart milestones and Q3 planning work on a timeline, beside a list of the challenges still ahead",
          },
          caption:
            "Run as a change program, not a software install: business process mapping, technical build, user testing, training, and a communications arc feeding two launches, with the hard parts named out loud rather than buried.",
        },
        {
          kind: "detail",
          image: {
            src: "/work/workfront-workflow-transformation/restart-poster.jpg",
            alt: "Internal campaign poster, Workfront That Works",
          },
          caption:
            "Adoption is a creative problem too. “Workfront That Works” gave a systems migration something people could rally to.",
        },
      ],
    },
  },
  {
    slug: "friends-rehab",
    num: "01",
    tier: "independent",
    title: "Friends Rehabilitation Program",
    client: "Friends Rehabilitation Program (FRP)",
    year: "2025–2026",
    category: "Nonprofit / Web Design",
    duration: "Two phases, refresh, then rebuild",
    tags: ["Web", "Brand", "Nonprofit"],
    blurb:
      "A new website for a sixty-year-old Quaker housing nonprofit in Philadelphia, homeless services, re-entry, trades training, built to make the mission legible and giving easy.",
    oneLiner: "Advancing justice. Building futures.",
    brief:
      "FRP has helped Philadelphians get into stable housing and stay there since 1961. The first pass gave them a calmer, clearer site. The rebuild goes further: a proper editorial identity on the web, programs explained plainly, and a giving experience that works as hard as the mission does.",
    process: [
      {
        label: "Say what FRP actually does",
        body: "Homeless services, re-entry and transitional housing, and GRIT workforce training, three programs and the pathway between them, named on every page so no visitor has to guess.",
      },
      {
        label: "An identity, not a template",
        body: "Navy and gold, a serif display face, an arched photograph. It reads as an institution with sixty years behind it, not a nonprofit with a theme.",
      },
      {
        label: "Make giving specific",
        body: "The Housewarming Fund furnishes an empty apartment into a home. The Homeownership Fund starts a family toward owning. Each fund gets its own page and its own ask.",
      },
      {
        label: "Show the numbers, and the source",
        body: "The Impact page leads with three figures and a link to the annual report they come from, the short version, and where to check it.",
      },
    ],
    services: ["Web design", "Brand system", "Content strategy", "Front-end build"],
    palette: ["#223049", "#c9a24a", "#1a7a84", "#f4f0e7"],
    display: "FRP",
    cover: "/work/friends-rehab/v5-cover.png",
    coverAspect: "1.44 / 1",
    gallery: [],
    externalUrl: "https://friends-frp.org",
    caseStudy: {
      overview: [
        { label: "Client", value: "Friends Rehabilitation Program (FRP)" },
        { label: "Role", value: "Design and build (Carman Creative)" },
        { label: "Year", value: "2025–2026" },
        { label: "Scope", value: "Identity on the web, twelve pages, giving experience" },
        { label: "Status", value: "Live at friends-frp.org" },
      ],
      challenge:
        "A Quaker nonprofit that has served Philadelphia since 1961, with a name that no longer describes the work: FRP runs homeless services, re-entry and transitional housing, and trades training, not rehabilitation. The old site was calm and maintainable but it didn't say any of that clearly, and it made giving an afterthought. Visitors, donors, partners, people looking for help, had to work out what the organization did before they could act.",
      mandate:
        "Rebuild the site so the mission is legible in one screen, the three programs and the pathway between them are plain, and giving is a first-class experience with specific things to give to.",
      context:
        "A second engagement, following the first refresh. A mission-driven client with limited technical capacity and a sixty-year story worth telling well. The rebuilt site is live at friends-frp.org.",
      role: [
        "Reframed the site around what FRP does, housing, re-entry, workforce, rather than what its name says",
        "Designed the identity on the web: navy and gold, a serif display face, the arched photography",
        "Structured twelve pages across About, Programs, Ways to Give, Impact and Contact",
        "Wrote and shaped the copy so each program and each fund reads plainly",
        "Built the site as a static front end with a page-build script",
      ],
      team: ["FRP leadership and staff", "A direct client relationship"],
      decisions: [
        {
          title: "Lead with the mission, not the name",
          body: "The name reads as treatment; the work is housing, re-entry and job training. Rather than explain the name, the hero says what FRP does in two sentences, and the three programs are named in the first screen.",
        },
        {
          title: "An institution's identity",
          body: "Sixty years of Quaker practice earns gravity. Navy, gold, a serif display face and one arched photograph give the site the bearing of a long-standing institution rather than a small nonprofit's theme.",
        },
        {
          title: "Give to something specific",
          body: "A general donate button is easy to ignore. The Housewarming Fund and the Homeownership Fund each get a page, a story and an ask, so a gift has a shape, and a donor knows what it does.",
        },
        {
          title: "Numbers with a source",
          body: "The Impact page shows three figures and links to the annual report they come from. Credibility for a nonprofit is being checkable; the page says so in its own headline.",
        },
      ],
      outcomes: [
        "A twelve-page site with a clear identity, three programs explained plainly, and two named funds to give to",
        "Launched and live at friends-frp.org",
      ],
      reflection:
        "The first pass fixed how the site felt. This one fixed what it said. The biggest move wasn't visual. It was putting homeless services, re-entry and trades training in the first screen, because a visitor who has to work out what you do won't stay long enough to give.",
      work: [
        {
          kind: "browser",
          image: {
            src: "/work/friends-rehab/v5-home.png",
            alt: "FRP, the new homepage: Advancing Justice. Building Futures., with the four figures under it",
          },
          aspect: "1.309 / 1",
          url: "friends-frp.org",
          caption:
            "The homepage says what FRP does in two sentences, housing, re-entry, trades training, under a headline that carries sixty years of Quaker practice.",
        },
        {
          kind: "full",
          aspect: "1.718 / 1",
          image: {
            src: "/work/friends-rehab/v5-about.png",
            alt: "FRP, About: founded in 1961, out of a settlement house",
          },
          caption:
            "About, the organization's own story, told once and plainly: a settlement house, sixty years, and the work that came out of it.",
        },
        {
          kind: "pair",
          aspect: "1 / 1",
          a: {
            src: "/work/friends-rehab/v5-hw-room.png",
            alt: "FRP, the Housewarming Fund: what move-in day looks like, an empty room with sun on the floor",
          },
          b: {
            src: "/work/friends-rehab/v5-hw-family.png",
            alt: "FRP, the same apartment, a few weeks on: a family at home",
          },
          labelA: "Move-in day",
          labelB: "The same apartment, a few weeks on",
          caption:
            "The Housewarming Fund page is built as a before and after: the empty room a family walks into, and the same apartment with the family as the after.",
        },
        {
          kind: "full",
          aspect: "1.665 / 1",
          image: {
            src: "/work/friends-rehab/v5-homeownership.png",
            alt: "FRP, the Homeownership Fund: renting keeps you housed, owning changes what you can pass on",
          },
          caption:
            "The Homeownership Fund starts from the block a family could stay on, renting keeps you housed; owning changes what you can pass on.",
        },
        {
          kind: "full",
          aspect: "2.417 / 1",
          image: {
            src: "/work/friends-rehab/v5-hw-ask.png",
            alt: "FRP, the ask: one hundred thousand dollars in year one, $1,500 furnishes a package for a family of four",
          },
          caption:
            "The ask is a number and what it buys, $100K for the fund's first year, $1,500 for one family's complete package.",
        },
        {
          kind: "full",
          aspect: "1.661 / 1",
          image: {
            src: "/work/friends-rehab/v5-impact.png",
            alt: "FRP, Impact: the numbers, and where to check them, 370 families, 1,500 returning citizens, 11 partner organizations",
          },
          caption:
            "Impact, three figures and a link to the annual report they come from. The headline says it: the numbers, and where to check them.",
        },
        {
          kind: "full",
          aspect: "1.650 / 1",
          image: {
            src: "/work/friends-rehab/v5-grit.png",
            alt: "FRP, GRIT Workforce: graduates are looking for work in the trades",
          },
          caption:
            "GRIT Workforce, written for the employer as much as the trainee, graduates finish with hands-on construction training and certifications, and FRP would like to talk.",
        },
      ],
    },
  },
  {
    slug: "colony-coffee",
    num: "02",
    tier: "independent",
    title: "Colony Coffee Co.",
    client: "Colony Coffee, Todd Mills",
    year: "2025",
    category: "Coffee Brand / Packaging",
    duration: "",
    tags: ["Brand", "Packaging", "Label"],
    blurb:
      "Brand and label design for a veteran-founded coffee company built to honor American history, period-authentic label artwork, made with real attention to detail.",
    oneLiner:
      "A coffee brand that honors American history, authentically.",
    brief:
      "Colony Coffee is a veteran-founded brand built to honor America's history and the people who came before us. Founder Todd Mills wanted label artwork with a genuine historical edge, proud and patriotic, but authentic to its period, down to the smallest details.",
    process: [
      {
        label: "Research",
        body: "Research explored the specialty coffee landscape, regional competitors, and brand positioning, identifying where Colony could earn loyalty without leaning on category clichés.",
      },
      {
        label: "Design",
        body: "Design emphasized clarity, hierarchy, and restraint, creating an experience that feels credible, approachable, and easy to navigate.",
      },
      {
        label: "Development",
        body: "Digital execution emphasized simplicity, performance, and flexibility, a system the team can extend as they add SKUs, locations, and channels.",
      },
    ],
    services: [
      "Brand concept",
      "Label & packaging design",
      "Typography",
      "Art direction",
    ],
    palette: ["#1a120a", "#c98a4b", "#e8d6b3", "#f6efe2"],
    display: "COLONY",
    cover: "/work/colony-coffee/lineup.jpg",
    coverAspect: "16 / 9",
    gallery: [],
    caseStudy: {
      overview: [
        { label: "Client", value: "Colony Coffee, Todd Mills" },
        { label: "Role", value: "Brand concept & label design (Carman Creative)" },
        { label: "Year", value: "2025" },
        { label: "Scope", value: "Brand system, labels & packaging, business card" },
        { label: "Status", value: "On the shelf, first batch shipped" },
      ],
      challenge:
        "Todd Mills, a veteran, and genuinely passionate about coffee, wanted a real creative edge in a crowded space. His vision: a brand that honors America's history and the people who came before us, with label artwork that carries a genuine historical edge while staying authentic to its period. He cared deeply about the details.",
      mandate:
        "Todd came to me for a logo. But a brand this specific, built on history and authenticity, needed more than a mark. I shaped the look and feel and designed the labels themselves: the typography, the structure, and the historical direction of the artwork.",
      context:
        "A veteran-founded small business, a founder with a strong, specific vision and a real eye for detail, and a brand built on patriotism and history that had to feel authentic rather than costume.",
      role: [
        "Led ideation and concepting over a few rounds with Todd",
        "Landed the overall look and feel and the branding system",
        "Set the typography and the structure of the label itself",
        "Designed the custom label artwork, packaging, and a business card",
        "Directed the historical, period-authentic artwork approach",
      ],
      team: [
        "Todd Mills, founder, veteran, and the vision behind it",
        "A direct, hands-on collaboration between the two of us",
      ],
      decisions: [
        {
          title: "A logo wasn't enough",
          body: "Colony came asking for a logo. A brand built this specifically on history and authenticity needed more than a mark, so we built the system: custom label artwork and packaging, plus a business card, to actually get the company off the ground.",
        },
        {
          title: "Honor history without the clichés",
          body: "A genuinely period-authentic historical edge, not generic patriotic tropes. Todd's whole point was pride done right, so the artwork had to feel true to its era, not like a costume.",
        },
        {
          title: "Land the direction, then lock the label",
          body: "A few rounds of ideation to find the look and feel, then commit the typography and structure, so the label was resolved and production-ready rather than endlessly tweaked.",
        },
        {
          title: "Sweat the details Todd cared about",
          body: "He was specific about the detail, and that's where this brand earns its authenticity, so the small decisions got the same attention as the big ones.",
        },
      ],
      outcomes: [
        "What began as a logo request became a full brand system that launched the company",
        "Direction locked, production done, the first batch is printed, bagged, and on the shelf",
        "The start of an ongoing relationship, more Colony work to come",
      ],
      reflection:
        "This one's personal, a small business honoring the country and the people who came before us. I'm genuinely excited to try the coffee, and proud to have helped shape something Todd cares this much about. We look forward to working with Colony for years to come.",
      work: [
        {
          kind: "pair",
          a: {
            src: "/work/colony-coffee/liberty.jpg",
            alt: "Colony Coffee, the Liberty dark roast bag, a midnight rider with a lantern",
          },
          b: {
            src: "/work/colony-coffee/founders.jpg",
            alt: "Colony Coffee, the Founders Blend medium roast bag, the founders at a candlelit table",
          },
          labelA: "Liberty, dark roast",
          labelB: "Founders Blend, medium roast",
          caption:
            "Two of the three, up close, “Bold enough for midnight riders” and “Balanced like the Constitution,” down to the detail Todd cared about.",
        },
        {
          kind: "pair",
          a: {
            src: "/work/colony-coffee/on-shelf.jpg",
            alt: "Colony Coffee, the printed bags, all three roasts, on the shelf at the shop",
          },
          b: {
            src: "/work/colony-coffee/label-sheet-v2.jpg",
            alt: "Colony Coffee, the coffee-bag label design system across three roasts",
          },
          labelA: "On the shelf",
          labelB: "The concepts it came from",
          caption:
            "The real thing beside the work that made it, first batch printed, bagged, and on the shelf at the shop, next to the label concepts across all three roasts: heroic illustration meets colonial-era Americana.",
        },
        {
          kind: "full",
          aspect: "3 / 2",
          image: {
            src: "/work/colony-coffee/gallery-1.jpg",
            alt: "Colony Coffee, brand direction and exploration board",
          },
          caption:
            "Where it came from, a few rounds of direction: palettes, collateral, and the historical art the labels grew out of.",
        },
    ],
    },
  },
  {
    slug: "spikes-k9-fund",
    num: "03",
    tier: "independent",
    draft: true,
    title: "Spike's K9 Fund",
    client: "Spike's K9 Fund",
    year: "2023",
    category: "Nonprofit / Web",
    duration: "",
    tags: ["Web", "Nonprofit", "Collateral"],
    blurb:
      "The website and collateral that got Spike's K9 Fund off the ground, a local Norfolk/VB nonprofit founded by a retired special-ops veteran on a mission to protect and rehome service dogs.",
    oneLiner:
      "A dog saved his life, now he's saving theirs.",
    brief:
      "Spike's K9 Fund is a Norfolk/Virginia Beach nonprofit founded by Jim Hatch, a retired special-ops veteran whose life was saved by a dog. He's on a mission to protect service dogs and help rehome them when they retire, and to build a space where dog lovers can support the work. I created their website and collateral and helped get them off the ground.",
    process: [
      {
        label: "Research",
        body: "Research centered on the needs of working K9 units and their handlers, alongside the informational expectations of donors and advocates. This included evaluating how nonprofit audiences seek impact metrics, program descriptions, and ways to contribute.",
      },
      {
        label: "Concept",
        body: "The concept focused on a clear, organized digital experience that balances emotional connection with operational clarity, showcasing the mission and tangible impact while making critical actions like donating, applying for assistance, or learning about programs immediately visible.",
      },
      {
        label: "Design",
        body: "Design emphasized a structured layout, strong hierarchy, and an approachable visual language that reinforces trust and transparency. Program highlights help users quickly understand the five key campaign areas and how they can join the support community.",
      },
      {
        label: "Development",
        body: "The site was built to prioritize accessibility, performance, and easy content updates for the internal team. Donation and application paths were made intuitive on desktop and mobile, with scalable components that let the fund grow its campaigns over time.",
      },
    ],
    services: [
      "Web design",
      "Collateral",
      "Brand & launch",
    ],
    palette: ["#0c0c0c", "#b5302b", "#9aa3a0", "#f0ece3"],
    display: "SPIKE'S",
    cover: "/work/spikes-k9-fund/cover.png",
    gallery: [
      { src: "/work/spikes-k9-fund/gallery-1.png", alt: "Spike's K9 Fund, About Spike's" },
      { src: "/work/spikes-k9-fund/gallery-2.png", alt: "Spike's K9 Fund, the K9 Spike story" },
      { src: "/work/spikes-k9-fund/gallery-3.png", alt: "Spike's K9 Fund, the online shop" },
    ],
    caseStudy: {
      overview: [
        { label: "Client", value: "Spike's K9 Fund, Jim Hatch" },
        { label: "Role", value: "Website & collateral (Carman Creative)" },
        { label: "Location", value: "Norfolk / Virginia Beach" },
        { label: "Scope", value: "Website, collateral, launch" },
        { label: "Status", value: "Launched, off the ground" },
      ],
      challenge:
        "Jim Hatch, a retired special-ops veteran whose life was saved by a dog, wanted to protect service dogs and help rehome them when they retire, and to give dog lovers a real place to support the mission. Spike's needed a home online and the materials to get off the ground.",
      mandate:
        "Create the website and collateral to launch Spike's, a clear, welcoming platform that carries Jim's mission and makes it easy for supporters to show up.",
      context:
        "A brand-new, founder-driven nonprofit with a deeply personal mission, local to the Norfolk/Virginia Beach area, that needed to look credible and established from day one.",
      role: [
        "Designed and built the Spike's website",
        "Created the collateral to support the launch",
        "Helped get the organization off the ground",
      ],
      team: [
        "Jim Hatch, founder, retired special ops",
        "A direct client relationship",
      ],
      decisions: [
        {
          title: "Lead with the mission and the dogs",
          body: "Jim's story, a dog saved his life, is the heart of it, so the platform puts the mission and the dogs front and center rather than burying them under nonprofit boilerplate.",
        },
        {
          title: "Make it easy for dog lovers to show up",
          body: "A young, founder-driven nonprofit lives on how easily people can rally to it, so the site is built as a clear, welcoming place for supporters to get involved.",
        },
      ],
      outcomes: [
        "Launched Spike's and got the organization off the ground",
        "A platform and space for dog lovers to support the mission",
      ],
      reflection:
        "I don't work with Spike's anymore, but I loved this one, a local mission with real heart, led by someone who lived it. I was stoked to help Jim get it started.",
      work: [
        {
          kind: "browser",
          image: {
            src: "/work/spikes-k9-fund/gallery-1.png",
            alt: "Spike's K9 Fund website, About Spike's, founder Jim Hatch's story and a working dog",
          },
          caption:
            "The site that got Spike's off the ground, Jim Hatch's story and the working dogs at the heart of it, mission front and center.",
        },
        {
          kind: "full",
          aspect: "2 / 1",
          image: {
            src: "/work/spikes-k9-fund/gallery-2.png",
            alt: "Spike's K9 Fund, the K9 Spike story section",
          },
          caption:
            "K9 Spike, the founder's first working dog, the partner who saved his life, and the fund's namesake.",
        },
        {
          kind: "full",
          aspect: "2 / 1",
          image: {
            src: "/work/spikes-k9-fund/gallery-3.png",
            alt: "Spike's K9 Fund, the online shop of branded products",
          },
          caption:
            "The shop, branded collateral and merch that give supporters an easy way to show up for the mission.",
        },
      ],
    },
  },
  {
    slug: "special-forces-trust",
    num: "03",
    tier: "independent",
    title: "Special Forces Trust",
    client: "Special Forces Trust",
    year: "2024",
    category: "Nonprofit / Brand & Web",
    duration: "",
    tags: ["Brand", "Web", "Merch"],
    blurb:
      "A brand refresh, a better website, and branded merchandise for Special Forces Trust, a fund supporting military spouses and veterans, with clearer ways to give and get involved.",
    oneLiner:
      "Giving back to the military community and their families.",
    brief:
      "Special Forces Trust is a fund that supports military spouses and veterans through fundraising and events. I refreshed their logo and branding, rebuilt their website with a better approach, created branded merchandise, and made it easier for veterans and supporters to find events and get involved.",
    process: [
      {
        label: "Research",
        body: "Research focused on understanding the expectations of military families, donors, and partners, as well as best practices across veteran-focused nonprofits.",
      },
      {
        label: "Concept",
        body: "The concept centered on creating a calm, modern digital presence that reflects strength, reliability, and respect.",
      },
      {
        label: "Design",
        body: "Design emphasized restraint, strong hierarchy, and clear typography to support readability and trust.",
      },
      {
        label: "Development",
        body: "The site was built with performance, accessibility, and long-term maintainability in mind.",
      },
    ],
    services: [
      "Brand refresh",
      "Web design",
      "Branded merchandise",
      "Events support",
    ],
    palette: ["#0a1729", "#1f3a5c", "#8a9bb0", "#e8ecf2"],
    display: "SFT",
    cover: "/work/special-forces-trust/v5-cover.jpg",
    coverAspect: "1.333 / 1",
    gallery: [],
    externalUrl: "https://www.sftrust.org",
    caseStudy: {
      overview: [
        { label: "Client", value: "Special Forces Trust" },
        { label: "Role", value: "Brand refresh, website & merch (Carman Creative)" },
        { label: "Serves", value: "Military spouses & veterans" },
        { label: "Scope", value: "Logo/brand, website, merch, giving" },
        { label: "Status", value: "Live at sftrust.org" },
      ],
      challenge:
        "Special Forces Trust supports military spouses and veterans through fundraising and events. They needed a refreshed brand and a better website, and a clearer way for veterans to engage with and get involved in the events the fund hosts.",
      mandate:
        "Refresh the brand and rebuild the experience: a stronger logo and identity, a better website, branded merchandise, and clearer ways for veterans and supporters to give and take part.",
      context:
        "A mission-driven fund serving the military community, where the work has to feel respectful and credible, and genuinely easy for people to show up for.",
      role: [
        "Refreshed the logo and branding",
        "Rebuilt the website with a better approach",
        "Created branded merchandise",
        "Made it easier for veterans and supporters to find events and get involved",
      ],
      team: [
        "Special Forces Trust, client",
        "A direct client relationship",
      ],
      decisions: [
        {
          title: "Refresh, don't replace",
          body: "Strengthened the existing identity rather than starting from scratch, keeping continuity with a brand the community already knows and trusts.",
        },
        {
          title: "Make getting involved the easy part",
          body: "Organized the site around getting involved, finding events, giving, and taking part, because participation is the whole point of the fund.",
        },
      ],
      outcomes: [
        "A refreshed brand, a better website, and branded merch",
        "Clearer ways for veterans and supporters to find events and get involved",
      ],
      reflection:
        "I was proud to work on something that gives back to the military community and their families.",
      work: [
        {
          kind: "browser",
          aspect: "1.600 / 1",
          url: "sftrust.org",
          image: {
            src: "/work/special-forces-trust/v5-home.jpg",
            alt: "Special Forces Trust home page: We take care of Green Berets and their families, with Request Support, Anonymous Therapy and Join the GB Network buttons, the crest, and the mission and vision",
          },
          caption:
            "The home page says who the Trust serves in one line, puts the three things people come for, Request Support, Anonymous Therapy and Join the GB Network, right under it, and sets the mission and vision beside the crest.",
        },
        {
          kind: "browser",
          aspect: "1.440 / 1",
          url: "sftrust.org",
          image: {
            src: "/work/special-forces-trust/v5-help.jpg",
            alt: "Special Forces Trust, How We Help, with Warrior Family, Warrior Community, and Warrior Heritage cards",
          },
          caption:
            "How we help, built on three pillars, Warrior Family, Warrior Community, and Warrior Heritage, each with its own photography and path to learn more.",
        },
        {
          kind: "browser",
          aspect: "1.440 / 1",
          url: "sftrust.org/ways-to-give",
          image: {
            src: "/work/special-forces-trust/v5-give.jpg",
            alt: "Special Forces Trust, Ways to Give, with a Donate button and company matching, legacy giving, and the SFT future endowment",
          },
          caption:
            "Ways to give, structured so a supporter finds the right one: company matching, legacy giving, and the future endowment, each explained plainly.",
        },
        {
          kind: "browser",
          aspect: "1.600 / 1",
          url: "sftrust.org",
          image: {
            src: "/work/special-forces-trust/v5-events.jpg",
            alt: "Special Forces Trust, Building a Community Through Experiences, over a photo of a helicopter on an airfield, above Experience the Mission in Action",
          },
          caption:
            "Events sit under one idea, building a community through experiences, with a plain invitation to subscribe and hear when the Trust is next in a city near you.",
        },
      ],
    },
  },
  /* ── Systems & side projects ───────────────────────────────────────────
     Self-initiated. John designed and built each of these himself; none is a
     client engagement, and the tier keeps that distinction visible rather
     than letting personal work borrow the credibility of commissioned work.
     ───────────────────────────────────────────────────────────────────── */
  {
    slug: "atromitos",
    num: "05",
    tier: "independent",
    draft: true,
    title: "Atrómitos",
    client: "Atrómitos",
    year: "",
    category: "Website / Editorial",
    duration: "",
    tags: ["Web", "Editorial", "Knowledge Hub"],
    blurb: "A website refresh and a new consolidated Knowledge Hub for Atrómitos, a woman-owned consulting firm, plus a 65-page editorial report for the Andy Hill CARE Fund.",
    oneLiner: "Their art direction, elevated, and a Knowledge Hub that carries their expertise.",
    brief: "Atrómitos is a woman-owned health and human services consulting firm. They came in through a referral with their own art direction already settled, they weren't looking for a redesign. So the job was to execute their direction faithfully, raise the craft inside it, and add the things that would actually move the business: real interactivity and a consolidated Knowledge Hub for their published work and webinars. The Andy Hill CARE Fund report was a separate commission.",
    process: [],
    services: [
      "Web design",
      "Knowledge Hub",
      "Editorial / booklet design",
    ],
    palette: ["#0e1b2a", "#2b8fb8", "#1f3a5c", "#eef2f6"],
    display: "ATRÓMITOS",
    cover: "/work/atromitos/site-home-v2.jpg",
    gallery: [],
    roleSummary: "Website refresh + Knowledge Hub + the Andy Hill editorial report.",
    caseStudy: {
      overview: [
        { label: "Client", value: "Atrómitos (woman-owned consulting)" },
        { label: "Role", value: "Web design & editorial (Carman Creative)" },
        { label: "How it came in", value: "Referral from another client" },
        { label: "Scope", value: "Website refresh, Knowledge Hub, Andy Hill report" },
        { label: "Status", value: "Live, client very happy" },
      ],
      challenge:
        "Atrómitos arrived with the site already laid out the way they wanted it. The art direction was theirs and it wasn't up for redesign, so the usual lever, rethinking the look, was off the table. The real problem was underneath it: their published work, articles, policy analysis, podcasts, webinars, toolkits, was scattered, and the site didn't do justice to how much expertise the firm actually produces.",
      mandate:
        "Execute their art direction faithfully, sharpen the craft within it, and build what the site was missing: genuine interactivity and one consolidated home for everything they publish. The Andy Hill CARE Fund report came in separately as its own commission.",
      context:
        "A referral from a completely unrelated client, a good sign the reputation travels. An active, engaged consulting firm that publishes constantly, with a settled visual direction of their own and clear opinions about it.",
      role: [
        "Took the client's art direction as the brief and built the site to it",
        "Raised the execution, typography, spacing, and finish, inside their direction",
        "Added interactivity the original layout didn't have",
        "Designed and built the Knowledge Hub, one consolidated home for their articles, policy analysis, podcast, webinars, and toolkits",
        "Designed the Andy Hill CARE Fund report, a 65-page editorial document, commissioned separately",
      ],
      team: [
        "Atromitos, woman-owned consulting client",
        "Referred by another client; a direct client relationship",
      ],
      decisions: [
        {
          title: "Serve their direction, then raise it",
          body: "The client had settled the art direction and didn't want it reopened. I took that as the brief rather than a fight, and spent the effort where it was still mine to spend: sharper typography, better spacing and hierarchy, and a level of finish above what came in.",
        },
        {
          title: "Put the value where the direction wasn't",
          body: "If the look was fixed, the contribution had to come from what the site could do. That meant real interactivity and, above all, the Knowledge Hub, the piece that changed what the site is actually for.",
        },
        {
          title: "Consolidate the expertise into one place",
          body: "A firm that publishes this much was spreading it across formats and corners of the site. The Knowledge Hub pulls the articles, policy analysis, podcast, webinars, and practical toolkits into one home, so the depth reads at a glance instead of having to be hunted for.",
        },
        {
          title: "Treat the report as real editorial",
          body: "The Andy Hill CARE Fund piece got the full treatment, 65 pages of structured findings, numbered takeaways, section openers, and a tiered recommendation framework. A considered document, not a long memo.",
        },
      ],
      outcomes: [
        "A site built to the client's own direction, executed at a higher level of craft than what came in",
        "The Knowledge Hub, one consolidated home for the firm's articles, policy analysis, podcast, webinars, and toolkits",
        "The Andy Hill CARE Fund report delivered and very well received",
        "An ongoing relationship with an active, engaged client, more work expected",
      ],
      reflection:
        "Not every engagement hands you the visual direction, and this one didn't: the layout was theirs and staying. The useful lesson was where to put the effort when the look is settled, into craft inside their system, and into the Knowledge Hub, which is the piece I'd point at. It came in as a referral from an unrelated client, which tells me the work travels, and it's a relationship I expect to keep building on.",
      work: [
        {
          kind: "browser",
          image: {
            src: "/work/atromitos/site-home-v2.jpg",
            alt: "The Atrómitos homepage, “Consulting Done Fearlessly” over a lioness at sunrise",
          },
          caption:
            "The site, built to the client's own art direction, executed with sharper type, spacing, and finish than what came in.",
        },
        {
          kind: "full",
          aspect: "16 / 10",
          image: {
            src: "/work/atromitos/knowledge-hub-v2.jpg",
            alt: "The Atrómitos Knowledge Hub, a What's New feature above cards for the podcast, articles, learning, and policy analysis",
          },
          caption:
            "The Knowledge Hub, the contribution I'd point at. One home for the articles, policy analysis, podcast, webinars, and toolkits a firm this active keeps producing.",
        },
        {
          kind: "detail",
          image: {
            src: "/work/atromitos/andyhill-cover.jpg",
            alt: "Findings and Recommendations for the Andy Hill CARE Fund, report cover",
          },
          caption:
            "A separate commission: “Findings and Recommendations for the Andy Hill CARE Fund”, 65 pages on community-based organizations and diversity in cancer clinical trials.",
        },
        {
          kind: "pair",
          a: {
            src: "/work/atromitos/andyhill-findings.jpg",
            alt: "Key Findings at a Glance, numbered findings with supporting detail",
          },
          b: {
            src: "/work/atromitos/andyhill-divider.jpg",
            alt: "Executive Summary section opener with photography and a color panel",
          },
          labelA: "Findings at a glance",
          labelB: "Section openers",
          caption:
            "Editorial structure doing the work: numbered findings a reader can scan, and section openers that give a 65-page document a rhythm.",
        },
        {
          kind: "gallery",
          images: [
            {
              src: "/work/atromitos/andyhill-voices.jpg",
              alt: "Community Voices section, themed qualitative findings",
            },
            {
              src: "/work/atromitos/andyhill-framework.jpg",
              alt: "Program design and tiered recommendation framework pages",
            },
            {
              src: "/work/atromitos/andyhill-cover.jpg",
              alt: "The Andy Hill CARE Fund report cover",
            },
          ],
          caption:
            "Inside the report, community voices, a tiered recommendation framework, and the design system holding 65 pages of dense research together.",
        },
      ],
    },
  },
  {
    slug: "evermark",
    num: "02",
    tier: "independent",
    // Held back: the proposal hasn't come back signed, so this isn't a client
    // engagement to show yet. Copy is written and ready — flip this off to publish.
    draft: true,
    title: "EverMark",
    client: "EverMark",
    year: "",
    category: "Brand & Digital",
    duration: "",
    tags: ["Brand", "Identity", "Web"],
    blurb: "Identity, website, and marketing collateral for EverMark, a family-owned premium design-and-build company in PA's Lehigh Valley. In progress.",
    oneLiner: "Helping a family builder stand out in a sea of sameness.",
    brief: "EverMark is a family-owned, premium design-and-build company in Pennsylvania's Lehigh Valley, working to stand out in a crowded field of builders and developers. After a lot of exploration, I began building their identity, with a website, Google Business Profile, and a suite of marketing collateral to follow.",
    process: [],
    services: [
      "Identity system",
      "Web design",
      "Marketing collateral",
      "Google Business Profile",
    ],
    palette: ["#141210", "#c9a24a", "#2e2a22", "#f2efe6"],
    display: "EVERMARK",
    cover: "",
    gallery: [],
    roleSummary: "Identity, website, and collateral for a family-owned design-build brand.",
    caseStudy: {
      overview: [
        { label: "Client", value: "EverMark (family-owned)" },
        { label: "Role", value: "Brand & digital lead (Carman Creative)" },
        { label: "Location", value: "Lehigh Valley, PA" },
        { label: "Scope", value: "Identity, website, GBP, collateral" },
        { label: "Status", value: "In progress, identity underway" },
      ],
      challenge:
        "EverMark is a family-owned, premium design-and-build company trying to stand out in a crowded field of builders and developers. The brand has to feel genuinely premium, and unmistakably theirs, in a category where most names blur together.",
      mandate:
        "After a lot of exploration and conversation, I began building EverMark's identity system, and I'll be developing the website, Google Business Profile, and a full suite of marketing collateral to help them reach the potential they deserve.",
      context:
        "A brand-new client and a family-owned business making the decisions directly, in a design-build category where differentiation is genuinely hard and trust is everything.",
      role: [
        "Led the exploration and early conversations to find the positioning",
        "Building the identity system",
        "Developing the website (in progress)",
        "Setting up the Google Business Profile (in progress)",
        "Designing a suite of marketing collateral (in progress)",
      ],
      team: [
        "EverMark's owners, a family-owned business",
        "A direct client relationship",
      ],
      decisions: [
        {
          title: "Stand out in a sea of sameness",
          body: "The core call: differentiate a premium design-build brand in a category where nearly everyone looks and sounds alike. TODO: Confirm the specific direction as the identity locks.",
        },
        {
          title: "TODO: Add decisions as the work ships",
          body: "TODO: The identity, website, and collateral choices, captured here as they're made.",
        },
      ],
      outcomes: [
        "Identity system in development; website, Google Business Profile, and collateral to follow",
        "TODO: Add outcomes as EverMark launches",
      ],
      reflection: "TODO: Add a reflection as the work ships.",
      work: [
        {
          kind: "full",
          tall: true,
          image: { src: "", alt: "EverMark identity system" },
          caption:
            "The identity, built to feel genuinely premium in a category where names blur together.",
        },
        {
          kind: "detail",
          image: { src: "", alt: "The EverMark mark, up close" },
          caption: "The mark and its details.",
        },
        {
          kind: "browser",
          image: { src: "", alt: "EverMark website, in development" },
          caption:
            "The website in development, the digital home, Google Business Profile, and collateral to follow.",
        },
      ],
    },
  },
  {
    slug: "stamp-out-stigma",
    num: "L03",
    tier: "leadership",
    flagship: true,
    title: "Stamp Out Stigma",
    client: "Beacon Health Options",
    year: "2018",
    category: "Advertising / Campaign",
    tags: ["Campaign", "OOH", "Advertising"],
    blurb:
      "A national mental-health awareness campaign staged in Times Square, built to spark honest conversation and cut the stigma around mental illness.",
    oneLiner:
      "Mental health is just as important as physical health.",
    brief:
      "A national mental health awareness initiative staged in Times Square, designed to spark conversation and reduce stigma around mental illness, reinforcing that mental health matters as much as physical health, and that sharing personal stories helps others feel seen and supported.",
    process: [
      {
        label: "Research",
        body: "Research focused on public attitudes toward mental health, stigma barriers, and how large-scale awareness campaigns create emotional resonance in high-visibility environments. Insights emphasized empathy, representation, and clear messaging that could connect instantly with a broad, diverse audience.",
      },
      {
        label: "Concept",
        body: "The concept centered on visibility and honesty, using real stories and human emotion to normalize conversations around mental health. Placing the message in one of the most public spaces in the world challenged silence and encouraged people to speak openly about their experiences.",
      },
      {
        label: "Design",
        body: "Design leveraged strong typography, restrained color, and emotionally grounded imagery to communicate urgency without sensationalism. The messaging was intentionally clear and direct, understood at a glance while still carrying emotional weight in a fast-moving environment.",
      },
      {
        label: "Development",
        body: "Displayed prominently in Times Square, the campaign amplified national awareness around mental health and reinforced the importance of open dialogue, supporting a broader effort to reduce stigma and promote understanding.",
      },
    ],
    services: [
      "Campaign concept",
      "Out-of-home design",
      "Messaging direction",
      "Awareness strategy",
    ],
    palette: ["#0e1a18", "#1f8a6d", "#cfe7da", "#f3f1ea"],
    display: "SOS",
    cover: "/work/stamp-out-stigma/card-timessquare-v2.jpg",
    coverAspect: "4 / 3",
    gallery: [],
    roleSummary:
      "Led a national mental-health awareness campaign into Times Square.",
    caseStudy: {
      overview: [
        { label: "Client", value: "Beacon Health Options" },
        { label: "Role", value: "Creative lead, campaign concept, messaging, and OOH design" },
        { label: "Year", value: "2018" },
        { label: "Scope", value: "Awareness campaign, out-of-home creative" },
        { label: "Deliverables", value: "Times Square activation creative" },
      ],
      challenge:
        "A national mental-health awareness effort needed to cut through one of the busiest environments on earth, Times Square, and get people to treat mental health as seriously as physical health, without sensationalizing it.",
      mandate:
        "Create out-of-home creative that lands instantly in a fast-moving, high-noise space while carrying real emotional weight.",
      context:
        "A large-format, high-visibility placement with only seconds to communicate, a sensitive subject, and a broad, diverse audience moving fast.",
      role: [
        "Directed the campaign concept and messaging",
        "Designed the out-of-home creative for legibility at a glance",
      ],
      team: [
        "Beacon Health Options campaign stakeholders",
        "A collaborative campaign effort",
      ],
      decisions: [
        {
          title: "Clarity over spectacle",
          body: "Strong typography, restrained color, and honest imagery so the message reads in seconds, without tipping into sensationalism on a sensitive subject.",
        },
        {
          title: "Put the message where silence usually wins",
          body: "Placing an honest mental-health message in one of the most public spaces on earth challenges the stigma directly, in front of everyone.",
        },
        {
          title: "One clear statistic, carried by real stories and grounded imagery",
          body: "A single number does the work of establishing scale, then real stories and grounded imagery carry it, normalizing the conversation by making it human rather than clinical.",
        },
      ],
      outcomes: [
        "Amplified national mental-health awareness from one of the most public stages in the world, Times Square",
        "Reinforced a simple, hard message: mental health matters as much as physical health",
      ],
      reflection:
        "Putting an honest mental-health message in Times Square was a reminder that clarity and empathy can cut through even the loudest room.",
      work: [
        {
          kind: "full",
          aspect: "4 / 3",
          image: {
            src: "/work/stamp-out-stigma/timessquare-day-v3.jpg",
            alt: "Stamp Out Stigma on the Times Square screens, the 1 in 5 creative on the PR Newswire board at Seventh Avenue, with the Hard Rock and Europa Cafe signs around it",
          },
          caption:
            "The real buy: the campaign on the PR Newswire screens at Seventh Avenue, one honest message holding its own in the loudest advertising environment in the world.",
        },
        {
          kind: "pair",
          aspect: "4 / 3",
          a: {
            src: "/work/stamp-out-stigma/creative-v3.jpg",
            alt: "Stamp Out Stigma, the campaign creative: 1 in 5 U.S. adults will be affected by mental illness each year. 43.8 million people. Talk about it. Your story could change a life.",
          },
          b: {
            src: "/work/stamp-out-stigma/placement-v3.jpg",
            alt: "Stamp Out Stigma, the creative on the main screen, flanked by the campaign message on the boards above and beside it",
          },
          labelA: "The creative",
          labelB: "On the screen",
          caption:
            "The creative up close, one statistic, one face, one direct ask: talk about it. And the same frame on the screen, with the hashtags and the Beacon mark carrying it into the room. Source: National Institute of Mental Health and SAMHSA. The creative carries the figure published when the campaign ran. NIMH now reports more than 1 in 5 U.S. adults, about 23.1 percent.",
        },
      ],
    },
  },
  {
    slug: "cqap",
    num: "L04",
    tier: "leadership",
    title: "CQAP",
    client: "Self-initiated prototype",
    year: "2026",
    category: "Product / Creative Operations",
    duration: "In progress, Alpha",
    tags: ["Brand Governance", "Creative Operations", "Product"],
    blurb:
      "A Creative Quality Assurance Platform: a working prototype for reviewing creative against brand standards, where every completed review leaves behind a decision the next one can reuse.",
    oneLiner: "Review once. Decide once. Reuse the decision.",
    brief:
      "Creative review at enterprise scale is where quality is won or lost, and it is almost always run out of inboxes and memory. CQAP is a prototype for the alternative: a structured review that captures the reasoning, not just the verdict. CQAP checks a piece against a library of brand and production standards and returns each finding with the rule it cites. A reviewer accepts, edits or dismisses every finding, and those decisions are saved for the next review. I built it on my own time to support the creative reviews I was running at Elevance, and designed it to work at any organization.",
    process: [
      {
        label: "Structured intake",
        body: "Work enters classified by brand, line of business, channel and piece type, so a review starts already knowing which standards apply.",
      },
      {
        label: "Reviews that leave a trace",
        body: "A completed review becomes a connected record instead of disappearing into a project archive. The decision is the artifact.",
      },
      {
        label: "Intelligence that compounds",
        body: "Standards, guidelines and prior decisions are searchable together, so the same question is not re-litigated every quarter.",
      },
    ],
    services: [
      "Product design",
      "Creative operations",
      "Brand governance",
      "Front-end",
    ],
    palette: ["#f8f9fb", "#1b2a4a", "#2563eb", "#ffffff"],
    display: "CQAP",
    // The leadership card renders roleSummary; without it the card showed the
    // title twice and no description. Same line the home row carries.
    roleSummary:
      "Built as a creative leader to fix the review workflow for managers like me: capture the decision behind each verdict and reuse it, with room to extend to designers and the rest of the team.",
    cover: "/work/cqap/cover-demo.jpg",
    coverAspect: "4 / 3",
    gallery: [],
    // No externalUrl: the public prototype at cqap.vercel.app still serves a
    // real enterprise brand library (PROJECT.md #93). Link it once it is gated
    // or seeded with demo data.
    caseStudy: {
      overview: [
        { label: "Project", value: "Self-initiated prototype" },
        { label: "Role", value: "Concept, product design, build" },
        { label: "Year", value: "2026" },
        { label: "Status", value: "Alpha, working prototype, not a shipped product" },
        { label: "Stack", value: "Built with ChatGPT and Claude. Next.js, deployed on Vercel." },
      ],
      challenge:
        "In a large organization, the same creative question gets answered again and again. Someone decides how a template should version, or which identity a piece of collateral carries, and that decision lives in an email thread until the person who made it moves on. Reviewers spend their time re-deciding settled questions instead of catching the things that actually matter.",
      mandate:
        "Prototype a review tool where the reasoning survives the review: classify work on the way in, capture the decision on the way out, and make both searchable.",
      context:
        "Built on my own time as a prototype, out of years of running creative review at volume. The screens show a full review pass on a sample piece, a fictional member welcome guide, from package validation through to a recorded decision.",
      role: [
        "Framed the problem as institutional memory rather than workflow speed",
        "Designed the review model, classify on intake, capture the decision on completion",
        "Designed the workspace, the searchable intelligence layer and the memory view",
        "Built the prototype in Next.js",
        "Wrote the product language, including the measurement principle below",
      ],
      team: ["Self-initiated, concept, design and build by John Carman"],
      decisions: [
        {
          title: "Memory is the product",
          body: "The obvious version of this tool is a faster approval queue. The useful version is one where a completed review becomes a reusable record, 'Decisions that can be reused' is the actual heading on the memory view, because that is the thing worth building.",
        },
        {
          title: "Classify on the way in",
          body: "Work is identified by brand, line of business, channel and piece type before review begins. Most review disagreement is really ambiguity about which standard applies, and this settles it first.",
        },
        {
          title: "Measure the system, never the reviewer",
          body: "The Impact view states it in the interface: these metrics describe organizational activity, not individual reviewer productivity. A governance tool that becomes a surveillance tool stops getting honest input, and that has to be a stated principle rather than a good intention.",
        },
        {
          title: "Approved work becomes reference",
          body: "Strong examples are promoted into the intelligence layer rather than just being cleared. Governance that only ever says no teaches nothing; showing the best prior answer is how standards actually spread.",
        },
      ],
      outcomes: [
        "A working Alpha with the full loop in place: package validation, a review workspace with placed findings, a decision that becomes a reusable record",
        "A stated measurement principle that keeps the tool pointed at the system rather than at people",
        "It's an alpha. I use it in my own review work, and it hasn't been piloted with a wider team yet, so there's no adoption data to report.",
      ],
      reflection:
        "Building it clarified what I had been doing manually for years. The hard part of creative review was never the reviewing. It was that the reasoning evaporated the moment the job closed, so the same ground got re-covered every quarter. Once memory became the product rather than a feature, most of the other design questions answered themselves.",
      work: [
        {
          kind: "browser",
          image: {
            src: "/work/cqap/01-dashboard-demo.jpg",
            alt: "CQAP, the workspace: a completed review available as a prior decision, with the Creative Intelligence library below",
          },
          url: "cqap.vercel.app",
          caption:
            "The workspace with work in it: a review just completed and already available as a prior decision, above the library of brands, standards, references and decisions the system reads from.",
        },
        {
          kind: "full",
          aspect: "16 / 10",
          image: {
            src: "/work/cqap/02-package-ready-demo.jpg",
            alt: "CQAP, validation and context: the package is ready to review",
          },
          caption:
            "Validation before judgment. File integrity is checked and the context, brand, line of business, channel, piece type, is confirmed before anyone forms an opinion about the work.",
        },
        {
          kind: "full",
          aspect: "16 / 10",
          image: {
            src: "/work/cqap/04-review-findings-demo.jpg",
            alt: "CQAP, the review workspace with two reviewer findings accepted",
          },
          caption:
            "The review workspace. Findings are placed on the proof as numbered markers and written up on the right, each tied to a supporting standard, here, a sample member welcome guide with two minor findings, both accepted.",
        },
        {
          kind: "full",
          aspect: "16 / 10",
          image: {
            src: "/work/cqap/03-review-clean-demo.jpg",
            alt: "CQAP, the review workspace before any findings",
          },
          caption:
            "When the evidence isn't strong enough, CQAP stays quiet, the panel says so in its own words rather than manufacturing a finding.",
        },
        {
          kind: "full",
          aspect: "16 / 10",
          image: {
            src: "/work/cqap/05-approved-demo.jpg",
            alt: "CQAP, review complete: approved with changes, saved as a review memory",
          },
          caption:
            "A decision becomes a record. The review is saved as a memory, its accepted findings keep their evidence, and the workspace updates.",
        },
      ],
    },
  },
  {
    slug: "pathway-dental",
    num: "S01",
    tier: "systems",
    title: "Pathway",
    client: "Self-initiated prototype",
    year: "2026",
    category: "Product / Clinical Education",
    duration: "In progress, working prototype",
    tags: ["Product", "Design Systems", "AI-Enabled Workflow"],
    blurb:
      "A treatment-planning tool for dental students, built from a conversation with a dentist into a working product: sixteen gated steps from screening to faculty sign-off, with AI generating the practice cases. The kind of thing a school or practice could license.",
    oneLiner: "Plan the case. Check the logic. Get it cleared.",
    brief:
      "A dental student planning a case has to hold the whole thing in their head at once: the medical history, six radiographs, the findings, the sequence, what the patient can afford, and whether any of it contradicts anything else. Faculty catch the contradictions, but only at review, which is late. Pathway is a prototype for doing it in order: a sixteen-step run that will not let a student plan before faculty clear the screening, checks the finished plan against itself before it becomes a fee sheet, and gives faculty a rubric to grade against. Claude writes the practice patients, so a student can run a complex case on a Tuesday instead of waiting for one to walk into the clinic.",
    process: [
      {
        label: "Gated, not freeform",
        body: "Six screening steps, faculty clearance, five planning phases, then the logic check. Each step locks until the one before it is complete, so the sequence is the teaching.",
      },
      {
        label: "Synthetic patients on demand",
        body: "Claude writes a case file, history, medications, chart and findings, that agrees with the clinic's six sample radiographs. Case level and emphasis are selectable, so practice can target a weakness.",
      },
      {
        label: "The plan argues with itself",
        body: "A rule layer reads the finished plan for contradictions, a direct restoration on an endodontically treated molar, disease control scheduled after definitive treatment, before it can go to faculty.",
      },
    ],
    services: [
      "Product design",
      "Design systems",
      "Clinical workflow",
      "Front-end",
    ],
    palette: ["#eff3f6", "#0d1b2a", "#0e6b7d", "#ffffff"],
    display: "PATHWAY",
    roleSummary:
      "Built a gated treatment-planning app where Claude writes the practice patients and the plan is checked against itself before faculty see it.",
    // A crop into the 3D dentition rather than the whole screen shrunk onto a
    // plate (see change #46): a full UI screenshot turns to mush at card size.
    // This replaces a crop of the 2D odontogram, which put the same chart on
    // the thumbnail AND in the work sequence. The rendered arch is the one
    // shape here that survives 366px, and the Chart / 3D / List toggle stays
    // legible in the crop, so the card says what it is. Source is the supplied
    // detail export (1492px) trimmed to 4:3 and upscaled 2x in Photoshop with
    // Preserve Details 2.0, per change #49: the flagship hero renders this at
    // ~1013 CSS px, so it needs ~2030px to stay sharp at 2x.
    cover: "/work/pathway-dental/cover-3d.jpg",
    coverAspect: "4 / 3",
    gallery: [],
    caseStudy: {
      overview: [
        { label: "Project", value: "Self-initiated prototype" },
        { label: "Role", value: "Concept, product design, build" },
        { label: "Year", value: "2026" },
        {
          label: "Status",
          value: "Working prototype, not piloted in a clinic",
        },
        { label: "Stack", value: "Built with Claude. Responsive for desktop, iPad and phone." },
      ],
      challenge:
        "Treatment planning is where a dental student either learns to think in sequence or learns to guess. The information arrives all at once and in no particular order, and the usual tools, a paper checklist and whatever the clinic's record system does, impose none. Mistakes surface at faculty review, after the student has already committed to a plan, which is the most expensive moment to find them and the worst moment to learn from them.",
      mandate:
        "Prototype a planning tool that enforces the order, catches contradictions before faculty do, and can generate as many practice cases as a student wants to run.",
      context:
        "Built on my own time. Every patient in it is synthetic: the records carry SYN- identifiers, the cases are generated or authored for teaching, and the radiographs are the clinic's sample films. No real patient data is involved anywhere in the application or in these screens.",
      role: [
        "Framed the problem as sequence and clearance rather than record keeping",
        "Designed the sixteen-step model, six screening steps, faculty clearance, five planning phases, logic check, fee sheet, approval",
        "Designed the three roles, student, faculty and patient, each with its own view of the same case",
        "Designed the dentition in two readings, a layered odontogram and a 3D model, both carrying findings, existing work and planned treatment, in Universal and FDI numbering",
        "Wrote the logic-check rules and the faculty rubric",
        "Built the prototype, responsive from desktop down to a phone at the chair",
      ],
      team: ["Self-initiated, concept, design and build by John Carman"],
      decisions: [
        {
          title: "Lock the steps",
          body: "A student cannot open Phase 1 until faculty clear the screening. It would have been easier to let everything be editable at once, and it would have taught nothing, the order is the curriculum, so the interface enforces it rather than suggesting it.",
        },
        {
          title: "Generate the patient, not the answer",
          body: "Claude writes the case file, and faculty get a case key marked as a reference, not a verdict. An AI that grades the student would be a different and much worse product; this one just makes it possible to practise a complex case on demand.",
        },
        {
          title: "Check the plan, not the student",
          body: "The logic check flags contradictions in the plan and says why, citing the clinical reason. It never scores anyone. Grading belongs to the faculty rubric, where a person signs their name to it.",
        },
        {
          title: "The patient sees the money",
          body: "A patient view and a running estimate against the fee schedule sit alongside the clinical plan, phased across benefit years. Sequencing decisions have a cost to the patient, and hiding that from the student until the fee sheet teaches the wrong lesson.",
        },
      ],
      outcomes: [
        "A working prototype with the full sixteen-step loop: screening, faculty clearance, five planning phases, logic check, fee sheet with patient signature, faculty approval",
        "Three role views, student, faculty and patient, over one case record, usable on desktop, iPad or a phone at the chair",
        "A faculty rubric with a four-level scale and approve, modify or return, signed and timestamped",
        "It's a prototype. No students or faculty have run a real session in it, so there is no adoption or outcome data to report.",
      ],
      reflection:
        "I built this to see whether the thing I keep doing in creative operations, putting a decision in a sequence so the reasoning survives it, holds up in a field I have no training in. It mostly did. The piece that surprised me was the logic check: writing the rules forced the plan to be legible to software, which is a harder constraint than making it legible to a reviewer, and it made the rest of the interface simpler.",
      work: [
        {
          // Not a `browser` moment: that kind renders an address-bar label,
          // and this prototype has no public URL to put in it.
          kind: "full",
          aspect: "16 / 10",
          image: {
            src: "/work/pathway-dental/01-start-session-desktop.png",
            alt: "Pathway, Start a session: generate an AI practice patient, or resume a clinic patient",
          },
          caption:
            "Where a session begins. A student generates a practice patient at a chosen case level and emphasis, or picks up a real clinic appointment, and the sequence is stated on the page so nobody has to learn it from a handout.",
        },
        {
          kind: "full",
          aspect: "16 / 10",
          image: {
            src: "/work/pathway-dental/03-radiology-desktop.png",
            alt: "Pathway, step 2: six radiographs on file, with the later steps locked",
          },
          caption:
            "Step 2 of the screening. Six films on file, each read and recorded by the student, with every later step visibly locked until this one is done. One bitewing is flagged as past the usual twelve to twenty-four month window.",
        },
        {
          // One case, two readings. Both screens are the same 2880x1800
          // capture of Phase 4, so the halves share a frame ratio exactly and
          // the pair reads as a toggle rather than as two unrelated pictures.
          kind: "pair",
          aspect: "16 / 10",
          a: {
            src: "/work/pathway-dental/04-treatment-phase-desktop.png",
            alt: "Pathway, Phase 4 in Chart view: the odontogram with findings, existing work and planned treatment layered on one chart",
          },
          b: {
            src: "/work/pathway-dental/04b-3d-model-desktop.png",
            alt: "Pathway, Phase 4 in 3D view: the same case on a rendered dentition, each tooth pinned with its status",
          },
          labelA: "Chart",
          labelB: "3D",
          caption:
            "The same mouth, read two ways. The chart carries three layers at once, what was found, what is already there, and what is planned, in Universal or FDI numbering. The 3D view puts the same statuses on a rendered dentition, pinned per tooth and keyed by color, and turns to 3/4, front, maxillary, mandibular, right or left. A chart is faster to audit; the model is faster to understand, and it is the one a patient can follow. Selecting a tooth in either brings up its findings and the films that show them.",
        },
        {
          kind: "full",
          aspect: "16 / 10",
          image: {
            src: "/work/pathway-dental/05-logic-check-desktop.png",
            alt: "Pathway, the final logic check: the plan read against itself, with one open contradiction",
          },
          caption:
            "The plan checked against itself before it becomes a fee sheet. One open flag here: a direct restoration on an endodontically treated molar, with the clinical reason given rather than just a warning. Beside it, the patient's share phased across benefit years.",
        },
        {
          kind: "full",
          aspect: "16 / 10",
          image: {
            src: "/work/pathway-dental/06-faculty-review-desktop.png",
            alt: "Pathway, the faculty view: a queue of decisions and a rubric for the submitted plan",
          },
          caption:
            "The faculty side. Clearances come first, because a student cannot plan until the screening is cleared, then submitted plans with a four-level rubric, a faculty-only case key, and approve, modify or return. The decision is signed and timestamped.",
        },
        {
          // One composed image rather than a pair: the phone is a 0.54
          // portrait and the iPad a 1.37 landscape, and a pair shares one
          // frame ratio, so one of them would have floated in empty space.
          kind: "full",
          aspect: "16 / 10",
          image: {
            src: "/work/pathway-dental/chairside.jpg",
            alt: "Pathway at the chair: the odontogram on an iPad beside the medical screening step on a phone",
          },
          caption:
            "The same sixteen steps at the chair. The phone carries the screening one step at a time; the iPad gives the chart enough room to work on. Faculty clear and approve from their own device.",
        },
      ],
    },
  },
  {
    slug: "premier-friends-club",
    num: "S02",
    tier: "systems",
    title: "Premier Friends Club",
    client: "Self-initiated",
    year: "2026",
    category: "Editorial / Product",
    duration: "2026–27 season",
    tags: ["Editorial", "Identity", "Product"],
    blurb:
      "Nine friends, eight Premier League clubs, one table. An editorial sports brand built over a fixture feed that keeps its own results, standings and derbies up to date all season.",
    oneLiner: "Eight clubs. One table. No hiding.",
    brief:
      "Nine friends, each committed to a different club, and a group chat that never stops arguing about who is actually having the better season. The site settles it: every league result each friend's club posts is banked as their points, in one table that runs to the final day.",
    process: [
      {
        label: "A real brand, not a joke",
        body: "Crest, wordmark, motto and an editorial voice. The premise is funny; treating it seriously is what makes it land.",
      },
      {
        label: "The table is the product",
        body: "Standings ranked on points, mirroring the league table they follow, so the format is instantly legible to anyone who follows football.",
      },
      {
        label: "It runs itself",
        body: "Results, standings and fixtures refresh on their own across a 38-game season, so the site stays current with no one tending it.",
      },
    ],
    services: [
      "Brand identity",
      "Editorial design",
      "Product design",
      "Front-end",
    ],
    palette: ["#f2ede4", "#c8102e", "#111111", "#6cabdd"],
    display: "PFC",
    cover: "/work/premier-friends-club/cover-v2.jpg",
    coverAspect: "16 / 10",
    gallery: [],
    externalUrl: "https://premier-friends-club.netlify.app/",
    caseStudy: {
      overview: [
        { label: "Project", value: "Self-initiated" },
        { label: "Role", value: "Brand, design, build" },
        { label: "Year", value: "2026" },
        { label: "Scope", value: "Identity, editorial design, live standings site" },
        { label: "Season", value: "2026–27, runs to 30 May 2027" },
      ],
      challenge:
        "A running argument among nine friends with no way to settle it. Everyone remembers their own good weekends and forgets the bad ones, and a group chat has no memory. The problem is not really software. It is that bragging rights need a scoreboard nobody can dispute.",
      mandate:
        "Give the argument a table. Make it look like something worth taking seriously, and make it keep itself current for a whole season without anyone maintaining it.",
      context:
        "A personal project, built for nine friends. Fratres Stulta Fides, foolish faith, kept together.",
      role: [
        "Created the identity, crest, wordmark, motto and editorial voice",
        "Art-directed the collage hero from club colors, crests and terrace imagery",
        "Designed the table, fixture ticker, member roster and gallery",
        "Built the site and wired it to a fixture feed so results and standings update themselves",
        "Wrote the copy, including the per-fixture derby lines",
      ],
      team: ["Self-initiated, brand, design and build by John Carman"],
      decisions: [
        {
          title: "Treat it like a real competition",
          body: "Serif headlines, a proper crest, a Latin motto, an editorial voice that reports the standings straight. Playing it deadpan is what makes the joke work, a site that winked at itself would have been funny once and boring by October.",
        },
        {
          title: "Follow the league's own format",
          body: "Points, ranked exactly as the Premier League table ranks them. Nobody has to learn a scoring system, and no one can argue with the math.",
        },
        {
          title: "Name the friend, not just the club",
          body: "Fixtures read 'Thomas H. / Liverpool vs Eric M. / Fulham'. When two friends' clubs meet it becomes a derby with a name attached, which is the part everyone actually cares about.",
        },
        {
          title: "Handle the asymmetry honestly",
          body: "One friend's club plays 46 games to everyone else's 38. Rather than hide it or fudge the math, the site says so on the front page and shows points per game alongside the total.",
        },
      ],
      outcomes: [
        "Live for the 2026–27 season, updating itself through to 30 May 2027",
        "Nine members, eight clubs, and 41 friend derbies still to come at the time of writing",
        "The argument now has a table, which has settled nothing and improved everything",
      ],
      reflection:
        "Small, self-imposed briefs are where I try the things client work is too cautious for, in this case a heavy collage treatment and a completely deadpan editorial voice on an absurd premise. It also had to run unattended for ten months, which is a stricter constraint than most client sites face and a good discipline.",
      work: [
        {
          kind: "browser",
          image: {
            src: "/work/premier-friends-club/home-v2.jpg",
            alt: "Premier Friends Club, the collage hero: eight clubs, one table, no hiding",
          },
          url: "premier-friends-club.netlify.app",
          caption:
            "The hero is a collage of all eight clubs at once, colors, crests and terraces torn together, with the week's fixtures running underneath.",
        },
        {
          kind: "full",
          aspect: "1.12 / 1",
          image: {
            src: "/work/premier-friends-club/posters.jpg",
            alt: "Premier Friends Club, this week's match-day posters, one per fixture, the friend named before the club",
          },
          caption:
            "Match-day posters, one per fixture, in the same torn-collage system as the hero. Each names the friend before the club, so a derby is between two people.",
        },
        {
          kind: "full",
          aspect: "1.07 / 1",
          image: {
            src: "/work/premier-friends-club/callouts.jpg",
            alt: "Premier Friends Club, the call-outs: the season ahead, foolish faith kept together, and the nine",
          },
          caption:
            "The call-outs are where the joke lives, the next friend derby (\u201cthe loser goes quiet for a week\u201d), the run-in, foolish faith kept together, and the nine badged like a squad.",
        },
        {
          kind: "pair",
          aspect: "3 / 2",
          a: {
            src: "/work/premier-friends-club/table-v2.jpg",
            alt: "Premier Friends Club, the table, right now: games played, points banked, wins, derbies to come",
          },
          b: {
            src: "/work/premier-friends-club/standings.jpg",
            alt: "Premier Friends Club, the full standings, ranked on points with goal difference",
          },
          labelA: "The table, right now",
          labelB: "Full standings",
          caption:
            "Ranked on points exactly as the league ranks its own, with games played alongside, because one member plays eight more matches than everyone else. Results, table and fixtures all refresh on their own.",
        },
        {
          kind: "full",
          aspect: "2 / 1",
          image: {
            src: "/work/premier-friends-club/roster.jpg",
            alt: "Premier Friends Club, the roster: nine members, eight clubs, thirty-nine games played",
          },
          caption:
            "The Roster, nine friends, eight clubs, one table. Win three, draw one, lose nothing but face.",
        },
      ],
    },
  },
  
  {
    slug: "carman-os",
    num: "S03",
    tier: "systems",
    title: "Carman OS",
    client: "Self-initiated",
    year: "2026",
    category: "Creative System / AI Tooling",
    duration: "Ongoing",
    tags: ["AI Systems", "Creative Operations", "Product"],
    blurb:
      "A working operating system for creative practice: 72 prompts filed by the four phases every project moves through, from the first client email to the motion handoff, each routed to the model that handles it best.",
    oneLiner: "The method, made operational.",
    brief:
      "Most prompt collections are a folder of clever one-offs. Carman OS is the opposite: a method first, a library second. Every project moves through Define, Explore, Build, Refine, and each prompt is filed against the stage it serves, the model best suited to run it, and the prompt that should come next.",
    process: [
      {
        label: "The four phases",
        body: "Define, Explore, Build, Refine, with ten shelves underneath: synthesis, ideation, execution, image, video, motion, critique, and the client, voice and portfolio work that happens any time. A Start here index finds the prompt by what just happened.",
      },
      {
        label: "Right tool, right job",
        body: "Thinking routes to ChatGPT, building to Claude, research to Gemini, visualizing to Higgsfield. Image and video prompts are written in a chat model and pasted into the Higgsfield model they name.",
      },
      {
        label: "Built to be plugged in",
        body: "Set the project once, client, audience, goal, constraints and brand voice, and every prompt you copy carries it. Pasted material sits in labeled blocks at the top and the task comes last, the one format that works across all three models.",
      },
    ],
    services: ["Creative systems", "AI tooling", "Product design", "Front-end"],
    palette: ["#0e1b2c", "#152740", "#f4c95d", "#e6eef6"],
    display: "CARMAN OS",
    cover: "/work/carman-os/cover-v3.jpg",
    coverAspect: "4 / 3",
    gallery: [],
    externalUrl: "https://carmanos.netlify.app/",
    caseStudy: {
      overview: [
        { label: "Project", value: "Self-initiated" },
        { label: "Role", value: "Concept, method, direction" },
        { label: "Year", value: "2026" },
        { label: "Scope", value: "Creative method, prompt library, web app" },
        { label: "Library", value: "72 prompts on 10 shelves" },
      ],
      challenge:
        "Teams adopt AI one clever prompt at a time. What they end up with is a folder of tricks nobody else can use, no shared idea of when a prompt applies, no agreement on which model to point it at, and no way to tell a genuinely useful one from a novelty. The knowledge stays trapped with whoever wrote it.",
      mandate:
        "Turn a personal way of working into something structured enough to hand to someone else: a method that says where you are in a project, and a library filed against it.",
      context:
        "Built on my own time, out of my own practice. The first version held the 24 prompts I reached for most. The second, in November 2026, audited those against the model makers' own prompting guides and recent research on AI ideation, then grew the library to cover a whole project, including video and motion graphics.",
      role: [
        "Defined the four-phase model and the ten shelves the library is organized around",
        "Audited the original prompts against current prompting guidance and set the one format every prompt follows",
        "Directed the expansion to 72 prompts, including image, video and motion graphics",
        "Assigned each prompt to the model that handles it best, and said so on the card",
        "Directed the interface: saved project context, Start here, search, pins and preview",
      ],
      team: ["Self-initiated. Concept, method and direction by John Carman; prompts and interface built with Claude"],
      decisions: [
        {
          title: "A method, not a folder",
          body: "The four phases come first and the prompts hang off them. It means the library answers 'where am I in this project?' before it answers 'what should I type?', which is the question that actually determines whether a prompt helps. Start here goes one step further and answers 'what just happened?'",
        },
        {
          title: "Name the model on every card",
          body: "Thinking, building, research and visualizing go to different models because they genuinely differ. Putting the routing on the card removes the most common failure, a good prompt run somewhere it was never built for.",
        },
        {
          title: "Set the project once",
          body: "The client, audience, goal, constraints and brand voice are saved once and filled into every prompt you copy. Retyping context is where people cut corners, and a prompt without context is where generic output comes from.",
        },
        {
          title: "Prompts that push, not just produce",
          body: "A whole shelf exists to make the work harder. Push past the safe idea names the obvious versions and rules them out; Senior review ranks problems by severity and is meant to run in a fresh chat, because a model reviewing its own work tends to approve it. And because the models converge on the same ideas, a Draw button brings in randomness from outside.",
        },
      ],
      outcomes: [
        "72 prompts live across ten shelves, from synthesizing a client thread to motion graphics handoff",
        "A four-phase model and a Start here index that make the library teachable rather than personal",
        "One format for every prompt, with the project context filled in automatically",
        "In everyday use in my own practice; the case-study and portfolio prompts wrote parts of this site",
      ],
      reflection:
        "The useful part was never the prompts. It was being forced to name the phases and admit which model I actually reach for and why. Writing that down turned a set of habits into something I can hand to another designer, and the parts that were hardest to write down turned out to be the parts that were vaguest in my own head. The second version taught the same lesson at a larger scale: the prompts only got better once each one had to say when to use it and what to run next.",
      work: [
        {
          kind: "browser",
          image: {
            src: "/work/carman-os/home-v3.jpg",
            alt: "Carman OS, the four-phase method and model routing above the Start here index",
          },
          aspect: "1.618 / 1",
          url: "carmanos.netlify.app",
          caption:
            "The front page still leads with the method. Underneath it, Start here finds the right prompt by what just happened: a new project, a long client thread, a pile of content, a call.",
        },
        {
          kind: "full",
          aspect: "1.21 / 1",
          image: {
            src: "/work/carman-os/library-v3.jpg",
            alt: "Carman OS, fifteen situations in the Start here index above the Synthesize shelf, with a project set and three pinned prompts",
          },
          caption:
            "Fifteen situations, each pointing to the prompts to run in order. The rail groups the ten shelves under the four phases, and the project in the top bar is the context every copied prompt will carry.",
        },
        {
          kind: "full",
          aspect: "0.91 / 1",
          image: {
            src: "/work/carman-os/library-deep-v3.jpg",
            alt: "Carman OS, the Video and Motion shelves, with prompts routed from Claude or ChatGPT to Higgsfield",
          },
          caption:
            "Video and Motion are new in version two: scripts and shot lists, single and multi-shot prompts written for Higgsfield's models, then motion language, style frames, storyboards and kinetic type, through to After Effects expressions and a developer handoff spec.",
        },
        {
          kind: "full",
          aspect: "16 / 10",
          image: {
            src: "/work/carman-os/preview-v3.jpg",
            alt: "Carman OS, previewing the Client thread decoder with the project context already filled in",
          },
          caption:
            "Preview before you copy. The saved project fills in at the top, the highlighted brackets show where your material goes, and the task comes last, so the same prompt works in Claude, ChatGPT or Gemini.",
        },
      ],
    },
  },
  {
    slug: "mara",
    num: "S04",
    tier: "systems",
    title: "Mara",
    client: "Self-initiated",
    year: "2026",
    category: "Animated Explainer / Motion",
    tags: ["Motion", "AI Video", "Storytelling"],
    blurb:
      "A short animated explainer that follows one wave from a hurricane 1,100 miles offshore to the sand at Virginia Beach, and teaches the physics of the trip along the way.",
    oneLiner: "One wave, 1,100 miles, about two days.",
    brief:
      "Every wave that reaches Virginia Beach has already crossed an ocean. Mara gives one of them a name and follows her home: born in a hurricane, sorted out of the storm's jumble, carried past Bermuda and across the Gulf Stream, slowed by the shelf, and finally tripped by a sandbar. The science is real, and it is told as a story.",
    process: [
      {
        label: "A story first",
        body: "One wave with a name gives the viewer someone to follow. Each beat of her trip carries one idea: wind builds waves, longer waves pull ahead, the water turns in circles while the energy moves on, the shelf slows her, the sandbar breaks her.",
      },
      {
        label: "One look across every tool",
        body: "Stills and clips came from Firefly, Gemini and Higgsfield, and the narration from ElevenLabs. Every shot was held to one target, somewhere between realistic and animated, and the ones that drifted were directed again until the film read as one piece.",
      },
      {
        label: "Graphics that explain",
        body: "A map that counts her miles and hours, a tank that shows water turning in circles, a cross-section of the shelf, and a progress line from storm to beach. Each appears when the narration needs it and leaves when it doesn't.",
      },
    ],
    services: ["Concept & script", "Art direction", "AI image & video", "Motion graphics", "Edit & sound"],
    palette: ["#123b5a", "#2a9d8f", "#e8735a", "#f3e6cf"],
    display: "MARA",
    cover: "/work/mara/cover.jpg",
    coverAspect: "16 / 9",
    gallery: [],
    caseStudy: {
      overview: [
        { label: "Project", value: "Self-initiated" },
        { label: "Role", value: "Concept, direction, production" },
        { label: "Year", value: "2026" },
        { label: "Format", value: "Animated explainer, 1:29" },
        { label: "Tools", value: "Firefly, Gemini, Higgsfield, ElevenLabs, Claude" },
      ],
      challenge:
        "Explainers about the ocean tend to pick a lane: beautiful footage that teaches nothing, or diagrams nobody remembers. How a wave crosses an ocean is genuinely surprising, and it deserved both the clarity of a diagram and the pull of a story.",
      mandate:
        "Make a short film that a curious kid and a seasoned surfer would both watch to the end, accurate where it counts, and finished to the standard of the rest of the work here.",
      context:
        "Built on my own time as a portfolio piece, and as a test of a full AI-assisted production: script, generated footage, narration, motion graphics, grade and sound.",
      role: [
        "Defined the concept: one named wave, followed from the storm that made her to the beach where she ends",
        "Set the visual direction and held every shot to it, sending back the ones that drifted",
        "Directed the generated stills and clips in Firefly, Gemini and Higgsfield",
        "Produced the narration in ElevenLabs",
        "Directed the edit, grade, motion graphics and sound",
      ],
      team: ["Self-initiated. Concept and direction by John Carman; script, motion graphics, edit and sound built with Claude"],
      decisions: [
        {
          title: "Give the wave a name",
          body: "A named wave turns a physics lesson into a journey. Mara is introduced in the first ten seconds, frozen just before she breaks, and everything after that is how she got there.",
        },
        {
          title: "Somewhere between real and animated",
          body: "Fully realistic footage felt cold, and fully animated felt young. The film sits in between, and holding that line across three image and video tools was most of the work.",
        },
        {
          title: "Graphics only when they earn it",
          body: "Every overlay answers the question the narration has just raised, then gets out of the way. The progress line along the bottom is the only thing that stays, so you always know where she is.",
        },
        {
          title: "Real numbers, said plainly",
          body: "The distance, the travel time and the physics are real: a hurricane about 1,100 miles out, swells that travel faster the longer they are, and a wave that breaks when the water is barely deeper than she is tall.",
        },
      ],
      outcomes: [
        "A finished film, a minute and a half long, narrated, scored and captioned",
        "Five ideas from wave physics, each carried by a single scene",
        "A production approach I can reuse for the next explainers",
      ],
      reflection:
        "The look took three tries. It started hand-drawn, moved toward something closer to Pixar, and landed in between, because the realistic shots felt cold and the animated ones felt young. Once that line was set, the job was holding it. The map was redrawn and the opening storm regenerated late in the process because they had drifted toward cartoon. Most of the craft in an AI-assisted film turns out to be knowing which shot to send back.",
      work: [
        {
          kind: "video",
          src: "/work/mara/mara-film-v7.mp4",
          poster: "/work/mara/poster.jpg",
          alt: "Mara: The Long Way to Virginia Beach, the full animated film with narration",
          captions: "/work/mara/captions.vtt",
          caption: "The full film, with sound. Captions are in the player.",
        },
        {
          kind: "full",
          aspect: "16 / 9",
          image: {
            src: "/work/mara/crossing.jpg",
            alt: "A tilted map of the western Atlantic, with Mara's coral route running from a hurricane past Bermuda toward Virginia Beach",
          },
          caption:
            "The crossing. The map counts her miles and hours as she passes Bermuda and crosses the Gulf Stream.",
        },
        {
          kind: "full",
          aspect: "16 / 9",
          image: {
            src: "/work/mara/shelf.jpg",
            alt: "A cross-section of a wave rising as the seafloor climbs onto the continental shelf",
          },
          caption:
            "About sixty miles out, the seafloor rises onto the shelf. She slows down, her crests crowd closer, and she grows taller.",
        },
        {
          kind: "full",
          aspect: "16 / 9",
          image: {
            src: "/work/mara/break.jpg",
            alt: "A surfer riding the green face of a breaking wave",
          },
          caption:
            "A sandbar trips her. When the water is barely deeper than she is tall, she breaks.",
        },
      ],
    },
  },
  {
    slug: "visual-history",
    num: "S05",
    tier: "systems",
    title: "A Visual History of Graphic Design",
    client: "Self-initiated",
    year: "2026",
    category: "Animated Explainer / Motion",
    tags: ["Motion", "Typography", "Design History"],
    blurb:
      "A ninety-second animated history of graphic design, told through one vermilion mark that travels from a cave wall to a wall-sized screen.",
    oneLiner: "One mark, six eras.",
    brief:
      "How did a few marks become a language we all read? This short film answers with one vermilion mark that moves through six eras: a hand stencil in a cave, a seal, a piece of movable type, a full stop in the Gutenberg Bible, a pixel, a map pin. Each new technology changed who could do the work and how far it reached. The job stayed the same: help people see, and understand.",
    process: [
      {
        label: "Real artifacts",
        body: "Every era is shown through the thing itself: hand stencils at Cueva de las Manos, a proto-cuneiform tablet, the Diamond Sutra, Jikji, a page of the Gutenberg Bible, a Toulouse-Lautrec poster, a Du Bois chart. Museum and library scans sit on sets built to feel physical (torn paper, plaster, card, graph paper) under one warm grade and moving film grain.",
      },
      {
        label: "A film built as code",
        body: "The whole film is a single web page that can draw any frame on request, rendered frame by frame (all 2,700 of them) into a 1080p master. A change to a headline, a cut or one marker ring is a re-render, never a re-edit.",
      },
      {
        label: "The picture follows the voice",
        body: "The narration was recorded as five chapter passages so the pace holds from line to line. The animation is time-warped to that read, so every highlight, ring and cut lands on the word it belongs to.",
      },
    ],
    services: ["Concept & script", "Art direction", "Motion design", "Typography", "Voice & sound"],
    palette: ["#18344a", "#d75a42", "#ffe14d", "#f4efe6"],
    display: "VISUAL HISTORY",
    cover: "/work/visual-history/cover.jpg",
    coverAspect: "16 / 9",
    gallery: [],
    caseStudy: {
      overview: [
        { label: "Project", value: "Self-initiated" },
        { label: "Role", value: "Concept, direction, production" },
        { label: "Year", value: "2026" },
        { label: "Format", value: "Animated explainer, 1:30" },
        { label: "Tools", value: "Claude, Higgsfield, HTML & CSS" },
      ],
      challenge:
        "Design history usually gets told as a parade of famous names. The more useful story is quieter: one job, making information visible, repeatable and clear, handed from each technology to the next. That story had to fit in ninety seconds without turning into a slideshow.",
      mandate:
        "Make a short film that a design student and a client would both watch to the end, accurate on its dates and credits, and finished to the standard of the rest of the work here.",
      context:
        "Built on my own time as a studio piece, and as a test of a different way to produce motion: a film written as code, with every frame rendered by a browser and the voice and music generated to a brief.",
      role: [
        "Defined the idea: one mark, carried through six eras of graphic design",
        "Set the look, real artifacts on physical sets with one hero artifact per shot, and sent back anything that read as flat or vector",
        "Directed the narration, including a full re-record when the first read sounded assembled",
        "Directed the original music bed, the animation timing, the captions and the sound",
      ],
      team: ["Self-initiated. Concept and direction by John Carman; script, animation, edit and sound built with Claude"],
      decisions: [
        {
          title: "One mark carries the story",
          body: "A single vermilion sticker opens as the full stop of the title, then becomes a mark on a stenciled palm, a seal, a piece of type, the full stop after \"Fiat lux,\" a pixel and a map pin. It gives the eye one thing to follow across six eras, and it ends as the full stop of the Carman Creative mark.",
        },
        {
          title: "One artifact per shot",
          body: "An earlier cut crowded every frame with collage. The final version gives each shot one hero artifact, cuts hard between them, and holds each headline on screen long enough to read.",
        },
        {
          title: "Real texture over clean vector",
          body: "Anything that looked drawn by software went back. The device pathway near the end started as a loose orange vector line and became a black felt-tip stroke with real nib pressure and dry edges.",
        },
        {
          title: "Record the voice chapter by chapter",
          body: "The first narration was generated one line at a time, and it showed: repeated words, clipped endings and a pace that swung from line to line. The final read was recorded chapter by chapter, and the picture was re-timed to it word by word.",
        },
      ],
      outcomes: [
        "A finished film, a minute and a half long, narrated, scored and captioned",
        "Six eras of graphic design, each shown through real artifacts from museum and library collections",
        "A code-built production method I can reuse for the next explainer",
      ],
      reflection:
        "The hardest part was restraint. The first versions tried to show everything at once, and every pass since took something out: fewer objects in a shot, fewer words on screen, one annotation at a time. The narration taught the same lesson from the other side. Generated line by line, it sounded assembled. Read as whole chapters, it finally sounded like one person telling one story.",
      work: [
        {
          kind: "video",
          src: "/work/visual-history/visual-history-film-v1.mp4",
          poster: "/work/visual-history/poster.jpg",
          alt: "A Visual History of Graphic Design, the full animated film with narration and music",
          captions: "/work/visual-history/captions.vtt",
          caption: "The full film, with sound. Captions are in the player.",
        },
        {
          kind: "full",
          aspect: "16 / 9",
          image: {
            src: "/work/visual-history/inventions.jpg",
            alt: "Four early writing artifacts on a navy plate: a Mesopotamian tablet, an Egyptian stela, a Chinese oracle bone and a page of the Dresden Codex",
          },
          caption:
            "Writing was invented more than once. Mesopotamia, Egypt, China and Mesoamerica each arrived at it independently.",
        },
        {
          kind: "full",
          aspect: "16 / 9",
          image: {
            src: "/work/visual-history/gutenberg.jpg",
            alt: "A page of the Gutenberg Bible on a card desk, beside the year c. 1450 and Jost Amman's woodcut of a print shop",
          },
          caption:
            "Mainz, around 1450. Gutenberg's press helped turn printing into an industry, and the mark becomes the full stop after \"Fiat lux,\" repeated on every copy.",
        },
        {
          kind: "pair",
          aspect: "16 / 9",
          labelA: "1984 – 85",
          a: {
            src: "/work/visual-history/desktop.jpg",
            alt: "A halftoned Macintosh on graph paper beside the labels Personal computers, PostScript and Layout software",
          },
          labelB: "2010s",
          b: {
            src: "/work/visual-history/responsive.jpg",
            alt: "A laptop, tablet, phone and watch, each giving the mark a different job: a chart bar, a play button, a map pin and a progress ring",
          },
          caption:
            "Personal computers put typesetting on the desktop. A generation later, the same mark has to work from a watch to a wall-sized screen.",
        },
      ],
      credits: {
        note: "Eighteen of the twenty-two images and textures are public domain, CC0, \"no known restrictions\" or openly licensed. The other four are modern works shown as short, credited excerpts for commentary. Crops, grading, cut-outs and halftones were made for the film.",
        items: [
          { work: "Cueva de las Manos, Santa Cruz, Argentina", source: "Photo: Maclemo, Wikimedia Commons", href: "https://commons.wikimedia.org/wiki/File:Cuevamanos1.JPG", license: "Public domain" },
          { work: "Proto-cuneiform tablet with seal impressions, c. 3100 – 2900 BCE", source: "The Met", href: "https://www.metmuseum.org/art/collection/search/329081", license: "Open Access, CC0" },
          { work: "Stela of a Woman Named Niseret, c. 3050 BCE", source: "The Met", href: "https://www.metmuseum.org/art/collection/search/547441", license: "Open Access, CC0" },
          { work: "Shang dynasty oracle bone, Couling-Chalfant collection", source: "Wikimedia Commons", href: "https://commons.wikimedia.org/wiki/File:Oracle_bone_from_the_Couling-Chalfant_collection.jpg", license: "CC0" },
          { work: "Dresden Codex, page 2 (detail)", source: "Scan: Adamt, Wikimedia Commons", href: "https://commons.wikimedia.org/wiki/File:Dresden_codex,_page_2_cropped.jpg", license: "CC0" },
          { work: "Cylinder seal and modern impression: hunting scene, Akkadian, c. 2250 – 2150 BCE", source: "The Met", href: "https://www.metmuseum.org/art/collection/search/329090", license: "Open Access, CC0" },
          { work: "The Diamond Sutra, 868 CE, frontispiece (Or.8210/P.2)", source: "British Library, via Wikimedia Commons", href: "https://commons.wikimedia.org/wiki/File:Diamond_Sutra_of_868_AD_-_The_Diamond_Sutra_(868),_frontispiece_and_text_-_BL_Or._8210-P.2.jpg", license: "CC0" },
          { work: "Wang Zhen's revolving typecase, 1313", source: "Wikimedia Commons", href: "https://commons.wikimedia.org/wiki/File:Chinese_movable_type_1313-ce.png", license: "Public domain" },
          { work: "Jikji, 1377", source: "Wikimedia Commons", href: "https://commons.wikimedia.org/wiki/File:Jikji_pages.jpg", license: "Public domain" },
          { work: "Jost Amman, The Printer (woodcut), 1568", source: "Wikimedia Commons", href: "https://commons.wikimedia.org/wiki/File:Buchdrucker-1568.png", license: "Public domain" },
          { work: "Gutenberg Bible (B42), Genesis, c. 1455", source: "Scan: Jossi, Wikimedia Commons", href: "https://commons.wikimedia.org/wiki/File:Gutenberg_Bible_B42_Genesis_cropped.jpg", license: "Public domain" },
          { work: "A Scene in Shantytown, New York, The Daily Graphic, 1880", source: "Wikimedia Commons", href: "https://commons.wikimedia.org/wiki/File:A_Scene_in_Shantytown,_New_York_(1880).png", license: "Public domain" },
          { work: "Henri de Toulouse-Lautrec, Moulin Rouge: La Goulue, 1891", source: "The Met", href: "https://www.metmuseum.org/art/collection/search/333990", license: "Open Access, CC0" },
          { work: "W.E.B. Du Bois and Atlanta University students, City and rural population. 1890. (1900)", source: "Library of Congress", href: "https://www.loc.gov/item/2013650430/", license: "No known restrictions on publication" },
          { work: "Macintosh 128K, 1984", source: "Photo: Sailko, Wikimedia Commons", href: "https://commons.wikimedia.org/wiki/File:Computer_macintosh_128k,_1984_(all_about_Apple_onlus).jpg", license: "CC BY 3.0, cut out and toned" },
          { work: "Kraft paper texture", source: "Coyau, Wikimedia Commons", href: "https://commons.wikimedia.org/wiki/File:Kraft_tileable_1024x1024.png", license: "Public domain" },
          { work: "Josef Müller-Brockmann, der Film, Kunstgewerbemuseum Zürich, 1960", source: "Scan: MoMA, via Wikimedia Commons", href: "https://commons.wikimedia.org/wiki/File:Josef_M%C3%BCller-Brockmann_der_Film.jpg", license: "© the designer's estate, credited excerpt" },
          { work: "Otto Neurath and Gerd Arntz (Gesellschafts- und Wirtschaftsmuseum in Wien), \"Kraftwagenbestand der Erde,\" Gesellschaft und Wirtschaft, 1930", source: "David Rumsey Map Collection, Stanford Libraries", href: "https://www.davidrumsey.com/luna/servlet/detail/RUMSEY~8~1~325202~90094156", license: "Scan CC BY-NC-SA 3.0, credited excerpt" },
          { work: "Tokyo 1964 Olympic programs with sport pictograms (Yoshiro Yamashita, art director Masaru Katsumie)", source: "Photo: Tomaz Silva/Agência Brasil, via Wikimedia Commons", href: "https://commons.wikimedia.org/wiki/File:Tokyo_1964_(olympiic_pictograms)_(cropped).jpg", license: "Photo CC BY 2.0; pictograms © IOC, cropped" },
          { work: "Tim Berners-Lee, WorldWideWeb browser-editor on NeXT, CERN, 1990 – 91", source: "info.cern.ch", href: "http://info.cern.ch/NextBrowser.html", license: "© CERN, credited" },
          { work: "Worn wooden table (desk surface)", source: "Poly Haven", href: "https://polyhaven.com/a/wood_table_worn", license: "CC0" },
          { work: "Plastered wall (wall surfaces)", source: "Poly Haven", href: "https://polyhaven.com/a/plastered_wall", license: "CC0" },
        ],
      },
    },
  },
  {
    slug: "field-day",
    num: "S06",
    tier: "systems",
    title: "Field Day",
    client: "Self-initiated",
    year: "2026",
    category: "Product / Web App",
    tags: ["Product", "Web App", "Data"],
    blurb:
      "A tournament finder for golfers around Virginia Beach and Hampton Roads: every upcoming event on one calendar, each one sourced, with a way to send it to your group and enter with the organizer.",
    oneLiner: "Every local tournament, on one calendar.",
    brief:
      "Local golf tournaments live on course calendars, organizer sites and charity pages, and most golfers hear about them too late. Field Day gathers them into one calendar for Hampton Roads, says plainly what each one costs and how you enter, and hands you to the organizer to register. Where a fact isn't posted, the site says so instead of guessing.",
    process: [
      {
        label: "One honest catalog",
        body: "Every tournament and course carries its source link and the date it was last checked. A format, fee or sign-up date the organizer hasn't posted reads 'not posted', and listings drop off the day after they're played.",
      },
      {
        label: "Built around the foursome",
        body: "Most golfers enter as a group, so search starts with how you'll enter: foursome, pair or single, then format, kind of event and who it's for, each with a live count. A plan can go to the rest of the group before anyone signs up.",
      },
      {
        label: "See the course first",
        body: "Course pages open on a public aerial photo and play a short flyover on request, with a tracer that draws every hole in order where the hole data has been checked. Tee times hand off to each course's own booking page.",
      },
    ],
    services: ["Product design", "Research", "Front-end", "Data"],
    palette: ["#0a4230", "#f6f3ec", "#dcb22e", "#0f1d18"],
    display: "FIELD DAY",
    cover: "/work/field-day/cover.jpg",
    coverAspect: "4 / 3",
    gallery: [],
    externalUrl: "https://field-day-golf.netlify.app/",
    caseStudy: {
      overview: [
        { label: "Project", value: "Self-initiated" },
        { label: "Role", value: "Concept, product, direction" },
        { label: "Year", value: "2026" },
        { label: "Scope", value: "Product, research, web app" },
        { label: "Catalog", value: "40 tournaments, 28 courses at launch" },
      ],
      challenge:
        "More public golf tournaments happen around Hampton Roads than any one golfer hears about. They're posted on course calendars, organizer sites and charity pages, often without the format or the fee, and a player trying to put a foursome together usually finds out after entries close.",
      mandate:
        "Build something a local golfer would actually use: one calendar of real events, searchable the way people really enter, that never claims more than its sources do.",
      context:
        "Built on my own time in December 2026 as a working product, not a concept. Every listing was researched from the organizer's or the course's own page, and there is no demo content. There is no backend beyond a form inbox: plans and saved courses stay in the visitor's browser, and an organizer's submission arrives by email and waits for review before anything is published.",
      role: [
        "Defined the product: who it serves, what a listing must show and what it must never claim",
        "Set the data rules: a source and a checked date on every event and course, and 'not posted' in place of a guess",
        "Directed the search around how golfers actually enter, foursome first",
        "Art-directed the clubhouse look: deep green, paper and brass, with a serif for names and dates",
        "Directed the course flyovers and hole tracer, and the rules for when each may appear",
      ],
      team: ["Self-initiated. Concept, product decisions and direction by John Carman; research, data and interface built with Claude"],
      decisions: [
        {
          title: "Say 'not posted' out loud",
          body: "When an organizer hasn't posted the format, fee or sign-up date, the listing says so. A guess would make the catalog look fuller and make it less useful: the golfer who shows up to a scramble that turns out to be stroke play stops trusting every other listing. At launch only one event had posted foursome entry, and the Foursomes search shows exactly one.",
        },
        {
          title: "Hand off, never pretend",
          body: "Field Day takes no entries and no payments. Register opens the organizer's page and Book opens the course's own tee sheet, and neither marks you as registered or booked. The money and the confirmation stay with the people who run the event.",
        },
        {
          title: "Search the way groups enter",
          body: "The home search opens on a 'Looking for' menu built from the catalog itself: foursomes, pairs and singles; scramble, best ball, stroke and match play; charity outings, VSGA and USGA events, Hampton Roads Golf Series stops; juniors, seniors, women and parent-child events. Each choice shows how many events it finds, so an empty result is never a surprise.",
        },
        {
          title: "Show the course, honestly labeled",
          body: "A course page leads with a public USGS aerial photo. Pressing Watch flyover plays a short camera move over Google's live 3D imagery, and on 13 courses a tracer draws every hole in order. Nothing from Google is captured or stored, and an aerial photo is never called a drone flyover.",
        },
      ],
      outcomes: [
        "Live with 40 upcoming tournaments from 11 organizers at launch, each sourced and dated",
        "28 courses profiled; 15 take tee times online through their own booking pages",
        "Flyovers on 18 courses and a hole tracer on 13",
        "Working forms for listing a tournament and for organizer inquiries, with email alerts and review before anything goes live",
      ],
      reflection:
        "The hard part wasn't the flyovers. It was holding the line on what the site doesn't know. Every empty field was a temptation to fill in something plausible, and every time, the honest version turned out to be more useful, because 'not posted' tells the golfer exactly what to ask the organizer. The search taught the same thing: the filters worth having were the ones that match how people actually play, and a count beside each one keeps the catalog honest about how much it holds.",
      work: [
        {
          kind: "browser",
          image: {
            src: "/work/field-day/home.jpg",
            alt: "Field Day home page, the headline over a misty fairway and the tournament search with Looking for, When and Near menus",
          },
          aspect: "1.618 / 1",
          url: "field-day-golf.netlify.app",
          caption:
            "The home page leads with the search. 'Looking for' is a menu, not a text box, built from the catalog itself, with a count beside every choice.",
        },
        {
          kind: "full",
          aspect: "1.21 / 1",
          image: {
            src: "/work/field-day/tournaments.jpg",
            alt: "Field Day tournaments page, filters on the left and upcoming events grouped by month, with format, entry, fee and sign-up date on each row",
          },
          caption:
            "Every upcoming tournament, grouped by month. Format, entry, fee and sign-up date sit in the same place on every row, and say 'not posted' when the organizer hasn't.",
        },
        {
          kind: "full",
          aspect: "1.108 / 1",
          image: {
            src: "/work/field-day/course.jpg",
            alt: "Heron Ridge Golf Club course page, the course facts above a USGS aerial photo with Watch flyover and Trace all 18 holes buttons",
          },
          caption:
            "Course pages open on a USGS aerial photo. The flyover and the hole tracer run on Google's live 3D imagery, and only when asked.",
        },
        {
          kind: "full",
          aspect: "16 / 10",
          image: {
            src: "/work/field-day/phones.jpg",
            alt: "Three Field Day phone screens: the home search, results filtered to foursomes, and a charity tournament page with Register with organizer pinned to the bottom",
          },
          caption:
            "On a phone, the search stacks into one column, filters move into a sheet, and the event page keeps Register with organizer within reach.",
        },
        {
          kind: "full",
          aspect: "16 / 10",
          image: {
            src: "/work/field-day/teetimes.jpg",
            alt: "Field Day tee times page, a day picker and the courses that book online, nearest first",
          },
          caption:
            "Tee times: pick a day and the course, and its own tee sheet opens, right on the page where the course allows it and on its site where it doesn't.",
        },
      ],
    },
  },
  {
    slug: "pirate-coast",
    num: "S07",
    tier: "systems",
    title: "The Pirate Coast",
    client: "Self-initiated",
    year: "2026",
    category: "Scroll Film / Web",
    tags: ["Web", "Motion", "History"],
    blurb:
      "A one-page scroll film about the pirates of Hampton Roads and the Outer Banks, 1700 to 1719: a museum hall, three paintings, and a continuous film through each that plays as you scroll.",
    oneLiner: "Three pictures. One coast.",
    brief:
      "The pirates who worked the coast from Cape Henry to Ocracoke left little to look at: a few engravings, the court record and a channel still called Teach's Hole. The Pirate Coast tells their short run as a single scroll. It opens in a museum hall in front of a painting, flies into the canvas, and travels through three chapters of film, from Blackbeard's week of rum at Ocracoke to the fight that killed him and the hangings at Williamsburg, then pulls back out into the same hall, now in ruins.",
    process: [
      {
        label: "Real pictures first",
        body: "Every chapter rests on a period picture. Peter Monamy's harbor scene, painted in Blackbeard's lifetime, hangs in the hall; J. L. G. Ferris's Capture of the Pirate, Blackbeard anchors the fight; Howard Pyle's Marooned closes the story. Each opens full size with its label, so the original is always one tap away from the film.",
      },
      {
        label: "One take per chapter",
        body: "Each chapter is a single camera move, generated with Kling 4.0 in Higgsfield from five or six keyframes: the paintings themselves, and new frames painted after Charles Ellms's 1837 engravings and Frank Schoonover's 1922 Blackbeard. The last frame of one chapter is the first of the next, so the film never cuts.",
      },
      {
        label: "The scroll sets the pace",
        body: "Scrolling scrubs every frame, forward and back. The words come and go on the film's own timeline, the sound moves from calm to storm to night, and phones and tablets get their own layouts.",
      },
    ],
    services: ["Concept & story", "Picture research", "Art direction", "Film direction", "Copy"],
    palette: ["#0f0b08", "#c8a823", "#38473c", "#fbf8ee"],
    display: "PIRATE COAST",
    cover: "/work/pirate-coast/cover.jpg",
    coverAspect: "4 / 3",
    gallery: [],
    externalUrl: "https://pirate-coast.netlify.app/",
    caseStudy: {
      overview: [
        { label: "Project", value: "Self-initiated" },
        { label: "Role", value: "Concept, story, direction" },
        { label: "Year", value: "2026" },
        { label: "Format", value: "Scroll film, one page" },
        { label: "Tools", value: "Claude, Higgsfield, three.js" },
      ],
      challenge:
        "Pirate history on this coast usually arrives as a list of dates or a costume. The story itself is short and vivid: about two years of Blackbeard, one fight in an inlet, a head on a pole, and a shoreline that went on wrecking ships for centuries. It had to be told in about a minute of film, with pictures true to the period and nothing that read as a theme park.",
      mandate:
        "Make a piece a reader would scroll to the end: accurate on its dates and names, built from real paintings and engravings wherever they exist, and honest about where the film paints what no one painted.",
      context:
        "Built on my own time in December 2026 as a studio piece. It started from uberdesigner's build kit for a scroll film of Thomas Cole's The Course of Empire, which supplies the 3D museum hall, the scroll engine and three ambient sound beds. Everything the reader follows is new: the story, the words, the picture research, every keyframe and all three chapter films.",
      role: [
        "Defined the idea: the coast's pirate years told in three pictures, from high tide at Ocracoke to the empty shore",
        "Set the voice: short, plain and a little salty, with the facts underneath taken from the record",
        "Chose the pictures: public-domain paintings and engravings with the warm, painted look of the hall",
        "Directed the rebuild of all three chapters as continuous journeys when the first cut felt static",
      ],
      team: ["Self-initiated. Concept and direction by John Carman; copy, picture research, keyframes and films built with Claude and Higgsfield. The 3D hall, scroll engine and ambient sound come from uberdesigner's Course of Empire build kit"],
      decisions: [
        {
          title: "Paint only what no one painted",
          body: "Wherever a period picture exists, the film uses it: the Monamy in the hall, the Ferris in the fight, Bradford's wreck off the Banks, the Pyle on the sandbar. New frames were painted only for moments nobody recorded, like the week of rum or the gallows at Williamsburg, and each is credited to the engraving it was painted after.",
        },
        {
          title: "One journey, no cuts",
          body: "The first version drifted across a single painting per chapter, and it felt static. The final films are one continuous camera move per chapter, chained end to start, so the reader travels from the hall to the sandbar and back without a cut.",
        },
        {
          title: "The original is never hidden",
          body: "The painting card and the chapter rail open each chapter's canvas with its label, two paragraphs of history and a note that the journey is an interpretation of it. A film this free with its sources owes the reader the way back to them.",
        },
        {
          title: "Salt in the voice, not in the facts",
          body: "The words are short and a little piratey (\"Not one of 'em is watching the sea.\"), but what they say comes from the record: Maynard's count of five shot and twenty cuts, thirteen of the crew hanged at Williamsburg, Israel Hands turning King's evidence and walking free.",
        },
      ],
      outcomes: [
        "A live one-page film, about a minute long, in three chapters with sound and its own phone and tablet layouts",
        "Every original canvas on the site is public domain and opens full size with its label",
        "A method I can reuse: keyframes taken from period pictures, chained into continuous takes and driven by the scroll",
      ],
      reflection:
        "The first version was faithful and a little static: it drifted across one painting per chapter and asked the reader to admire it. What fixed it wasn't more pictures. It was movement with a direction, each chapter a journey that starts where the last one ended and goes somewhere. The research mattered as much as the film. The strongest moments are the ones where a real picture exists, and the painted frames work because they only fill the gaps between them.",
      work: [
        {
          kind: "video",
          src: "/work/pirate-coast/pirate-coast-film-v1.mp4",
          poster: "/work/pirate-coast/poster.jpg",
          alt: "The Pirate Coast, a recording of the whole scroll: the museum hall, the dive into the painting, three chapters of film and the way back out",
          caption: "The whole scroll, with the site's own sound. On the site, the reader's scroll drives every frame.",
        },
        {
          kind: "full",
          aspect: "1.778 / 1",
          image: {
            src: "/work/pirate-coast/ch1.jpg",
            alt: "Chapter I: Blackbeard on the deck of his sloop at Ocracoke, under the title High tide at Ocracoke, with the painting card and the chapter rail",
          },
          caption:
            "Chapter I, high tide at Ocracoke. Blackbeard's deck is a new frame painted after Schoonover's 1922 Blackbeard, and the painting card and chapter rail follow the film.",
        },
        {
          kind: "full",
          aspect: "1.718 / 1",
          image: {
            src: "/work/pirate-coast/keyframes-ch2.jpg",
            alt: "Four keyframes for chapter II: a painted dawn over Ocracoke Inlet, the Ferris painting of the fight, and two frames repainted from Ellms's engravings of the duel and the head on the bowsprit",
          },
          caption:
            "Chapter II's keyframes, in order: a painted dawn over Ocracoke Inlet, Ferris's fight, and two frames repainted from Ellms's 1837 engravings. The take opens on the smoke that ends chapter I and closes on the haze that opens chapter III.",
        },
        {
          kind: "full",
          aspect: "1.778 / 1",
          image: {
            src: "/work/pirate-coast/fight.jpg",
            alt: "Chapter II: Blackbeard and Lieutenant Maynard fighting on deck, under the title Five shot, twenty cuts",
          },
          caption: "Five shot, twenty cuts: the duel on deck, with Maynard's own count over it.",
        },
        {
          kind: "pair",
          aspect: "1.778 / 1",
          labelA: "Chapter III",
          a: {
            src: "/work/pirate-coast/graveyard.jpg",
            alt: "Chapter III: William Bradford's painting of a ship wrecked in heavy surf, under the title The Graveyard of the Atlantic",
          },
          labelB: "The way out",
          b: {
            src: "/work/pirate-coast/finale.jpg",
            alt: "The museum hall in ruins, Howard Pyle's Marooned in the frame, under the line Every pirate swears he'll die in his bed",
          },
          caption:
            "Bradford's wreck stands in for the Graveyard of the Atlantic. At the end the camera pulls back out of the Pyle into the hall, now in ruins.",
        },
        {
          kind: "full",
          aspect: "1.778 / 1",
          image: {
            src: "/work/pirate-coast/overlay.jpg",
            alt: "The painting overlay for chapter II: the Ferris canvas full size, its label, two paragraphs of history and a note that the film is an interpretation",
          },
          caption:
            "Each chapter's original opens from the card or the rail, with its label, the history and a note that the film is an interpretation of it.",
        },
        {
          kind: "full",
          aspect: "1.6 / 1",
          image: {
            src: "/work/pirate-coast/phones.jpg",
            alt: "Three phone screens of The Pirate Coast: the museum hall, a chapter of the film and the painting overlay",
          },
          caption: "On a phone, the hall, the film and the overlay each get a layout of their own.",
        },
      ],
      credits: {
        note: "The paintings and engravings are public domain; Schoonover's 1922 plates are public domain in the US. In the films, the engravings and Schoonover's Blackbeard are repainted in oil as new keyframes, credited here to the originals.",
        items: [
          { work: "Peter Monamy, Harbor Scene: An English Ship with Sails Loosened Firing a Gun, before 1749", source: "The Met", href: "https://www.metmuseum.org/art/collection/search/437103", license: "Open Access, CC0" },
          { work: "J. L. G. Ferris, The Capture of the Pirate, Blackbeard, 1718, painted 1920", source: "Wikimedia Commons", href: "https://commons.wikimedia.org/wiki/File:Capture-of-Blackbeard.jpg", license: "Public domain" },
          { work: "Howard Pyle, Marooned, 1909", source: "Delaware Art Museum", href: "https://emuseum.delart.org/objects/7914/marooned", license: "Public domain" },
          { work: "William Bradford, Shipwreck off Nantucket, ca. 1860 – 61", source: "The Met", href: "https://www.metmuseum.org/art/collection/search/10209", license: "Open Access, CC0" },
          { work: "Charles Ellms, The Pirates Own Book, 1837: Black Beard and Vane carousing; Death of Black Beard; Black Beard's head on the bowsprit; Captain Kidd hanging in chains", source: "Project Gutenberg", href: "https://www.gutenberg.org/ebooks/12216", license: "Public domain, repainted as keyframes" },
          { work: "Frank Schoonover, cover for Ralph D. Paine, Blackbeard: Buccaneer, 1922", source: "Project Gutenberg", href: "https://www.gutenberg.org/ebooks/25472", license: "Public domain in the US, repainted as a keyframe" },
        ],
      },
    },
  },
];

/**
 * Site-facing lookup: drafts are invisible here, so a held-back project can't
 * be reached by typing its URL even though its data still lives in this file.
 */
export function getProject(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug && !p.draft);
}

export function tierOf(p: Project): ProjectTier {
  return p.tier ?? "independent";
}

/** Everything cleared to appear on the site — drafts stay in the file only. */
export const PUBLISHED_PROJECTS = PROJECTS.filter((p) => !p.draft);

export function projectsByTier(tier: ProjectTier): Project[] {
  return PUBLISHED_PROJECTS.filter((p) => tierOf(p) === tier);
}

/** File order, which is L01 to L04. A sort once hoisted CQAP to the front,
 *  but `getAdjacentProjects` reads `projectsByTier` (file order), so the
 *  cards and the prev/next links disagreed and the numbers rendered L04,
 *  L01, L02, L03. One order, defined in one place. */
export const LEADERSHIP_PROJECTS = projectsByTier("leadership");
export const INDEPENDENT_PROJECTS = projectsByTier("independent");
export const SYSTEMS_PROJECTS = projectsByTier("systems");
export const SECONDARY_PROJECTS = projectsByTier("secondary");

/**
 * Prev/next stay within the project's own tier so a leadership case study
 * doesn't hand off to a coffee brand and vice-versa.
 */
export function getAdjacentProjects(slug: string): {
  prev: Project | null;
  next: Project | null;
} {
  const project = getProject(slug);
  if (!project) return { prev: null, next: null };
  const list = projectsByTier(tierOf(project));
  const i = list.findIndex((p) => p.slug === slug);
  if (i === -1 || list.length < 2) return { prev: null, next: null };
  return {
    prev: list[(i - 1 + list.length) % list.length],
    next: list[(i + 1) % list.length],
  };
}
