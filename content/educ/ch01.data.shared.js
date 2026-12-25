// Data for EDUC 1.1, 1.3 and 1.4. Small tables from printed sources; no names of pupils or teachers.
/* 1.1. D. Rohrer and K. Taylor 2006, Experiment 1: mean per cent right and one standard error. Practice values from the text; test means printed in Fig. 1B, their errors read from its bars (to about half a point). */
export const ROHRER = [
  { at: 'first five problems', massed: [88, 2.3], spaced: [87, 2.5] },
  { at: 'last five problems', massed: [94, 1.6], spaced: [85, 3.2] },
  { at: 'test after 1 week', massed: [75, 7], spaced: [70, 7] },
  { at: 'test after 4 weeks', massed: [32, 7], spaced: [64, 7] },
];
/* 1.3. Marks given by 142 high-school teachers in the USA to two English papers. D. Starch and E. C. Elliott, School Review 20 (1912) 442–457, Figs. 1–4 (public domain in the USA). Read by script from the dot charts; the counts agree with the print. Key: school's own pass mark. */
export const MARKS = {
  A: { 75: [60,64,65,70,72,75,78,78,79,79,80,80,81,81,81,81,81,82,82,82,82,83,83,84,84,84,84,84,85,85,85,85,86,86,86,87,87,87,87,87,87,87,88,88,88,88,88,89,89,89,89,89,90,90,90,90,90,90,90,90,91,91,91,91,91,91,92,92,92,92,92,92,92,92,92,93,93,93,94,94,94,94,95,95,95,95,96,96,97,97,97], 70: [65,74,75,77,78,79,79,79,80,80,80,82,82,83,84,85,85,85,86,86,86,86,86,87,87,87,87,88,88,88,89,89,90,90,90,90,90,90,90,91,92,92,92,93,93,93,94,95,96,97,97] },
  B: { 75: [50,62,65,65,65,68,68,68,70,70,71,73,73,75,75,75,75,75,75,76,76,76,76,76,77,77,77,78,78,78,78,78,78,78,78,79,79,80,80,80,80,80,80,80,80,80,80,81,81,81,81,81,82,82,82,83,83,83,83,83,83,83,84,84,85,85,85,85,86,86,86,86,86,87,87,87,87,88,88,89,89,89,89,90,90,90,90,91,91,93,98], 70: [59,61,63,65,65,67,68,68,69,70,70,72,72,73,73,73,73,74,74,74,75,75,75,76,76,78,78,78,79,80,80,80,80,80,80,80,80,81,82,83,84,84,85,85,85,88,89,91,93,94,95] },
};
/* 1.3. Marks out of 10 for eleven astronomy papers (rows) by six professors A–F (columns), Columbia 1909–10. H. Jacoby, Science 31 (1910) 819, as printed by Starch and Elliott 1912, p. 455 (public domain in the USA). */
export const ASTRO = [[9.0,9.0,8.5,7.2,9.0,7.3], [7.0,6.6,7.0,5.9,6.0,6.5], [9.0,9.0,8.8,7.2,8.0,8.0], [10.0,9.4,9.9,8.0,10.0,9.2], [7.0,6.2,6.7,5.8,7.0,5.9], [10.0,9.8,9.6,7.6,10.0,9.5], [6.0,5.8,6.3,4.6,7.0,5.4], [9.0,9.3,9.7,8.0,9.0,8.8], [8.0,5.7,9.0,6.7,10.0,8.7], [10.0,8.5,9.1,6.2,9.0,9.0], [9.0,9.0,9.5,6.1,8.0,9.0]];
/* 1.4. Examination questions as printed by Starch and Elliott: English, 1912, pp. 444–445; geometry, School Review 21 (1913) 254 (public domain in the USA). Square brackets: our completion of a sentence printed with “etc.”. `level`: our invented second sorter's box, 0 = Knowledge to 5 = Evaluation. */
export const QUESTIONS = {
  english: [
    { name: 'comma rules', level: 1, text: 'Give five rules for the use of the comma, two for the period, and illustrate each use by a sentence.' },
    { name: 'paragraph', level: 0, text: 'Give five requirements to be observed in the structure of a paragraph.' },
    { name: 'letter', level: 2, text: 'Write a brief business letter.' },
    { name: 'define', level: 1, text: 'Define narration, coherence, unity; classify sentences rhetorically and grammatically. Illustrate or define.' },
    { name: 'books read', level: 0, text: 'Name all the masterpieces studied this year and name the author of each.' },
    { name: 'essay', level: 4, text: 'Write a three-paragraph essay, narrative, descriptive, or both.' },
  ],
  geometry: [
    { name: 'three sides', level: 3, text: 'Two triangles having the three sides of one equal, respectively, to the three sides of the other, [are equal]. Prove.' },
    { name: 'bisector', level: 3, text: 'Prove that every point in the bisector of an angle is equally distant from the sides of the angle.' },
    { name: 'two chords', level: 3, text: 'An angle formed by two intersecting chords is measured by [half the sum of the arcs cut off by it and by its opposite angle]. Prove.' },
    { name: 'midpoints', level: 3, text: 'If the middle points of two opposite sides of a quadrilateral be joined to the middle points of the diagonals, the joining lines form a parallelogram.' },
    { name: 'construct', level: 2, text: 'To construct a mean proportional to two given lines. Explain fully.' },
    { name: 'diameter', level: 2, text: 'A chord cuts a diameter at O. [Lengths are given.] Find the diameter of the circle. (our short form)' },
    { name: 'areas', level: 3, text: 'The ratio of the areas of two similar triangles is equal to [the ratio of the squares of two matching sides]. Prove.' },
    { name: 'right triangle', level: 2, text: 'Find the area of a right triangle whose hypotenuse is 1 ft. 8 in. and one of whose legs is 1 ft.' },
    { name: 'angle sum', level: 3, text: 'The sum of the interior angles of a triangle is equal to [two right angles]. Prove.' },
    { name: 'two circles', level: 3, text: 'If two circles are tangent, and two secants are drawn through the point of contact, the chords joining the intersections of the secants and the circumferences are parallel.' },
  ],
};
