/** Original public-facing editorial content for the fictional APEX studio. */
export const serviceEditorial: Record<string, {
  short: string;
  overview: string;
  benefitDetails: string[];
  faqs: [string, string][];
}> = {
  "svc-tint": {
    short: "A quieter view of the road, with glass coverage and film shade chosen together.",
    overview: "A good tint installation starts with the cabin: where the sun lands, how the vehicle is used, and which glass needs attention. In this fictional studio, film selection comes before a careful cut, clean preparation, and an edge-by-edge inspection.",
    benefitDetails: [
      "Film options are compared around cabin comfort and the glare you notice on everyday drives.",
      "UV-filtering film adds a protective layer at the glass; the specification depends on the film selected.",
      "A consistent shade across the planned coverage gives the vehicle a considered profile without promising the darkest possible finish.",
    ],
    faqs: [
      ["Does darker film always mean a cooler cabin?", "Shade and heat rejection describe different properties. The fictional consultation compares film specifications and visibility alongside appearance, rather than choosing on darkness alone."],
      ["Which windows are included?", "The Signature package lists side and rear glass. Complete Cabin introduces windshield and sunroof options. The final coverage would be written into the quote after reviewing the vehicle and the suitability of each glass area."],
      ["What happens after the film is installed?", "The studio checks edges and visible contamination, then explains the selected film’s curing and cleaning guidance. Drying time varies with the film and conditions, so this demo does not promise a universal roll-down time."],
    ],
  },
  "svc-detail": {
    short: "Road film outside. Daily life inside. A measured reset for both.",
    overview: "The seams around a seat, the lower door panels, the wheel faces: the small places tell the story. Detailing works through those areas with cleaning methods selected for the material, then turns to paint, glass, and trim for a finish that feels cared for rather than coated in shine.",
    benefitDetails: [
      "Seats, touchpoints, seams, and carpets receive attention according to their material and condition.",
      "Washing and decontamination address the contamination on the surface before a protection step is considered.",
      "Trim and interior surfaces are finished with their intended texture in mind, avoiding an indiscriminate high-gloss look.",
    ],
    faqs: [
      ["How do Studio Reset and Reserve Detail differ?", "Studio Reset combines interior and exterior detailing with glass and trim care. Reserve Detail adds deeper material care, paint decontamination, and a protection finish. Vehicle condition determines the scope within those starting descriptions."],
      ["Will detailing remove scratches?", "Cleaning can reveal the paint beneath road film, but it does not erase scratches in the finish. Defect reduction belongs to a separate paint-correction assessment; this demo keeps that work distinct from a detail."],
      ["Can I flag pet hair or a particular stain?", "Yes. Choose the relevant optional service or describe the area in the estimate notes. Sample photos can show where the concern sits. Embedded hair and stains need inspection before the studio can set expectations."],
    ],
  },
  "svc-ceramic": {
    short: "The gloss comes from the preparation. The coating helps you look after it.",
    overview: "A coating should preserve a finish worth seeing. The APEX demonstration pairs preparation and refinement with a selected coating, then considers the cure and the care that follow. The aim is a surface that sheds water more readily and rewards a thoughtful wash routine.",
    benefitDetails: [
      "A prepared, coated surface encourages water to bead and release; regular cleaning still matters.",
      "Refinement before application improves reflection clarity instead of asking the coating to hide defects.",
      "Care guidance explains washing and contamination removal so the finish stays easier to maintain.",
    ],
    faqs: [
      ["Does a ceramic coating replace paint correction?", "No. A coating follows surface preparation; it is not a repair for swirls or scratches. The fictional inspection decides whether the included refinement is suitable or whether correction needs its own scope."],
      ["What changes between the two coating packages?", "3-Year Studio lists one-step refinement, paint coating, and a care review. 5-Year Reserve lists multi-stage preparation, paint and wheel-face coverage, and an annual inspection. These are illustrative package names and descriptions, not a product warranty."],
      ["Is a coated vehicle maintenance-free?", "No. Road film, mineral deposits, and contamination still need appropriate cleaning. The handover would cover the selected coating’s cure guidance and a wash routine; coating does not make paint immune to chips or careless washing."],
    ],
  },
  "svc-ppf": {
    short: "Clear protection for the leading edges, low panels, and miles ahead.",
    overview: "Film coverage begins with a map of the vehicle’s exposed surfaces. Front panels, mirrors, and rocker areas face different wear, and each curve affects the installation. APEX presents coverage options around those details, with seam placement and practical edge treatment included in the discussion.",
    benefitDetails: [
      "Coverage can focus on surfaces exposed to road debris, with the limits of the chosen film explained.",
      "Selected film may soften the appearance of fine surface marks under appropriate conditions; deeper damage remains a different matter.",
      "Panel geometry, access, and existing finish determine where an edge can be wrapped and where a visible termination is necessary.",
    ],
    faqs: [
      ["Why does film work require an inspection?", "Coverage area, panel shape, access, and the condition of the existing finish affect the installation. The studio needs to review those details before quoting; the demo deliberately leaves this service unpriced until that review."],
      ["How do Track Pack and Full Body compare?", "Track Pack lists the full front, mirrors, and rocker impact zones. Full Body extends the plan to complete painted surfaces. A final coverage map would identify the actual panels, edge treatments, and any exclusions."],
      ["Will every film edge be invisible?", "No installation should promise that. Wrapped edges are considered where practical, but seams or terminations may remain visible because of panel shape or access. Those choices belong in the coverage discussion before work begins."],
    ],
  },
  "svc-correction": {
    short: "Read the paint under light. Refine only as far as the finish allows.",
    overview: "Swirls, haze, and isolated marks do not all need the same response. The fictional correction process begins with inspection and a test section, then chooses a polishing approach around the paint’s condition. Clearer reflections matter; preserving the finish matters just as much.",
    benefitDetails: [
      "A test section establishes which visible defects can be reduced with a controlled polishing approach.",
      "Inspection lighting helps distinguish a sharper reflection from defects temporarily masked by residue.",
      "A refined surface can prepare the vehicle for a separately chosen protection plan, with remaining defects explained.",
    ],
    faqs: [
      ["Why is paint correction shown as a range?", "The level of correction depends on the paint, the defects, and the safe response found in a test section. The displayed range is illustrative; it is not a promise that every finish needs the same amount of work."],
      ["Will every scratch disappear?", "That is not the goal or the promise. Some marks are too deep to pursue through polishing, and previous repairs can change the approach. The assessment should identify defects that will remain before an approval is requested."],
      ["When is multi-stage work appropriate?", "Multi-stage correction may suit a finish that needs more than an enhancement pass. A test section helps establish whether the extra stages offer a worthwhile, appropriate improvement rather than simply more polishing."],
    ],
  },
  "svc-restore": {
    short: "Bring worn cabin surfaces back into balance, without erasing their character.",
    overview: "Restoration starts by separating dirt from wear. A tired bolster, a persistent stain, and dulled trim each need a different assessment. This fictional service considers cleaning, targeted restoration, and preservation around the original material, with a clear account of what can and cannot be improved.",
    benefitDetails: [
      "Leather condition is assessed before selecting cleaning and care, with existing wear recorded rather than hidden by a temporary sheen.",
      "Stain and odor concerns are traced to the affected area so expectations reflect the source and material.",
      "Trim receives a targeted plan that respects texture and age instead of applying one finish throughout the cabin.",
    ],
    faqs: [
      ["How is restoration different from an interior detail?", "A detail focuses on cleaning and presentation. Restoration considers specific wear, staining, and material deterioration that cleaning alone may not resolve. The inspection determines which concerns fit a targeted restoration plan."],
      ["Can every worn surface be restored?", "No. Tears, missing material, delamination, or deep damage may need specialist repair or replacement beyond this service. The fictional assessment sets those limits before any scope is agreed."],
      ["What should I include with a restoration request?", "Describe the affected surface, how the issue developed, and any earlier cleaning or repairs. A close view and a wider cabin photo help show context. Use sample images and fictional notes in this demonstration."],
    ],
  },
};

