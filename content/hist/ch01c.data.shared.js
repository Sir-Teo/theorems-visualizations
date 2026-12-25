// Data for HIST 1.8 and 1.9.
// COUNTS: five Lakota and Dakota winter counts, winters 1800–01 to 1870–71, after the English interpretations printed in
//   Garrick Mallery, Pictographs of the North American Indians, 4th Annual Report of the Bureau of Ethnology (1886), pp. 100–146
//   (Project Gutenberg 54643; a United States government report in the public domain). Shortened and reworded here; insulting words of
//   1886 are not repeated, and three entries on violence against one person are told in general terms. Codes and kinds are ours.
// NOEARS: our codes only, for the count of John No Ears (State Historical Society of North Dakota, Mss 20167). Its text is not shipped.
// Code before the first bar: entries with the same code name the same event by our reading. A tag after ~ marks a version that may be
//   another event; two different tags, or a tag and none, are read as “perhaps the same”. No code: no counterpart found.
// Kind: s sky, flood, snow and ice · i sickness, hunger, accident · b buffalo, hunting, horses caught, plenty · t traders, soldiers,
//   goods, treaties with the United States · p peace, ceremony, building · k raids, killings, single persons.
export const KEEPERS = [
  ['F', 'The Flame', 'Two Kettles by birth, lived with the Sans Arcs'],
  ['L', 'Lone Dog', 'Yanktonai'],
  ['S', 'The Swan', 'Minneconjou'],
  ['A', 'American Horse', 'Oglala'],
  ['C', 'Cloud Shield', 'Oglala, of another band'],
  ['N', 'John No Ears', 'Oglala, Pine Ridge'],
];
// One line per winter: The Flame / Lone Dog / The Swan / American Horse / Cloud Shield
const RAW = `
k00|k|31 Dakotas killed by Crows/k00|k|30 Dakotas killed by Crows/k00|k|30 Dakotas killed by Gros Ventres/w05~a|t|Nine white men came to trade/gw|t|The Good White Man came, their first trader
px01|i|Many died of smallpox/px01|i|Smallpox broke out/px01|i|All had smallpox, very bad/|k|Five bands joined against the Crows/|t|A trader brought their first guns
sh02|k|First shod horses seen/sh02|k|Shod horses taken/sh02|k|Shod American horses taken/|k|The Ponkas attacked two lodges/|k|The Omahas attacked a village
cu03|k|Many curly horses taken/cu03|k|Curly horses taken from the Crows/cu03|k|Woolly horses taken from the Rees/|p|Peace with the Gros Ventres/|t|Little Beaver, a trader, came
ca04|p|Calumet dance/ca04|p|Calumet dance, then war/ca04|p|Calumet dance before war/|k|A woman was killed/|p|The Omahas made peace to get their people back
eg05|k|Eight killed by Crows/eg05|k|The Crows killed eight/eg05|k|Eight killed at Powder River/|t|Council with the whites on the Missouri/w05|t|Nine white men came to trade
ea06~f|b|Many eagles caught/ea06|k|An Arikara killed while hunting an eagle/ea06|k|A Ree eagle hunter killed/|k|Black Rock killed by Crows/|k|An Omaha killed in the night
rs07|k|Red Shirt killed by Rees/rs07|k|Red Coat, a chief, killed/rs07|k|Red Shirt killed by Rees/bl08~a|k|Broken Leg killed by Pawnees/|p|Many camped together with many flags
bl08|k|Broken Leg killed by Rees/bl08~l|k|A Dakota killed by Rees in return/bl08|k|Broken Leg killed by Rees/lb09|t|Little Beaver’s trading house burned down/|i|A man killed by a falling tree
lb09|t|Little Beaver burned in his house/lb09|t|Little Beaver’s store burned/lb09|t|Little Beaver killed by exploding powder/br10~a|k|Black Rock killed by Crows/lb09|t|Little Beaver’s house burned
br10|k|Black Rock, a chief, killed/md10|p|Black Stone made medicine/md10~s|p|Little Tail made medicine/rs07~a|k|Red Shirt killed by Crows/hf10|k|A fine horse with feathers on its tail
gv11~f|k|27 Mandans surrounded and killed/gv11|k|Battle with the Gros Ventres/gv11|k|20 Gros Ventres killed in a dirt lodge/wh12|b|Many wild horses caught/|i|Little buffalo meat, many ducks
wh12|b|Many wild horses caught/wh12|b|Wild horses first caught/wh12|b|Lariat first used for wild horses/fw12|k|Big Waist’s father killed/|k|Big Owl killed
wc13~f|i|Many died of a cough or cold/wc13|i|Whooping cough, many deaths/wc13|i|Whooping cough, many deaths/wc13|i|Many had whooping cough/|i|Little food, they lived on acorns
|k|Hunchback killed by Utes/ki14~l|k|An Arapaho killed in his lodge/ki14|k|A Kiowa visitor killed/ki14|k|Peace talk with the Kiowa broken by a blow/|p|Peace with the Pawnees
ho15|p|Large dirt lodge of the Sans Arcs/ho15|p|The Sans Arcs’ first dirt lodge/ho15|p|The Sans Arcs built dirt lodges/ho15~a|t|A white man’s house/ho15|p|A large house built, lived in all winter
bp16|b|Buffalo very plenty/bp16|b|Buffalo plenty/bp16|b|More buffalo than usual/|p|Peace with the Crows/sh16|p|Lived in the same house again
ch17|t|Trading store built/ch17|t|Store built of dry timber/ch17|t|Trading post on the Missouri/bp16~a|b|Plenty of buffalo meat, shared with the Brulés/|k|The Brave Man killed in a great fight
ep18|i|Many died (called cholera)/ep18|i|Many died (called measles)/ep18|i|All were sick (called measles)/ch17~a|t|A large house was built/ep18|i|Many died (called smallpox)
ch19|t|Another trading store built/ch19|t|Another trading store built/ch19|t|Another trading post built/ch19|t|Another house was built/|k|A fight with the Crows until the arrows ran out
tw20|p|Two Arrow’s large dirt lodge/tw20~l|p|Two Arrow given a war dress/tw20|p|Two Arrows built a medicine lodge/|k|A Crow village of a hundred lodges taken/|i|Glue froze to death
me21|s|A large ball of fire, hissing/me21|s|A brilliant meteor fell/me21|s|A meteor exploded with great noise/|t|First whisky, as much as they could drink/me21|s|A large roaring star fell
ft22|t|Trading store at Little Missouri/ft22|t|Big Leggings built a trading house/ft22|t|Trading post at Little Missouri/|k|Dog took seventy horses/|i|A man found dead outside the village
re23|t|Whites and Dakotas fight the Rees/re23|t|White soldiers first seen here/re23|t|U.S. troops fight the Rees/re23|t|Much corn from the Ree villages/re23|t|Joined the whites against the Rees
sw24|k|Little Swan’s father lost all his horses/sw24|k|Swan had all his horses killed/sw24|k|Swan had twenty horses killed/mg24~a|k|A man killed from afar by a thrown bullet/mg24|k|A man killed by a thrown spider web
fl25|s|The river floods the camp/fl25|s|Great flood of the Missouri, many drowned/fl25|s|Thirty lodges drowned by the Missouri/fl25|s|The icy Missouri floods the village/fl25|s|Many drowned in a bend of the Missouri
bu26|i|All who ate of one buffalo died/bu26~l|i|A man died of dropsy/bu26|i|War party ate a buffalo and died/|t|The Good White Man’s brother came/|p|Commemoration of the dead
ar27|k|A stabbed man’s arm shrivels/ar27|k|Dead Arm stabbed/ar27|k|A Minneconjou wounded with a knife/|s|Very deep snow/|k|Crier shot in a fight with the Mandans
ch28|t|Chardran builds a house/ch28|t|Shardran builds a dirt lodge//an28|b|Many antelope driven into a corral/an28|b|Many antelope driven into a corral
|k|A Dakota found dead in a canoe/ba29|k|Bad Spike killed a man with an arrow/ba29~s|k|A Yanktonai killed by “Bad Arrows”/sf29|k|Striped Face killed his son-in-law/sf29|k|Spotted Face stabbed his son-in-law
bb30|k|Twenty Crows killed at Bear Butte/bb30|k|23 Crows killed/bb30|k|21 killed at Bear Butte/|t|First wagons seen/bb30~c|k|Many Crows killed in the snow
le31|t|Two white men killed by a white man/le31|t|Le Beau, a white man, killed another/le31|t|Le Beau killed one of his men/rl31|t|Red Lake’s house burned, he was killed/le31~c|t|Gray Eyes, a white man, shot his worker
lh32|i|Lone Horn’s father broke a leg/lh32|i|Lone Horn’s leg was broken/lh32|i|Lone Horn’s father broke a leg/|k|A Gros Ventre village taken/|k|Standing Bull’s horses killed
st33|s|Many stars fell/st33|s|The stars fell/st33|s|Magnificent showers of meteors/st33|s|The stars moved around/st33|s|It rained stars
mh34~f|k|A Ree killed by a Dakota/mh34|k|Medicine Hide, a chief, killed/mh34|k|A medicine man killed by Rees/cy34|k|At war with the Cheyennes/cy34|k|Fought with the Cheyennes
ld35~f|k|Lame Deer killed by a Dakota/ld35|k|Lame Deer shot a Crow/ld35|k|Lame Deer shot an Assiniboine/fb35|b|A very fat buffalo bull killed/fb35|b|A very fat buffalo bull killed
fm36|k|Father of the Mandans died/fm36|k|Band’s Father, a chief, died/fm36|k|The Breast, of the Two Kettles, died/ic36|s|Fight with the Pawnees on the ice/ic36|s|Fight with the Pawnees across the ice
el37|b|Many elk and deer killed/el37|b|A hundred elk killed/el37|b|A hundred elk killed/pc37|k|Paints His Cheeks Red killed/pc37|k|Paints His Face Red killed
ih38|p|A lodge built for the winter/ih38|p|Dirt lodge built for Iron Horn/ih38|p|Iron Horn built a dirt lodge/wp38~a|k|Spotted Horse carried the war pipe/wp38|k|Crazy Dog carried the war pipe
ap39|k|Twenty Arapaho lodges destroyed/ap39~l|k|A Snake village destroyed/ap39|k|Seven Arapaho lodges destroyed/|k|Left-Handed Big Nose killed/|k|Two Crows killed on a trail
pc40|p|Peace with the Cheyennes/pc40|p|Peace with the Cheyennes/pc40|p|Peace with the Cheyennes/hs40~a|k|200 horses taken from the Flat Heads/hs40|k|Many horses taken from the Snakes
fe41|k|Feather in the Ear took horses/fe41|k|Feather in the Ear took thirty ponies/fe41|k|Feather in His Ear took nineteen horses/og41|k|A drunken quarrel divides the Oglala/og41|k|A drunken quarrel among the Oglala
wa42|k|A chief tries to make war/wa42|k|One Feather raised a war party/wa42|k|Feather in the Ear called for warriors/fr42|k|Feather Ear Rings killed/wa42~c|k|Lone Feather took the war path
bf43|b|Buffalo scarce; medicine brings them/bf43|b|Medicine made to bring the buffalo/bf43|b|No buffalo; medicine made/ma43|p|Medicine arrow won back for the Cheyennes/ma43|p|Medicine arrow won back from the Pawnees
|k|Mandans wintered in the Black Hills/pf44|p|The Minneconjous built a pine fort/pf44~s|s|Heavy snow; corrals built for ponies/mc44|k|Male Crow killed/|k|Crazy Horse went to war
pb45|b|Much feasting/pb45|b|Plenty of buffalo meat/pb45|b|Great quantities of buffalo meat/wb45|k|White Bull and thirty others killed/wb45|k|White Bull and many others killed
br46|k|Broken Leg died/br46|k|Broken Leg died/br46|k|Broken Leg died/|p|A great feast with presents/|k|Long Pine killed
tm47|k|Two Minneconjous killed/tm47|k|Two Man killed/tm47|k|Two Minneconjous killed/il47|s|Legs broken on the ice/il47|s|Riders thrown in deep snow, legs broken
hb48|k|Humpback killed/hb48|k|Humpback killed/hb48|k|Broken Back killed/cp48|k|A Crow prisoner was killed/cp48|k|A Crow prisoner was killed
ho49|k|Crows took all the horses/ho49|k|Crows took a great herd/ho49|k|Crows took 200 horses/cr49|i|Many died of cramps (cholera)/|k|Making the Hole took horses
ow50|b|A buffalo cow with an old woman inside/ow50|b|A buffalo with a human figure inside/ow50|b|An old woman found inside a buffalo/|k|Wolf Robe killed/sp50|i|Many died of smallpox
pe51|p|Peace with the Crows/pe51|p|Peace with the Crows/pe51|p|Peace with the Crows/an51|t|First annuities received/an51|t|Many goods given at Fort Laramie
en52|p|An enemy chief enters, peace pipe smoked/en52|p|Nez Percés came at midnight/en52|p|An enemy entered and was not killed/|k|The Cheyennes call for war/|p|Medicine made over a skull
bl53|t|Spanish blankets brought by traders/bl53|t|Spanish blankets first brought/bl53|t|Spanish blankets first seen/ad53|i|Antelope Dung broke his neck/ad53|i|Antelope Dung broke his neck
cb54~g|k|Brave Bear killed by Blackfeet/cb54~g|k|Brave Bear killed/cb54~g|k|Brave Bear killed by Blackfeet/cb54|k|Conquering Bear killed by soldiers/cb54|k|Brave Bear killed in a quarrel over a calf
ha55|t|General Harney makes a treaty/ha55|t|General Harney makes peace/ha55|t|Peace with General Harney/|k|A war party’s feet froze/|k|Torn Belly and his wife killed
fh56~f|k|Four Horns, a great warrior/fh56|p|Four Horn made calumet man/fh56~s|p|Red Fish’s Son danced the calumet/|t|Annuities at Raw Hide Butte/|b|Plenty of buffalo meat
cw57|k|A Crow woman killed/cw57|k|A Crow woman killed/cw57|k|A Crow visitor killed/|t|Little Gay, a trader, killed by gunpowder/tc57|k|Ten Crows surrounded and killed
lh58|p|Lone Horn makes medicine/lh58|p|Lone Horn made buffalo medicine/lh58|p|Lone Horn made medicine/|p|Peace with the Pawnees/bl53~c|t|Mexican blankets bought of John Richard
bc59|k|Big Crow killed/bc59|k|Big Crow killed by Crows/bc59|k|Big Crow killed by Crows/|i|Broken Arrow broke his neck/|k|Black Shield took the war path
ek60|p|Elk Who Shows Himself makes medicine/ek60|p|An elk and a white buffalo head/ek60~s|p|Red Fish’s Son made medicine/|i|Two Face burnt by his powder horn/|b|Many antelope driven into a pen
bp61|b|Buffalo very plenty/bp61|b|Buffalo tracks close to the tipis/bp61|b|Unusual abundance of buffalo/|k|Spider killed by Pawnees/|k|Young Rabbit killed by Red Cloud
rf62~f|k|Red Plume kills an enemy/rf62|k|Red Feather killed/rf62|k|Red Feather, an Assiniboine, killed/bo62|k|Crows attacked an Oglala boy/bo62|k|Crows attacked a boy in camp
ek63|k|Eight killed on the Yellowstone/ek63|k|Eight killed/ek63|k|Eight killed by Crows/ek63|k|Raid on the Crows, who killed eight/ek63|k|Eight killed by Crows
fc64|k|Four Crows caught and killed/fc64|k|Four Crows killed/fc64|k|Four Crows killed/bd64|t|Bird, a white trader, killed/bd64|t|Bird, a white trader, killed
hd65|s|Many horses died/hd65|s|Horses died for want of grass/hd65|s|Many horses lost in the snow/|t|Peace with General Maynadier/hd65|s|Horses starved in deep snow
ls66~f|k|Little Swan, a great warrior/ls66|k|Swan, a chief’s father, died/ls66|k|Swan, a chief, died/hw66|t|A hundred soldiers killed at Fort Kearny/|k|Lone Bear killed in battle
|p|Much medicine made/pt67|t|Flags from the Peace Commission/pt67|t|Peace with General Sherman/|t|A wagon train taken/pt67~c|t|Blankets given at Fort Laramie
be68|t|First beef from the Government/be68|t|Texas cattle brought in/be68|t|Plenty of white men’s cattle/ml68|i|Starving, they sold mules and horses/ml68|i|Starving, they sold mules and horses
ec69~f|s|Eclipse of the moon/ec69|s|Eclipse of the sun/ec69|s|Eclipse of the sun/|k|Tall Bull killed by soldiers/|t|John Richard shot a soldier
|k|The Flame’s son killed by Rees/bt70|k|Battle with the Crows/bt70|k|Thirty Crows surrounded and killed/hb70|k|High Back Bone killed/hb70|k|High Back Bone killed`;
export const START = 1800;
/** COUNTS[k][i]: entry of keeper k (F, L, S, A, C) for winter 1800 + i: { code, tag, kind, text } or null. */
export const COUNTS = (() => {
  const lines = RAW.trim().split('\n'), out = { F: [], L: [], S: [], A: [], C: [] };
  lines.forEach((line) => line.split('/').forEach((cell, j) => { if (!cell) { out['FLSAC'[j]].push(null); return; } const [c, kind, text] = cell.split('|'), [code, tag = ''] = c.split('~'); out['FLSAC'[j]].push({ code, tag, kind, text }); }));
  return out;
})();
/** John No Ears: the year written beside the entry, and our code. A year that is not listed has an entry without a counterpart. */
export const NOEARS = { 1801: 'px01~n', 1802: 'gw', 1803: 'sh02', 1804: 'cu03', 1805: 'ca04', 1806: 'eg05', 1807: 'ea06', 1808: 'rs07', 1810: 'lb09', 1811: 'hf10', 1813: 'fw12~n', 1814: 'ki14', 1815: 'ho15', 1816: 'sh16', 1817: 'ch17', 1818: 'ep18', 1819: 'ch19', 1820: 'tw20', 1821: 'me21', 1823: 're23', 1824: 'mg24~n', 1825: 'fl25', 1829: 'sf29', 1831: 'rl31~n', 1832: 'lh32', 1833: 'st33', 1834: 'cy34~n', 1835: 'fb35', 1836: 'ic36', 1837: 'pc37', 1842: 'fr42~n', 1844: 'mc44', 1848: 'cp48', 1849: 'cr49', 1850: 'sp50', 1851: 'an51', 1854: 'cb54', 1857: 'tc57', 1859: 'bc59', 1862: 'bo62', 1863: 'ek63', 1864: 'fc64', 1865: 'hd65', 1866: 'hw66', 1870: 'hb70~n' };
/** Our names for the events of John No Ears that have a counterpart. */
export const EVENT = { px01: 'a year of sickness', gw: 'a good white man came', sh02: 'shod horses', cu03: 'curly horses', ca04: 'songs over each other', eg05: 'eight killed', ea06: 'eagle hunters killed', rs07: 'the man with a red shirt', lb09: 'Little Beaver’s lodge burned', hf10: 'horses with ornaments on their tails', fw12: 'the father of Big Road killed', ki14: 'a Kiowa killed by a blow', ho15: 'a winter in a big lodge', sh16: 'still in the big lodge', ch17: 'a house of dried limbs', ep18: 'a year of sickness', ch19: 'another trading house', tw20: 'Two Arrows', me21: 'a sounding star', re23: 'much bad corn', mg24: 'a killing by supernatural means', fl25: 'people drowned', sf29: 'Spotted Face killed a man', rl31: 'a burning at a lake (wording unclear)', lh32: 'Lone Horn broke his leg', st33: 'the shooting of the stars', cy34: 'a Cheyenne killed', fb35: 'a fat buffalo', ic36: 'ice', pc37: 'the man with half his face painted red', fr42: 'Feather Ear Ring', mc44: 'He Crow killed', cp48: 'a prisoner killed', cr49: 'cramps', sp50: 'smallpox', an51: 'a big issue of annuities', cb54: 'the killing of Conquering Bear', tc57: 'ten Crows killed', bc59: 'Big Crow killed', bo62: 'an attack on a boy', ek63: 'eight killed', fc64: 'four Crows killed', hd65: 'the horses died', hw66: 'one hundred white men killed', hb70: 'a killing (High Back Bone?)' };

