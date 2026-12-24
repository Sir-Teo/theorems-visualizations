// Collection metadata (see AUTHORING.md §0).
export default {
  id: "db",
  short: "DB",
  title: "Databases",
  field: "cs",
  area: "systems",
  order: 109,
  source: {
    type: "course",
    refs: ["Silberschatz, Korth & Sudarshan, Database System Concepts (7th ed.)", "Abiteboul, Hull & Vianu, Foundations of Databases", "Ramakrishnan & Gehrke, Database Management Systems (3rd ed.)", "Bailis, Hellerstein & Stonebraker (eds.), Readings in Database Systems (5th ed.)", "Kleppmann, Designing Data-Intensive Applications"]
  },
  blurb: String.raw`How shared records stay findable, consistent and trustworthy: tables and the logic of questions, normal forms, indexes, query plans, transactions and recovery. It then follows data across many machines, into other shapes, and back to its sources and the people it describes.`
};