export const galleryCaptions: Record<string, string> = {
  "gal-tint": "Fictional Orion Vale sedan — ceramic window tint refines the side-glass shade and rear profile.",
  "gal-tint-suv": "Fictional Northstar Ridge SUV — ceramic tint brings a consistent shade to the cabin glass.",
  "gal-interior": "Fictional Northstar Ridge SUV — an interior detail resets seat surfaces, carpets, and cabin touchpoints.",
  "gal-interior-sedan": "Fictional Aster Vale sedan — interior detailing lifts daily-use buildup from seats and trim.",
  "gal-exterior": "Fictional Orion Vale sedan in silver — exterior decontamination and finish care sharpen the reflections.",
  "gal-exterior-crossover": "Fictional Aster Crest crossover — exterior detailing removes road film and refines the wheel-and-body finish.",
  "gal-ceramic": "Fictional Orion Arc coupe in deep blue — paint preparation and ceramic coating deepen the gloss.",
  "gal-ceramic-suv": "Fictional Northstar Ridge SUV in graphite — ceramic coating adds a water-beading finish after preparation.",
  "gal-correction": "Fictional Orion Arc coupe — controlled paint correction reduces the swirls visible under inspection light.",
  "gal-correction-classic": "Fictional Aster Meridian classic coupe in burgundy — measured polishing reduces oxidation haze.",
  "gal-ppf": "Fictional Aster Crest crossover — clear paint protection film covers the exposed front-end panels.",
  "gal-restore": "Fictional Aster Meridian classic coupe — targeted leather restoration refreshes the cabin’s worn surfaces.",
};

