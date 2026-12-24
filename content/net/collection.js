// Collection metadata (see AUTHORING.md §0).
export default {
  id: "net",
  short: "NET",
  title: "Computer Networks",
  field: "cs",
  area: "systems",
  order: 108,
  source: {
    type: "course",
    refs: [
      "Peterson & Davie, Computer Networks: A Systems Approach (6th ed., open)",
      "Kurose & Ross, Computer Networking: A Top-Down Approach",
      "Tanenbaum, Feamster & Wetherall, Computer Networks (6th ed.)",
      "Dordal, An Introduction to Computer Networks (2nd ed., open)",
      "Bonaventure, Computer Networking: Principles, Protocols and Practice (3rd ed., open)",
      "Kao et al., CS 168 Textbook: Introduction to the Internet (Berkeley, open)",
      "Grigorik, High Performance Browser Networking (open)",
      "The RFC series (rfc-editor.org)"
    ]
  },
  blurb: String.raw`How bits cross a room, a city and an ocean and still arrive in order: links, switches, routes, congestion, names, the web and radio. Trace packets, break protocols safely, and measure who is connected and who is watching.`
};
