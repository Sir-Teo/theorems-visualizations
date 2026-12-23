// Data for LING 8.10, 8.11, 8.12 and 8.16. Only small published tables and counts; no row describes a single person.

// 1. Rise of "do" in five kinds of sentence: Ellegard 1953, as tabulated by Kroch 1989, Table 3, share of "do" and number of sentences.
//    From kroch_do.csv in hkauhanen/speakermodels v1.0, https://zenodo.org/records/7734358, under this licence:
//    MIT License
//
//    Copyright (c) 2023 Henri Kauhanen
//
//    Permission is hereby granted, free of charge, to any person obtaining a copy
//    of this software and associated documentation files (the "Software"), to deal
//    in the Software without restriction, including without limitation the rights
//    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
//    copies of the Software, and to permit persons to whom the Software is
//    furnished to do so, subject to the following conditions:
//
//    The above copyright notice and this permission notice shall be included in all
//    copies or substantial portions of the Software.
//
//    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
//    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
//    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
//    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
//    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
//    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
//    SOFTWARE.
export const PERIODS = [[1400, 1425], [1425, 1475], [1475, 1500], [1500, 1525], [1525, 1535], [1535, 1550], [1550, 1575], [1575, 1600], [1600, 1625], [1625, 1650], [1650, 1700]];
/** [share of do, sentences counted] for each period. The sentences given as examples are ours. */
export const CONTEXTS = [
  { id: 'neg', name: 'negative statement', example: 'I do not see it', rows: [[0.0, 177], [0.012, 903], [0.048, 693], [0.078, 605], [0.137, 651], [0.279, 735], [0.38, 313], [0.238, 629], [0.367, 278], [0.317, 344], [0.46, 274]] },
  { id: 'negq', name: 'negative question', example: 'Do you not see it?', rows: [[0.117, 17], [0.08, 25], [0.111, 27], [0.59, 78], [0.607, 56], [0.75, 84], [0.854, 48], [0.648, 128], [0.937, 95], [0.842, 38], [0.923, 52]] },
  { id: 'tr', name: 'yes/no question with an object', example: 'Do you see it?', rows: [[0.0, 3], [0.107, 56], [0.135, 74], [0.242, 91], [0.692, 26], [0.615, 91], [0.737, 57], [0.792, 173], [0.773, 277], [0.909, 66], [0.947, 76]] },
  { id: 'intr', name: 'yes/no question without one', example: 'Do you sleep?', rows: [[0.0, 7], [0.0, 86], [0.0, 68], [0.211, 90], [0.197, 76], [0.319, 116], [0.423, 71], [0.444, 205], [0.619, 310], [0.757, 74], [0.702, 131]] },
  { id: 'wh', name: 'question for the object', example: 'What do you see?', rows: [[0.0, 1], [0.0, 27], [0.02, 51], [0.113, 62], [0.095, 63], [0.11, 73], [0.36, 75], [0.383, 120], [0.298, 171], [0.53, 66], [0.549, 51]] },
];

// 2. "do" in plain statements (I do see it): Ellegard's counts as given in the data set periphrasticDo of the R package languageR 1.6 (R. H. Baayen), GPL (>= 2),
//    https://cran.r-project.org/package=languageR . Its periods differ a little from those of table 1 (1390-1425 and 1650-1710), so the two are never joined.
/** [from, to, with do, without do] */
export const PLAIN = [[1390, 1425, 17, 49583], [1425, 1475, 121, 45379], [1475, 1500, 1059, 58541], [1500, 1525, 396, 28204], [1525, 1535, 494, 18306], [1535, 1550, 1564, 17636], [1550, 1575, 1360, 13240], [1575, 1600, 1142, 16858], [1600, 1625, 240, 7660], [1625, 1650, 212, 6988], [1650, 1710, 145, 10555]];