// SHIJI: the four passages on the feast at Hongmen, classical Chinese text in the public domain, from the punctuated edition of Chinese
//   Wikisource (contributors, CC BY-SA 4.0), read 24 December 2026. In chapter 95 the variant 屏 of that edition is used.
export const SHIJI = {
  7: '沛公左司馬曹無傷使人言於項羽曰：「沛公欲王關中，使子嬰為相，珍寶盡有之。」項羽大怒，曰：「旦日饗士卒，為擊破沛公軍！」當是時，項羽兵四十萬，在新豐鴻門，沛公兵十萬，在霸上。范增說項羽曰：「沛公居山東時，貪於財貨，好美姬。今入關，財物無所取，婦女無所幸，此其志不在小。吾令人望其氣，皆為龍虎，成五采，此天子氣也。急擊勿失。」楚左尹項伯者，項羽季父也，素善留侯張良。張良是時從沛公，項伯乃夜馳之沛公軍，私見張良，具告以事，欲呼張良與俱去。曰：「毋從俱死也。」張良曰：「臣為韓王送沛公，沛公今事有急，亡去不義，不可不語。」良乃入，具告沛公。沛公大驚，曰：「為之柰何？」張良曰：「誰為大王為此計者？」曰：「鯫生說我曰『距關，毋內諸侯，秦地可盡王也』。故聽之。」良曰：「料大王士卒足以當項王乎？」沛公默然，曰：「固不如也，且為之柰何？」張良曰：「請往謂項伯，言沛公不敢背項王也。」沛公曰：「君安與項伯有故？」張良曰：「秦時與臣游，項伯殺人，臣活之。今事有急，故幸來告良。」沛公曰「孰與君少長？」良曰：「長於臣。」沛公曰「君為我呼入，吾得兄事之。」張良出，要項伯。項伯即入見沛公。沛公奉巵酒為壽，約為婚姻，曰：「吾入關，秋豪不敢有所近，籍吏民，封府庫，而待將軍。所以遣將守關者，備他盜之出入與非常也。日夜望將軍至，豈敢反乎！願伯具言臣之不敢倍德也。」項伯許諾。謂沛公曰：「旦日不可不蚤自來謝項王。」沛公曰：「諾。」於是項伯復夜去，至軍中，具以沛公言報項王。因言曰：「沛公不先破關中，公豈敢入乎？今人有大功而擊之，不義也，不如因善遇之。」項王許諾。沛公旦日從百餘騎來見項王，至鴻門，謝曰：「臣與將軍戮力而攻秦，將軍戰河北，臣戰河南，然不自意能先入關破秦，得復見將軍於此。今者有小人之言，令將軍與臣有郤。」項王曰：「此沛公左司馬曹無傷言之；不然，籍何以至此。」項王即日因留沛公與飲。項王、項伯東嚮坐。亞父南嚮坐。亞父者，范增也。沛公北嚮坐，張良西向侍。范增數目項王，舉所佩玉玦以示之者三，項王默然不應。范增起，出召項莊，謂曰：「君王為人不忍，若入前為壽，壽畢，請以劍舞，因擊沛公於坐，殺之。不者，若屬皆且為所虜。」莊則入為壽，壽畢，曰：「君王與沛公飲，軍中無以為樂，請以劍舞。」項王曰：「諾。」項莊拔劍起舞，項伯亦拔劍起舞，常以身翼蔽沛公，莊不得擊。於是張良至軍門，見樊噲。樊噲曰：「今日之事何如？」良曰：「甚急。今者項莊拔劍舞，其意常在沛公也。」噲曰：「此迫矣，臣請入，與之同命。」噲即帶劍擁盾入軍門。交戟之衛士欲止不內，樊噲側其盾以撞，衛士仆地，噲遂入，披帷西向立，瞋目視項王，頭髪上指，目眥盡裂。項王按劍而跽曰：「客何為者？」張良曰：「沛公之參乘樊噲者也。」項王曰：「壯士，賜之巵酒。」則與斗巵酒。噲拜謝，起，立而飲之。項王曰：「賜之彘肩。」則與一生彘肩。樊噲覆其盾於地，加彘肩上，拔劍切而㗖之。項王曰：「壯士，能復飲乎？」樊噲曰：「臣死且不避，巵酒安足辭！夫秦王有虎狼之心，殺人如不能舉，刑人如恐不勝，天下皆叛之。懷王與諸將約曰『先破秦入咸陽者王之』。今沛公先破秦入咸陽，豪毛不敢有所近，封閉宮室，還軍霸上，以待大王來。故遣將守關者，備他盜出入與非常也。勞苦而功高如此，未有封侯之賞，而聽細說，欲誅有功之人。此亡秦之續耳，竊為大王不取也。」項王未有以應，曰：「坐。」樊噲從良坐。坐須臾，沛公起如廁，因招樊噲出。沛公已出，項王使都尉陳平召沛公。沛公曰：「今者出，未辭也，為之柰何？」樊噲曰：「大行不顧細謹，大禮不辭小讓。如今人方為刀俎，我為魚肉，何辭為。」於是遂去。乃令張良留謝。良問曰：「大王來何操？」曰：「我持白璧一雙，欲獻項王，玉斗一雙，欲與亞父，會其怒，不敢獻。公為我獻之」張良曰：「謹諾。」當是時，項王軍在鴻門下，沛公軍在霸上，相去四十里。沛公則置車騎，脫身獨騎，與樊噲、夏侯嬰、靳彊、紀信等四人持劍盾步走，從酈山下，道芷陽閒行。沛公謂張良曰：「從此道至吾軍，不過二十里耳。度我至軍中，公乃入。」沛公已去，閒至軍中，張良入謝，曰：「沛公不勝桮杓，不能辭。謹使臣良奉白璧一雙，再拜獻大王足下；玉斗一雙，再拜奉大將軍足下。」項王曰：「沛公安在？」良曰：「聞大王有意督過之，脫身獨去，已至軍矣。」項王則受璧，置之坐上。亞父受玉斗，置之地，拔劍撞而破之，曰：「唉！豎子不足與謀。奪項王天下者，必沛公也，吾屬今為之虜矣。」沛公至軍，立誅殺曹無傷',
  8: '沛公左司馬曹無傷聞項王怒，欲攻沛公，使人言項羽曰：「沛公欲王關中，令子嬰為相，珍寶盡有之。」欲以求封。亞父勸項羽擊沛公。方饗士，旦日合戰。是時項羽兵四十萬，號百萬。沛公兵十萬，號二十萬，力不敵。會項伯欲活張良，夜往見良，因以文諭項羽，項羽乃止。沛公從百餘騎，驅之鴻門，見謝項羽。項羽曰：「此沛公左司馬曹無傷言之。不然，籍何以生此！」沛公以樊噲、張良故，得解歸。歸，立誅曹無傷',
  55: '項羽至鴻門下，欲擊沛公，項伯乃夜馳入沛公軍，私見張良，欲與俱去。良曰：「臣為韓王送沛公，今事有急，亡去不義。」乃具以語沛公。沛公大驚，曰：「為將奈何？」良曰：「沛公誠欲背項羽邪？」沛公曰：「鯫生敎我距關無內諸侯，秦地可盡王，故聽之。」良曰：「沛公自度能卻項羽乎？」沛公默然良久，曰：「固不能也。今為奈何？」良乃固要項伯。項伯見沛公。沛公與飲為壽，結賓婚。令項伯具言沛公不敢倍項羽，所以距關者，備他盜也。及見項羽後解，語在項羽事中',
  95: '項羽在戲下，欲攻沛公。沛公從百餘騎因項伯面見項羽，謝無有閉關事。項羽既饗軍士，中酒，亞父謀欲殺沛公，令項莊拔劍舞坐中，欲擊沛公，項伯常屏蔽之。時獨沛公與張良得入坐，樊噲在營外，聞事急，乃持鐵盾入到營。營衛止噲，噲直撞入，立帳下。項羽目之，問為誰。張良曰：「沛公參乘樊噲。」項羽曰：「壯士。」賜之卮酒彘肩。噲既飲酒，拔劍切肉食，盡之。項羽曰：「能復飲乎？」噲曰：「臣死且不辭，豈特卮酒乎！且沛公先入定咸陽，暴師霸上，以待大王。大王今日至，聽小人之言，與沛公有隙，臣恐天下解，心疑大王也。」項羽默然。沛公如廁，麾樊噲去。既出，沛公留車騎，獨騎一馬，與樊噲等四人步從，從閒道山下歸走霸上軍，而使張良謝項羽。項羽亦因遂已，無誅沛公之心矣。是日微樊噲奔入營譙讓項羽，沛公事幾殆',
};
