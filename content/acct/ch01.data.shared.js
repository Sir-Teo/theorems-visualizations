// Numbers from two articles of the Cuneiform Digital Library Journal, both CC BY 4.0 (text; no images are used):
// Robert K. Englund, The Year: "Nissen returns joyous from a distant island", CDLJ 2003:1, https://cdli.earth/articles/cdlj/2003-1
// Eric L. Cripps, The Structure of Prices in the Neo-Sumerian Economy (I), CDLJ 2017:2, table 4, https://cdli.earth/articles/cdlj/2017-2
// Descriptions are shortened and grouped by kind here.

/** Erlenmeyer 152, Umma, Shu-Sin 2. Work owed, in sixtieths of a day. */
export const DEBITS = [
  ['deficit of last year', 27370],
  ['porters: 8⅓ × 12 × 30 days', 180000],
  ['half-norm workers: 24 × ½ × 12 × 30 days', 259200],
  ['free days of the sick porter, taken back', 1440],
  ['half-norm apprentices in state service', 25200],
];
export const DEBITS_TOTAL = 493210, CREDITS_TOTAL = 391082, DEFICIT = 102128;
/** Kinds of work: h harvest, w water and earth, c carrying, boats and stores, p posts, workshops and state service, f sick and free days. */
// [days in sixtieths, kind, what, seal or booking, receipt found (Englund, figure 4), state: 1 restored, 2 partly restored or damaged]
const lu = 'Lu-Haya';
export const COLUMNS = [
  { name: 'front iii', sum: 64200, lines: [
    [20700, 'h', 'harvest in three fields', 'Da’aga', 'SACT 2, 31'], [11700, 'h', 'harvest in three more fields', 'Da’aga', 'SACT 2, 31'], [9000, 'h', 'harvest in four more fields', 'Da’aga', 'SACT 2, 31'],
    [17700, 'w', 'irrigation work', 'Da’aga', 'SACT 2, 31'], [5100, 'w', 'water works, earth moved, irrigation', 'Da’aga', 'SACT 2, 31', 2]] },
  { name: 'front iv', sum: 79410, lines: [
    [11700, 'h', 'harvest in two fields', 'Akala'], [7800, 'w', 'irrigation work', 'Akala'], [21090, 'h', 'harvest in three fields', 'Lu-gina', 'MVN 18, 397'], [9900, 'w', 'earth dug, green plants brought to the pen', 'Lu-gina', 'MVN 18, 397'],
    [6480, 'w', 'water works filled in', 'Lu-gina', 'MVN 18, 397'], [6420, 'w', 'earth dug in the Prince field', 'Lu-gina', 'MVN 18, 397'], [9900, 'w', 'irrigation work', 'Lu-gina', 'MVN 18, 397'], [5520, 'p', 'posted at the king’s bridge', 'Lu-gina', 'MVN 18, 397'], [600, 'c', 'leather bags by barge from Madga', 'Lu-gina', '', 2]] },
  { name: 'front v', sum: 113160, lines: [
    [12600, 'w', 'irrigation; plants carried', 'Sha-kuge', 'MVN 16, 1359'], [17100, 'p', 'posted at the reservoir of the Daga bridge', 'Lu-Shara, son of Uru-bare', 'NBC 2689'], [1800, 'p', 'staying at the reed pen', 'Lu-Shara, son of Uru-bare', 'NBC 2689'], [18900, 'p', 'posted at the reservoir of the Lamma temple', 'Lugal-inim-gina'],
    [11700, 'w', 'earth dug, irrigation, cleaning', 'Lugal-hegal', 'MVN 16, 1567', 0, 'It says 195 days too.'], [11700, 'w', 'irrigation in three fields', 'Nabasa'], [10620, 'w', 'irrigation; two receipts in one line', 'Agugu', 'UTI 3, 1630', 0, 'It has 135 of the 177 days; the second receipt, with 42, is lost.'],
    [1740, 'p', 'posted in the boathouse; charged to Ur-e’e', 'Ur-Nungal', 'UTI 3, 1692'], [14400, 'f', 'the porter Ea-lubi sick, months 5 to 12', 'Ur-e’e'], [12600, 'c', 'three men sent to Madga, 70 days each', 'Lugal-itida']] },
  { name: 'back i', sum: 32160, lines: [
    [900, 'p', 'posted in the pottery', 'Inim-Shara', 'MVN 16, 865'], [900, 'p', 'a silo plastered with clay', 'Gududu'], [7200, 'c', 'straw', 'Lu-duga'], [1800, 'c', 'reed by barge', 'Lu-duga', 'MVN 15, 20', 0, 'It says 15 men for 2 days: 30 days’ work.'], [1080, 'c', 'a load for state service carried', 'Shesh-sag', 'UTI 4, 2608'], [2520, 'c', 'flour and grain by barge to Nippur', 'Shesh-sag', 'UTI 4, 2608'],
    [1440, 'c', 'barley moved', lu], [1440, 'c', 'flour moved, barley loaded', lu], [1440, 'c', 'barley by barge to Apisal', lu], [8280, 'c', 'barley winnowed', lu], [1560, 'p', 'posted at the reservoir of Agizea', lu], [3600, 'c', 'flour carried', lu]] },
  { name: 'back ii', sum: 29820, lines: [
    [7260, 'c', 'flour by barge to Nippur', lu], [7680, 'c', 'fattened oxen walked to Umma', lu, 'Princeton 1, 380 (doubtful)', 2, 'It says 3 men for 6 days: 18, not 128. Englund thinks others are missing.'], [2700, 'c', 'oil, cheese and fish by barge', lu, 'MVN 16, 1071'], [3000, 'c', 'oil and cheese by barge, second time', lu, '', 2], [3600, 'c', 'oil and cheese by barge, third time', lu], [2700, 'c', 'oil, cheese, fish and vegetables by barge', lu], [2880, 'c', 'fish by barge to Nippur', lu]] },
  { name: 'back iii', sum: 50132, lines: [
    [2880, 'c', 'barge, barley, a silo plastered', lu], [17372, 'w', 'a ditch: 48 sar 15⅓ shekels of earth; charged to Ur-e’e', lu], [11880, 'c', 'fodder reed torn out and carried', lu, 'UTI 4, 2919'], [18000, 'c', 'straw carried to E-amara', 'Atu']] },
  { name: 'back iv', sum: 22200, lines: [[18000, 'f', 'free days of the porters', '', '', 1], [4200, 'p', 'state service: 2 workers, 35 days each', '', '', 2]] },
];
/** Mean sila of barley booked for one shekel of silver in 16 merchant accounts (Cripps, table 4; the first from Girsu, the rest from Umma). */
export const RATES = [300, 250, 233, 240, 300, 277, 300, 360, 270, 294, 225, 300, 328, 225, 420, 360];
