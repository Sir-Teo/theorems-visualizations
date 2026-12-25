// Small tables of our own for MEDIA 1.7 and 1.8. No personal data.
// ROLLS: relative heights read off charts 1, 4a and 4b of W. A. Johnson, "Bookrolls and codices", ISAW Papers 29-2 (2025), CC BY 4.0,
//   https://dlib.nyu.edu/awdl/isaw/isaw-papers/29-2 ; his source: Leuven Database of Ancient Books, books found in Egypt. The charts have no numbers:
//   unit = rolls of the 2nd century. Changes: measured by us from the pictures and rounded.
export const ROLLS = {
  century: [-3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8],
  rolls: [0.113, 0.077, 0.094, 0.32, 1, 0.619, 0.08, 0.018, 0.018, 0.008, 0],
  codices: [0, 0, 0, 0, 0.034, 0.176, 0.317, 0.389, 0.501, 0.307, 0.241],
  christianCodices: { 2: 0.23, 3: 0.39, 4: 0.55, 5: 0.64, 6: 0.83 },
  christianBooks: { 3: 0.09, 4: 0.46, 5: 0.65, 6: 0.81 },
};
// ACP: our counts from Audition Certificates Platform, version 5.0 (K. Hirschler and S. Aljoumani, Universität Hamburg, December 2025), CC BY 4.0,
//   https://www.fdr.uni-hamburg.de/record/18150 . Entries, not persons; a woman is counted only when the first link of the name is "bint" (daughter of).
export const ACP = {
  records: 5660, lists: 4912, listeners: 47257, womenListeners: 889, listsWithWoman: 385, teachers: 5931, womenTeachers: 287,
  // weekday written minus weekday of the tabular calendar, −3 … 3
  weekday: [55, 83, 550, 1533, 457, 90, 97],
  // size of the list: from, to, lists, names, women, lists with at least one woman, lists expected with one if all names were shuffled
  size: [[1, 1, 836, 836, 17, 17, 15.7], [2, 2, 647, 1294, 22, 20, 24.1], [3, 4, 890, 3057, 74, 59, 56.2], [5, 9, 1257, 8307, 167, 107, 147.9], [10, 19, 716, 9750, 154, 77, 162.4], [20, 49, 439, 12896, 142, 67, 185.1], [50, null, 127, 11117, 313, 38, 94.0]],
  // sessions by teacher: lists, listeners, women among them, lists with a woman
  byTeacher: { woman: [228, 2824, 361, 62], other: [4684, 44433, 528, 323] },
};
