// Collection metadata (see AUTHORING.md §0).
export default {
  id: "se",
  short: "SOFTENG",
  title: "Software Engineering",
  field: "cs",
  area: "practice",
  order: 110,
  source: {
    type: "course",
    refs: ["Valente, Software Engineering: A Modern Approach", "Winters, Manshreck & Wright, Software Engineering at Google", "Washizaki (ed.), SWEBOK Guide v4.0", "Zeller et al., The Fuzzing Book and The Debugging Book", "Beyer et al., Site Reliability Engineering", "Fogel, Producing Open Source Software"]
  },
  blurb: String.raw`How people build programs that others can trust, change and keep alive for years. Pin down a requirement, untangle modules, merge two histories, hunt a bug, estimate honestly, run a service and learn from the day it failed.`
};