export const aboutStory = [
  {
    eyebrow: "A FICTIONAL SHOP STORY",
    title: "Built around the walk-around.",
    body: "In the APEX story, the most useful tool comes out before a polisher or a roll of film: a good question. Where does the vehicle spend its days? Which mark catches your eye every time you open the door? The studio is imagined around that conversation. A commuter’s sun-struck cabin deserves the same considered attention as a weekend coupe’s finish. The plan begins with how the vehicle is lived in, then finds the work that makes sense for it.",
  },
  {
    eyebrow: "THE WORK BENCH",
    title: "Different surfaces. Different decisions.",
    body: "Glass, clear coat, leather, and trim do not respond to one universal treatment. APEX’s fictional workshop gives each material its own moment: inspect the paint under light, examine a worn seat before cleaning, consider a film edge before cutting. The same restraint runs through the service menu. Some work has a useful starting price. Some belongs within a range. Other work needs an inspection before a number would mean anything. That distinction is part of the craft.",
  },
  {
    eyebrow: "THE HANDOVER",
    title: "Leave with the story of the work.",
    body: "The imagined handover is more than a last look under the studio lights. It is a chance to see what changed, understand what remains, and know how to care for the result. Notes, photos, and the agreed scope keep that conversation grounded. This showcase brings the public-facing studio and its fictional business records together so you can explore both sides of the experience, from a first service request to the work behind the counter.",
  },
];

export const testimonials = [
  {
    name: "Ellis Rowan",
    vehicle: "Fictional Orion Vale sedan · Window Tint",
    quote: "I came in thinking only about the shade. The conversation about glass coverage and how I use the cabin made the choice feel considered.",
  },
  {
    name: "Maren Hollis",
    vehicle: "Fictional Aster Crest crossover · Detailing",
    quote: "The cabin looked cared for, not dressed up. The clean seams and natural finish were the details I noticed when I got back in.",
  },
  {
    name: "Sage Linden",
    vehicle: "Fictional Aster Meridian coupe · Paint Correction",
    quote: "Being shown which marks would remain mattered as much as seeing the clearer reflections. I knew what the plan was trying to achieve.",
  },
];
