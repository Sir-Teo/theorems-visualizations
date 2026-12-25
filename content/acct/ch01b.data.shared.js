// Figures for ACCT 1.5, 1.8 and 1.9.
// PARTHENON, COINS: numbers and state of the readings from Inscriptiones Graecae I³ 436–451, digital edition of the
//   Berlin-Brandenburgische Akademie der Wissenschaften (telota.bbaw.de/ig, CC BY 4.0; translation K. Hallof), and from
//   Attic Inscriptions Online, OR 145 (atticinscriptions.com, CC BY-SA 3.0; translation S. Lambert and R. Osborne). Labels are ours.
// NAHRAY: bare amounts with our own labels, from S. D. Goitein, Letters of Medieval Jewish Traders (Princeton 1973), no. 64
//   (Bodleian MS Heb. e 98, fs. 64–65). The translation is in copyright and is not reproduced.
// JINGTU: totals as printed in the unsigned Chinese encyclopedia MBA zhiku; not checked in an edition of the manuscript.

/** Greek numeral signs: value in obols (1 drachma = 6 obols). [frame letter, inner letter] tells the view how to draw them. */
export const SIGN = { M: 60000, W: 30000, X: 6000, F: 3000, H: 600, L: 300, D: 60, P: 30, d: 6, o: 1 };
/** Year 14 (434/3 BC). signs: plain = preserved, [ ] = restored by the editors, ? = lost. amount in obols. */
export const PARTHENON = [
  { key: 'left', side: 'in', name: 'left over from last year', signs: 'XHHHHLDD', amount: 1470 * 6 },
  { key: 'goddess', side: 'in', name: 'from the Goddess’s treasurers', signs: 'MMW', amount: 25000 * 6 },
  { key: 'gold', side: 'in', name: 'gold sold', signs: 'XHHHLDDdd', amount: 1372 * 6 },
  { key: 'ivory', side: 'in', name: 'ivory sold', signs: 'XHHHPoooo', amount: 1305 * 6 + 4 },
  { key: 'purchases', side: 'out', name: 'purchases', signs: '???HH??ddo', amount: null },
  { key: 'pentele', side: 'out', name: 'workers at Pentele', signs: 'XF[HH]HHD[D]Pdoo', amount: 1926 * 6 + 2 },
  { key: 'sculptors', side: 'out', name: 'sculptors of the pediments', signs: 'MWXHHHLDDDDdd', amount: 16392 * 6 },
  { key: 'wages', side: 'out', name: 'monthly wages', signs: '[X]FHHH??Ddoo', amount: null },
];
/** Lower bounds printed for the two broken figures, in obols. */
export const EDITIONS = { ao: { name: 'Lambert and Osborne', purchases: 904 * 6 + 1, wages: 1831 * 6 + 2 }, hallof: { name: 'Hallof', purchases: 202 * 6 + 1, wages: 1811 * 6 + 2 } };

/** The fifteen yearly accounts, IG I³ 436–450, and how the figure of each coin stands at the start and end of each year:
 *  k = signs of the figure (or the word for “a sixth”) survive, r = the figure is wholly restored, x = the passage is lost, - = no such line. */
export const YEARS = ['447/6', '446/5', '445/4', '444/3', '443/2', '442/1', '441/0', '440/39', '439/8', '438/7', '437/6', '436/5', '435/4', '434/3', '433/2'];
export const COINS = {
  lampsakos: { name: 'staters of Lampsakos', value: 74, sixth: false, open: '-kxkrxkxrrrrxkx', close: 'rkxrxrrrrxrrxrx', max: 99,
    places: [{ at: 'start of 446/5', begins: 'LD' }, { at: 'end of 446/5', exact: 74 }, { at: 'start of 444/3', ends: 'd' }, { at: 'start of 441/0', begins: 'LD' }, { at: 'start of 434/3', begins: 'LDD' }] },
  kyzikos: { name: 'staters of Kyzikos', value: 27, sixth: true, open: '-kxkrxkxrrrrxkx', close: 'kkxkxrkrrxrrxrx', max: 49,
    places: [{ at: 'end of 447/6', begins: 'DDP' }, { at: 'start of 446/5', begins: 'D' }, { at: 'end of 446/5', begins: 'DDP' }, { at: 'start of 444/3', word: true }, { at: 'end of 444/3', word: true }, { at: 'start of 441/0', begins: 'DDP' }, { at: 'end of 441/0', begins: 'DD' }, { at: 'start of 434/3', exact: 27 }] },
};

/** Jingtu monastery, year 930–931, in thousandths of a shi. */
export const JINGTU = { old: 1549765, new: 253240, out: 324715, now: 1478290, slip: 324751 };

/** Sums on Exchequer tallies described by Jenkinson 1911, pp. 376–377: [pounds, shillings, pence, his plate number]. */
export const TALLIES = [[0, 13, 4, 21], [11, 5, 8, 20], [16, 10, 0, 17], [90, 0, 0, 16], [85, 0, 0, 19], [26, 13, 4, 24], [116, 9, 8, 23]];

/** Nahray’s account of 1045 in qirat (24 to the dinar). side a = cash in the agent’s hands, b = due to the agent. */
export const NAHRAY = [
  ['a', 'kohl, after its costs', 147], ['a', 'short shawls', 156], ['a', '331 linings', 396], ['a', '300 linings sold before', 36],
  ['a', 'leather covers', 12], ['a', 'strung corals', 72], ['a', 'collected in Qayrawan', 140], ['a', 'silk', 454], ['a', 'hide cover', 12],
  ['a', '500 coral strings', 8], ['a', 'received from Surur', 139], ['a', 'from Surur’s brother', 7],
  ['b', 'balance of last year', 942], ['b', 'costs, coral beads', 230], ['b', 'costs, prepaid shipment', 33.5], ['b', 'his late sister’s passage', 25.5],
  ['b', 'tolls, porcelain beads', 393], ['b', 'living costs, 14 months', 540],
];
export const WRITTEN = { a: 1579, b: 2164, balance: 576 };
