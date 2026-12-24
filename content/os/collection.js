// Collection metadata (see AUTHORING.md §0).
export default {
  id: "os",
  short: "OS",
  title: "Computer Architecture and Operating Systems",
  field: "cs",
  area: "systems",
  order: 107,
  source: {
    type: "course",
    refs: ["Arpaci-Dusseau & Arpaci-Dusseau, Operating Systems: Three Easy Pieces (free online)", "Patterson & Hennessy, Computer Organization and Design, RISC-V Edition", "Hennessy & Patterson, Computer Architecture: A Quantitative Approach", "Bryant & O’Hallaron, Computer Systems: A Programmer’s Perspective", "Matthews, Newhall & Webb, Dive into Systems (free online)", "Nisan & Schocken, The Elements of Computing Systems", "Cox, Kaashoek & Morris, xv6: a simple, Unix-like teaching operating system (free online)"]
  },
  blurb: String.raw`How a computer works, from logic gates to the system that shares the machine among many programs. Build a processor, race its pipeline, hunt for data in caches, juggle processes and memory, break and mend locks, and pull the plug on a file system.`
};