// 3. Google Books Ngram Viewer, corpus "en", smoothing 0, http://books.google.com/ngrams , CC BY 3.0. Uses per million words; means of the yearly values over each decade, computed by us.
export const DECADES = Array.from({ length: 27 }, (_, i) => 1750 + 10 * i);
export const NGRAMS = {
  'going to be': [2.489, 2.219, 2.525, 2.299, 1.794, 2.365, 1.358, 1.387, 1.666, 1.364, 1.725, 2.566, 2.819, 3.064, 3.697, 5.314, 7.749, 9.427, 10.02, 13.23, 11.11, 11.02, 12.33, 12.34, 13.21, 20.01, 37.01],
  'going to do': [0.334, 0.4052, 0.4639, 0.4864, 0.3443, 0.5668, 0.3999, 0.3892, 0.5913, 0.6693, 0.9454, 1.39, 1.563, 1.702, 1.997, 2.462, 3.08, 3.363, 3.344, 3.645, 2.996, 2.619, 2.769, 2.892, 3.404, 5.835, 11.79],
  'going to London': [0.2803, 0.244, 0.2614, 0.2893, 0.2018, 0.2069, 0.225, 0.1828, 0.1499, 0.1664, 0.1597, 0.1892, 0.164, 0.1323, 0.1026, 0.07794, 0.04768, 0.05013, 0.05088, 0.03866, 0.03797, 0.03951, 0.03332, 0.03204, 0.03284, 0.05181, 0.1106],
  'going to church': [0.2526, 0.2771, 0.3245, 0.3565, 0.3203, 0.2709, 0.3256, 0.3361, 0.3222, 0.3058, 0.3098, 0.3308, 0.305, 0.2424, 0.1829, 0.1645, 0.1177, 0.1206, 0.1093, 0.1077, 0.1049, 0.09288, 0.08633, 0.09486, 0.1369, 0.2909, 0.4593],
  'gonna': [0.03549, 0.02297, 0.02773, 0.01551, 0.01279, 0.008204, 0.01052, 0.007656, 0.01688, 0.008065, 0.007977, 0.009879, 0.003601, 0.01084, 0.00461, 0.1547, 0.05801, 0.2811, 0.4982, 0.7228, 0.6259, 0.629, 1.398, 1.608, 2.761, 7.207, 13.76],
  'will be': [372.1, 349.2, 335.8, 302.7, 314.2, 356.8, 362.2, 377.5, 400.5, 431.8, 446.2, 453.7, 445.2, 455.9, 474.9, 513.8, 546.7, 546.3, 498.4, 535.9, 483.6, 437.2, 397.6, 362.2, 329.5, 296.5, 278.2],
};

// 4. Sentences with "going to". Quotations from old texts as given by the two sources named; the readings marked "ours" are ours. Sentences of "today": the first is the example of Hopper and Traugott, the others are ours.
/** year, print: how the year is shown, text: [before, going to, after], motion/intent: 1 yes, 0 no, by: whose reading, why; both: a reading that names two of our kinds, told in full instead. */
export const EXAMPLES = [
  { year: 1482, print: '1482 or c. 1483', who: 'Monk of Eynsham (Evesham)', text: ['Thys onhappy sowle … was', 'goyng to', 'be broughte into helle'], motion: 1, intent: 0, by: 'Traugott', both: 'Traugott sees a journey, as people then believed, but one whose direction already recedes while the near future comes forward: a “possible early instance”. So both “going somewhere” and “about to happen” have support. Garrett reads “about to be brought”' },
  { year: 1536, print: '1536', who: 'Register of Riches', text: ['two white Leopards and two dragons facing them as', 'going to', 'engage'], motion: 0, intent: 1, by: 'Garrett', why: '“about to engage”: no place is named. It is a participle, not yet a full verb' },
  { year: 1593, print: '1593', who: 'Philip Sidney, Arcadia', text: ['Zelmane seeming to strike at his head, and he', 'going to', 'warde it, withall stept backe'], motion: 0, intent: 1, by: 'Garrett', why: '“getting ready to ward it”. Again a participle' },
  { year: 1595, print: 'c. 1595', who: 'Shakespeare, Two Gentlemen of Verona', text: ['there is a messenger / That stays to bear my letters to my friends, / And I am', 'going to', 'deliver them.'], motion: 1, intent: 1, by: 'Traugott', why: 'under way, and for a purpose. As an answer to “whither away so fast?”, the purpose tells more than the direction' },
  { year: 1611, print: '1611', who: 'Cyril Tourneur, The Atheist’s Tragedie', text: ['hee tooke his owne garters off; and as he was', 'going to', 'make a nooze, I watch’d my time and ranne away'], motion: 0, intent: 1, by: 'Garrett', why: '“getting ready to make a noose”: he need not go anywhere' },
  { year: 1628, print: '1628', who: 'John Earle, Microcosmography', text: ['as a school-boy with his points when he is', 'going to', 'be whipped'], motion: 0, intent: 0, by: 'Garrett', why: 'the boy does nothing; something will be done to him' },
  { year: 1630, print: '1630', who: 'Thomas Dekker, The Honest Whore, Part II', text: ['his doublet was', 'going to', 'be translated'], motion: 0, intent: 0, by: 'Garrett', why: 'a doublet, a jacket, has no plans' },
  { year: 1632, print: '1632', who: 'William Lithgow, Travels', text: ['to make me believe I was', 'going to', 'be racked again'], motion: 0, intent: 0, by: 'Garrett', why: 'the speaker lies in prison and is the victim' },
  { year: 1647, print: '1647', who: 'Field & Fletcher, The Honest Man’s Fortune', text: ['there is money yet left, and it is', 'going to', 'be layd out in Rattels, Bels'], motion: 0, intent: 0, by: 'Garrett', why: 'money has no plans' },
  { year: 1658, print: '1658', who: 'a plan for students (Lampeter Corpus)', text: ['as to men that are', 'going to', 'be accountable for their Talents'], motion: 0, intent: 0, by: 'us', why: 'being accountable is nothing one sets out to do' },
  { year: 1678, print: '1678', who: 'a trial report (Lampeter Corpus)', text: ['he met the Prisoner Smith in the morning of that day, when he said, he was', 'going to', 'buy Calves'], motion: 1, intent: 1, by: 'us', why: 'met on the way, with a purpose' },
  { year: 1692, print: '1692', who: 'Notorious Imposter, Second Part (Lampeter Corpus)', text: ['I am', 'going to', 'pay this Money to a Goldsmith'], motion: 1, intent: 1, by: 'us', why: 'spoken before leaving for Lombard Street' },
  { year: 1712, print: '1712', who: 'A Confutation of Witchcraft (Lampeter Corpus)', text: ['sprinkles Water in a Person’s Face that’s', 'going to', 'swoon'], motion: 0, intent: 0, by: 'us', why: 'nobody faints on purpose' },
  { year: 1715, print: '1715', who: 'a plea for divorce (Lampeter Corpus)', text: ['what I am', 'going to', 'say I have from very good Authority'], motion: 0, intent: 1, by: 'us', why: 'the speaker stands still and means to speak' },
  { year: 1716, print: '1716', who: 'Articles of Impeachment (Lampeter Corpus)', text: ['His Majesty’s Commission is', 'going to', 'be read'], motion: 0, intent: 0, by: 'us', why: 'a document has no plans' },
  { year: 1772, print: 'today', who: 'textbook example', text: ['We are', 'going to', 'the market'], motion: 1, intent: 1, short: 0, by: 'Hopper and Traugott', why: 'a place follows, so “We are gonna the market” is not said' },
  { year: 1782, print: 'today', who: 'our example', text: ['I am', 'going to', 'read this page twice'], motion: 0, intent: 1, short: 1, by: 'us', why: 'a verb follows and nobody travels: “I’m gonna read” works' },
  { year: 1792, print: 'today', who: 'our example', text: ['It is', 'going to', 'rain'], motion: 0, intent: 0, short: 1, by: 'us', why: 'the weather has no plans: “It’s gonna rain” works' },
];

// 5. Changes along the path from content word to ending, all as described by Hopper and Traugott 2003, ch. 5. from/to: 0 content word, 1 grammatical word, 2 clitic, 3 ending.
export const CHANGES = [
  { from: 0, to: 1, name: 'be going to', note: 'motion verb to future' },
  { from: 1, to: 2, name: 'have > ’ve', note: 'we’ve built a new garage' },
  { from: 0, to: 3, name: 'French -ont', note: 'from a verb “have”' },
  { from: 0, to: 3, name: 'Hungarian -ban', note: '“in”, from “interior”' },
  { id: 'ep', from: 2, to: 1, name: 'Estonian ep', note: 'a particle, now an adverb' },
  { id: 's', from: 3, to: 2, name: 'English ’s', note: 'anyone else’s cat' },
  { id: 'wotte', from: 1, to: 0, name: 'wotte', note: '“would” to “wish”' },
  { id: 'up', from: 1, to: 0, name: 'to up the ante', note: 'a word lifted out' },
];

// 6. Labov's survey of three New York department stores, November 1962. Numbers of people from Labov, The social stratification of (r) in New York City department stores (1986 printing), Tables I, II, IV and Figures 1, 3, 4, 5.
/** Table I. [r heard, no r heard, doubtful, no answer] for "fourth" and "floor" in the first answer, then in the repetition. */
export const STORES = [
  { id: 'saks', name: 'Saks', people: 68, rows: [[17, 39, 5, 8], [31, 18, 5, 14], [16, 24, 4, 24], [21, 12, 4, 31]] },
  { id: 'macys', name: 'Macy’s', people: 125, rows: [[33, 81, 0, 11], [48, 62, 3, 12], [13, 48, 1, 63], [31, 20, 0, 74]] },
  { id: 'klein', name: 'S. Klein', people: 71, rows: [[3, 63, 1, 4], [5, 59, 1, 6], [6, 40, 3, 22], [7, 33, 3, 28]] },
];
/** Percentages as printed: [name, all r, some r, people]. */
export const GROUPS = {
  all: [['Saks', 30, 32, 68], ['Macy’s', 20, 31, 125], ['S. Klein', 4, 17, 71]],
  full: [['Saks', 24, 46, 33], ['Macy’s', 22, 37, 48], ['S. Klein', 6, 12, 34]],
  like: [['Saks', 33, 34, 49], ['Macy’s', 28, 31, 65], ['S. Klein', 4, 26, 27]],
  saks: [['upper floors', 34, 40, 38], ['ground floor', 23, 23, 30]],
  macys: [['floorwalkers', 46, 8, 13], ['sales staff', 18, 35, 105], ['stockboys', 0, 14, 7]],
};
/** Figure 5: ages as judged by eye, 15-30, 35-50, 55-70. [% with r every time, % sometimes, people] */
export const AGES = { saks: [[67, 11, 9], [26, 39, 31], [13, 35, 23]], macys: [[21, 26, 38], [26, 30, 54], [39, 19, 26]] };
/** Later surveys of the same two stores: % of staff with r every time, Guy 2018, Table 1; people where the source gives them (0: not given). */
export const LATER = { years: [1962, 1986, 2009, 2017], saks: [[29, 68], [39, 0], [54, 56], [78, 160]], macys: [[20, 125], [24, 0], [43, 88], [57, 165]] };

// 7. (r) index, average percentage of r, by class group and style: Labov 1964 (thesis), p. 221, Table 4. The two halves of the middle group were read by us from Figure 10 (about 1 to 2 points); 4, 78 and 18 are printed in the text.
export const STYLES = ['casual speech', 'careful speech', 'reading a text', 'reading word lists', 'reading word pairs'];
export const CLASSES = {
  three: [['0–2', [2.5, 10.5, 14.5, 23.5, 49.5], [18, 22, 14, 17, 17]], ['3–5', [4, 12.5, 21, 35, 55], [26, 28, 26, 27, 26]], ['6–9', [12.5, 25, 29, 55.5, 70], [21, 30, 29, 29, 29]]],
  split: [['6–8', [4, 21, 28, 61, 78]], ['9', [18, 33, 33, 47, 60]]],
};
