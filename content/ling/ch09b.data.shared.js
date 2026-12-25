// Data for LING 9.4, 9.5, 9.6 and 9.12.
// Extract from IE-CoR 1.1, "Indo-European Cognate Relationships", Heggarty, Anderson & Scarborough (eds.), https://github.com/lexibank/iecor, Creative Commons Attribution 4.0 (CC BY 4.0).
// Changes by us: 11 living and some older languages of 160; cognate sets renumbered within each meaning; counts of kept and lost words made by us. List membership matched through the concept numbers of Concepticon (CC BY 4.0).
/** 170 meanings, one per line: meaning; list (1 = in the Swadesh list of 1952, 2 = in that of 1955, 3 = both, 0 = neither); number of different cognate sets in 108 modern languages; words of the 11 languages of LANGS.
    A word is form#set. "#1*2" is a known loan: set 1 was borrowed from set 2; "#1*" is a loan from outside this table. Several usual words are separated by "/". */
export const LANGS = ['English', 'German', 'Dutch', 'Danish', 'Swedish', 'French', 'Italian', 'Spanish', 'Russian', 'Polish', 'Hindi'];
export const WORDS = `ash;3;26;ashes#1|Asche#1|as#1|aske#1|aska#1|cendre#2|cenere#2|ceniza#2|pépel#3|popiół#3|rākha#4
back;1;35;back#1|Rücken#2|rug#2|ryg#2|rygg#2|dos#3|schiena#4*|espalda#5*|spina#6|plecy#7|pīṭha#8
bad;1;60;bad#1|schlecht#2|slecht#2|dårlig#3|dålig#3|mauvais#4|cattivo#5|malo#4|plohoj#6|zły#7|k̲h̲arāba#8*
bark;3;38;bark#1*2|Rinde#3|schors#4*5||bark#6|écorce#5|corteccia#5|corteza#5|kora#7|kora#7|chāla#8*
belly;3;38;stomach#1*|Bauch#2|buik#2|mave#3|mage#3|ventre#4|pancia#5|barriga#6*|život#7|brzuch#8|peṭ#9
big;3;39;big#1|groß#2|groot#2|stor#3|stor#3|grand#4|grande#4|grande#4|bol'šoj#5|duży#6|baṛā#7
bird;3;27;bird#1|Vogel#2|vogel#2|fugl#2|fågel#2|oiseau#3|uccello#3|ave#3/pájaro#4|ptica#5|ptak#5|ciṛiyā#6
bite;3;38;bite#1|beißen#1|bijten#1|bide#1|bita#1|mordre#2|mordere#2|morder#2|kusat'#3|gryźć#4|kāṭanā#5
black;3;21;black#1|schwarz#2|zwart#2|sort#2|svart#2|noir#3|nero#3|negro#3|čërnyj#4|czarny#4|kālā#5*
blood;3;15;blood#1|Blut#1|bloed#1|blod#1|blod#1|sang#2|sangue#2|sangre#2|krov'#3|krew#3|k̲h̲ūna#4*5
bone;3;22;bone#1|Knochen#2|bot#3|knogle#4*|ben#1|os#5|osso#5|hueso#5|kost'#6|kość#6|haḍḍī#7
chest;0;35;chest#1*|Brust#2|borst#2|bryst#2|bröst#2|poitrine#3|petto#3|pecho#3|grud'#4|pierś#5|chātī#6
breathe;1;31;breathe#1|atmen#2|ademen#2|ånde#3|andas#3|respirer#4|respirare#4|respirar#4|dyšat'#5|oddychać#5|sām̐sa lenā#6
burn;2;21;burn#1|brennen#1|branden#1|brænde#1|brinna#1|brûler#2|bruciare#3|quemarse#4|goret'#5|palić się#6|jalnā#7
cloud;3;32;cloud#1|Wolke#2|wolk#2|sky#3|moln#4|nuage#5|nuvola#5|nube#5|oblako#6*7|chmura#8|bādal#9
cold;2;23;cold#1|kalt#1|koud#1|kold#1|kall#1|froid#2|freddo#2|frío#2|holodnyj#3|zimny#4|ṭhaṇḍā#5
come;3;14;come#1|kommen#1|komen#1|komme#1|komma#1|venir#1|venire#1|venir#1|prijti#2|przyjść#2|ānā#1
count;1;25;count#1*2|zählen#3|tellen#3|tælle#3|räkna#4*|compter#2|contare#2|contar#2|sčitat'#5|liczyć#6|ginanā#7
day;1;12;day#1|Tag#1|dag#1|dag#1|dag#1|jour#2|giorno#2|día#2|den'#2|dzień#2|dina#2
die;3;7;die#1*2|sterben#3|sterven#3/doodgaan#2|dø#2|dö#2|mourir#4|morire#4|morir#4|umeret'#4|umrzeć#4|maranā#4
dig;1;30;dig#1*|graben#2|graven#2|grave#2|gräva#2|creuser#3|scavare#4|cavar#4|kopat'#5|kopać#5|khodanā#6
dirty;1;69;dirty#1*2|schmutzig#3|vies#4|snavset#5*|smutsig#6*3|sale#7*8|sporco#9|sucio#10|grâznyj#11|brudny#12|gandā#13
dog;3;24;dog#1|Hund#2|hond#2|hund#2|hund#2|chien#2|cane#2|perro#3|sobaka#4*2|pies#5|kuttā#6
drink;3;11;drink#1|trinken#1|drinken#1|drikke#1|dricka#1|boire#2|bere#2|beber#2|pit'#2|pić#2|pīnā#2
dry;3;16;dry#1|trocken#1|droog#1|tør#2|torr#2|sec#3|asciutto#4|seco#3|suhoj#5|suchy#5|sūkhā#5
dust;1;39;dust#1|Staub#2|stof#2|støv#3*2|damm#4|poussière#5|polvere#5|polvo#5|pyl'#6|pył#6|dhūl#7
ear;3;5;ear#1|Ohr#1|oor#1|øre#1|öra#1|oreille#1|orecchio#1|oreja#1|uho#1|ucho#1|kāna#2
earth;3;29;earth#1|Erde#1|aarde#1|jord#1|jord#1|terre#2|terra#2|tierra#2|zemlâ#3|ziemia#3|zamīn#4*
eat;3;13;eat#1|essen#1|eten#1|spise#2*|äta#1|manger#3|mangiare#3|comer#1|est'#1|jeść#1|khānā#4
egg;3;18;egg#1*2|Ei#2|ei#2|æg#2|ägg#2|oeuf#2|uovo#2|huevo#2|âjco#2|jajko#2|aṇḍā#3
eye;3;12;eye#1|Auge#1|oog#1|øje#1|öga#1|oeil#1|occhio#1|ojo#1|glaz#2|oko#1|āṅkh#1
fall;1;34;fall#1|fallen#1|vallen#1|falde#1|falla#1|tomber#2|cadere#3|caer#3|upast'#4|spaść#4|girnā#5
far;1;16;far#1|weit#2|ver#1|langt væk#3|långt borta#3|loin#3|lontano#3|lejos#4|daleko#3|daleko#3|dūr#5
fear;1;32;be scared#1*|Angst haben#2|bang zijn#2|være bange#3*|vara rädd#4|avoir peur#5|avere paura#5|tener miedo#6|boât'sâ#7|bać się#7|ḍaranā#8
feather;3;20;feather#1|Feder#1|veer#1|fjer#1|fjäder#1|plume#2|piuma#2|pluma#2|pero#3|pióro#3|pāṅkha#4
fight;1;50;fight#1|kämpfen#2*|vechten#1|slås#3|slåss#3|se battre#4|combattere#4|pelearse#5|borot'sâ#6|walczyć#7*|laṛanā#8
nail;0;5;nail#1|Nagel#1|nagel#1|negl#1|nagel#1|ongle#1|unghia#1|uña#1|nogot'#1|paznokieć#1|nākhūna#2*1
fire;3;19;fire#1|Feuer#1|vuur#1|ild#2|eld#2|feu#3|fuoco#3|fuego#3|ogon'#4|ogień#4|āga#4
fish;3;13;fish#1|Fisch#1|vis#1|fisk#1|fisk#1|poisson#1|pesce#1|pez#1|ryba#2|ryba#2|machalī#3
five;1;1;five#1|fünf#1|vijf#1|fem#1|fem#1|cinq#1|cinque#1|cinco#1|pât'#1|pięć#1|pāñca#1
flower;1;22;flower#1*2|Blume#2|bloem#2|blomst#2|blomma#2|fleur#2|fiore#2|flor#2|cvet#3|kwiat#3|phūla#4
fly (verb);3;25;fly#1|fliegen#1|vliegen#1|flyve#1|flyga#1|voler#2|volare#2|volar#2|letet'#3|lecieć#3|uṛanā#4
fog;1;37;fog#1|Nebel#2|mist#3|tåge#4|dimma#5|brouillard#6*|nebbia#2|niebla#2|tuman#7*|mgła#3|koharā#8
foot;3;18;foot#1|Fuß#1|voet#1|fod#1|fot#1|pied#1|piede#1|pie#1|noga#2|noga#2|pām̐va#1
four;1;2;four#1|vier#1|vier#1|fire#1|fyra#1|quatre#1|quattro#1|cuatro#1|četyre#1|cztery#1|cāra#1
freeze;1;31;freeze#1|gefrieren#1|bevriezen#1|fryse#1|frysa#1|geler#2|congelarsi#2|congelarse#2|zamerzat'#3|zamarzać#3|jamanā#4
fruit;0;34;fruit#1*2|Frucht#1*2|fruit#1*2|frugt#1*2|frukt#1*2|fruit#2|frutta#2|fruta#2|frukty#3*2|owoce#4|phala#5
full;2;11;full#1|voll#1|vol#1|fuld#1|full#1|plein#1|pieno#1|lleno#1|polnyj#1|pełny#1|pūrā#1
give;3;10;give#1|geben#1|geven#1|give#1|ge#1|donner#2|dare#2|dar#2|dat'#2|dać#2|denā#2
good;3;40;good#1|gut#1|goed#1|god#1|bra#2*|bon#3|buono#3|bueno#3|horošij#4|dobry#5|acchā#6
grass;1;21;grass#1|Gras#1|gras#1|græs#1|gräs#1|herbe#2|erba#2|hierba#2|trava#3|trawa#3|ghāsa#4
green;3;22;green#1|grün#1|groen#1|grøn#1|grön#1|vert#2|verde#2|verde#2|zelënyj#3|zielony#3|harā#3
hair;0;32;hair#1|Haare#1|haar#1|hår#1|hår#1|cheveu#2|capelli#2|pelo#3|volosy#4|włosy#4|bāla#5
hand;3;10;hand#1|Hand#1|hand#1|hånd#1|hand#1|main#2|mano#2|mano#2|ruka#3|ręka#3|hātha#4
head;3;24;head#1|Kopf#2*|hoofd#1|hoved#1|huvud#1|tête#3|testa#3|cabeza#1|golova#4|głowa#4|sira#5
hear;3;22;hear#1|hören#1|horen#1|høre#1|höra#1|entendre#2|sentire#3|oír#4|slyšat'#5|słyszeć#5|sunanā#6
heart;3;12;heart#1|Herz#1|hart#1|hjerte#1|hjärta#1|cœur#1|cuore#1|corazón#1|serdce#1|serce#1|dila#2*1
heavy;1;30;heavy#1|schwer#2|zwaar#2|tung#3|tung#3|lourd#4|pesante#5|pesado#5|tâžëlyj#3|ciężki#3|bhārī#6
hit;1;43;hit#1*|schlagen#2|slaan#2|slå#2|slå#2|frapper#3*|colpire#4*|golpear#4*|udarit'#5|uderzyć#5|ṭakarānā#6
horn;2;11;horn#1|Horn#1|hoorn#1|horn#1|horn#1|corne#1|corno#1|cuerno#1|rog#2|róg#2|sīṅga#1
hunt;1;35;hunt#1|jagen#2|jagen#2|jage#3*2|jaga#3*2|chasser#4|cacciare#4|cazar#4|ohotit'sâ#5|polować#6|śikāra karanā#7*8
ice;1;28;ice#1|Eis#1|ijs#1|is#1|is#1|glace#2|ghiaccio#2|hielo#3|lëd#4|lód#4|barfa#5*
kill;3;30;kill#1|töten#2|doden#2|dræbe#3|döda#2|tuer#4|uccidere#5/ammazzare#6|matar#7|ubit'#8|zabić#8|māranā#9
knee;2;17;knee#1|Knie#1|knie#1|knæ#1|knä#1|genou#1|ginocchio#1|rodilla#2|koleno#3|kolano#3|ghuṭanā#4*
know;3;16;know#1|wissen#2|weten#2|vide#2|veta#2|savoir#3|sapere#3|saber#3|znat'#1|wiedzieć#2|jānanā#1
lake;1;31;lake#1*2|See#3|meer#4|sø#3|sjö#3|lac#2|lago#2|lago#2|ozero#5|jezioro#5|jhīla#6
laugh;1;14;laugh#1|lachen#1|lachen#1|grine#2|skratta#3|rire#4|ridere#4|reírse#4|smeât'sâ#5|śmiać się#5|ham̐sanā#6
leaf;3;22;leaf#1|Blatt#2|blad#2|blad#2|blad#2/löv#1|feuille#3|foglia#3|hoja#3|list#4|liść#4|pattā#5
left (side);1;31;left#1|links#2|links#2|venstre#3|vänster#3|gauche#4*|sinistro#5|izquierdo#6*|levyj#7|lewy#7|bāyām̐#8
leg;1;28;leg#1*2|Bein#3|been#3|ben#3|ben#3|jambe#4*|gamba#4*|pierna#5|noga#6|noga#6|ṭām̐ga#7
live;0;18;live#1|leben#1|leven#1|leve#1|leva#1|vivre#2|vivere#2|vivir#2|žit'#2|żyć#2|jīnā#2
liver;3;24;liver#1|Leber#1|lever#1|lever#1|lever#1|foie#2|fegato#2|hígado#2|pečen'#3|wątroba#4|kalejā#5
long;3;15;long#1|lang#1|lang#1|lang#1|lång#1|long#1|lungo#1|largo#2|dlinnyj#1|długi#1|lambā#3
louse;3;19;louse#1|Laus#1|luis#1|lus#1|lus#1|pou#2|pidocchio#2|piojo#2|voš'#3|wesz#3|jūm̐#4
man;2;21;man#1|Mann#1|man#1|mand#1|man#1|homme#2|uomo#2|hombre#2|mužčina#3|mężczyzna#3|ādamī#4*
meat;0;22;meat#1|Fleisch#2|vlees#2|kød#3|kött#3|viande#4|carne#5|carne#5|mâso#6|mięso#6|māṁsa#6
moon;2;14;moon#1|Mond#1|maan#1|måne#1|måne#1|lune#2|luna#2|luna#2|luna#2|księżyc#3*|cānda#4
mountain;3;27;mountain#1*2|Berg#3|berg#3|bjerg#3|berg#3|montagne#2|montagna#2|montaña#2|gora#4|góra#4|pahāṛa#5
mouth;3;32;mouth#1|Mund#1|mond#1|mund#1|mun#1|bouche#2*|bocca#2*|boca#2*|rot#3|usta#4|mum̐ha#5
name;3;5;name#1|Name#1|naam#1|navn#1|namn#1|nom#1|nome#1|nombre#1|imâ#1|imię#1|nāma#1
narrow;1;28;narrow#1|eng#2|smal#3|smal#3|smal#3|étroit#4|stretto#4|estrecho#4|uzkij#2|wąski#2|taṅga#5*6
near;1;33;near#1|nahe#1|dichtbij#2|i nærheden#1|nära#1|près#3|vicino#4|cerca#5*|blizko#6|blisko#6|pāsa#7
neck;3;32;neck#1|Hals#2|nek#1|hals#2|hals#2|cou#2|collo#2|cuello#2|šeâ#3|szyja#3|gardana#4*5
new;3;8;new#1|neu#1|nieuw#1|ny#1|ny#1|nouveau#1|nuovo#1|nuevo#1|novyj#1|nowy#1|nayā#1
night;3;7;night#1|Nacht#1|nacht#1|nat#1|natt#1|nuit#1|notte#1|noche#1|noč'#1|noc#1|rāta#2
nose;3;19;nose#1|Nase#1|neus#1|næse#1|näsa#1|nez#1|naso#1|nariz#1|nos#1|nos#1|nāka#1
old;1;24;old#1|alt#1|oud#1|gammel#2|gammal#2|vieux#3|vecchio#3|viejo#3|staryj#4|stary#4|purānā#5
one;3;5;one#1|ein#1|een#1|en#1|en#1|un#1|uno#1|uno#1|odin#1|jeden#1|eka#1
play;1;32;play#1|spielen#2|spelen#2|spille#3*2|leka#4|jouer#5|giocare#5|jugar#5|igrat'#6|grać#6|khelnā#7
pull;1;34;pull#1|ziehen#2|trekken#3|trække#4*3|dra#5|tirer#6|tirare#6|tirar#6|tânut'#7|ciągnąć#7|khīňcanā#8
push;1;59;push#1*2|schieben#3|duwen#4|skubbe#5*|skjuta#6|pousser#2|spingere#7|empujar#2|tolkat'#8|pchać#9|ḍhakelanā#10
rain;1;28;rain#1|Regen#1|regen#1|regn#1|regn#1|pluie#2|pioggia#2|lluvia#2|dožd'#3|deszcz#3|bāriś#4*
red;3;27;red#1|rot#1|rood#1|rød#1|röd#1|rouge#1|rosso#1|rojo#1|krasnyj#2|czerwony#3|lāla#4*
right (side);1;19;right#1|rechts#1|rechts#1|højre#2|höger#2|droit#1|destro#3|derecho#1|pravyj#4|prawy#4|dāyām̐#3
river;1;35;river#1*2|Fluss#3|rivier#4*2|flod#5*3|flod#5*3|rivière#2|fiume#6|río#7|reka#7|rzeka#7|nadī#8*9
root;3;24;root#1*2|Wurzel#2|wortel#2|rod#2|rot#2|racine#2|radice#2|raíz#2|koren'#3|korzeń#3|mūla#4
rotten;1;31;rotten#1*2|faul#3|rot#2|rådden#2|rutten#2|pourri#3|marcio#4|podrido#3|gniloj#5|zgniły#5|saṛā-galā#6
round;2;35;round#1|rund#2*3|rond#4*3|rund#5*|rund#5*|rond#3|tondo#3|redondo#3|kruglyj#6|okrągły#6|gola#7*
salt;1;12;salt#1|Salz#1|zout#1|salt#1|salt#1|sel#1|sale#1|sal#1|sol'#1|sól#1|namaka#2*3
sand;3;31;sand#1|Sand#1|zand#1|sand#1|sand#1|sable#2|sabbia#2|arena#3|pesok#4|piasek#4|bālū#5
say;3;35;say#1|sagen#1|zeggen#1|sige#1|säga#1|dire#2|dire#2|decir#2|skazat'#3|powiedzieć#4|bolnā#5
sea;1;21;sea#1|Meer#2|zee#1|hav#3|hav#3|mer#2|mare#2|mar#2|more#2|morze#2|samudra#4*5
see;3;21;see#1|sehen#1|zien#1|se#1|se#1|voir#2|vedere#2|ver#2|videt'#2|widzieć#2|dekhanā#3
seed;3;18;seed#1|Samen#1|zaad#1|frø#2|frö#2|graine#3|seme#1|semilla#1|semâ#1|nasiono#1|bīja#4*
sew;1;16;sew#1|nähen#2|naaien#2|sy#1|sy#1|coudre#1|cucire#1|coser#1|šit'#1|szyć#1|sīnā#1
sharp;1;25;sharp#1|scharf#1|scherp#1|skarp#1|vass#2|coupant#3*|affilato#4|afilado#4|ostryj#5|ostry#5|teza#6*7
short;1;33;short#1|kurz#2*|kort#2*|kort#3*2|kort#3*2|court#4|corto#4|corto#4|korotkij#5|krótki#5|choṭā#6
sing;1;27;sing#1|singen#1|zingen#1|synge#1|sjunga#1|chanter#2|cantare#2|cantar#2|pet'#3|śpiewać#3|gānā#4
sit;3;8;sit#1|sitzen#1|zitten#1|sidde#1|sitta#1|être assis#1|essere seduto#1|estar sentado#1|sidet'#1|siedzieć#1|baiṭhanā#2
skin;2;24;skin#1*2|Haut#3|huid#3|hud#3|hud#3|peau#4|pelle#4|piel#4|koža#5*|skóra#6|camaṛī#6
sky;1;21;sky#1*|Himmel#2|lucht#3|himmel#2|himmel#2|ciel#4|cielo#4|cielo#4|nebo#5*6|niebo#6|ākāśa#7*8/āsamāna#9*10
sleep;3;18;sleep#1|schlafen#1|slapen#1|sove#2|sova#2|dormir#3|dormire#3|dormir#3|spat'#2|spać#2|sonā#2
small;3;37;small#1|klein#2|klein#2|lille#3|liten#3|petit#4|piccolo#5|pequeño#6|malen'kij#7|mały#7|choṭā#8
smell;1;35;smell#1|riechen#2|ruiken#2|lugte#3*|lukta#3*|sentir#4|sentire#4|oler#5|čuvstvovat'#6|czuć#6|sūṅghanā#7
smoke;3;17;smoke#1|Rauch#2|rook#2|røg#2|rök#2|fumée#3|fumo#3|humo#3|dym#3|dym#3|dhuāṁ#3
smooth;1;41;smooth#1|glatt#2|glad#2|glat#3*2|slät#4|lisse#5|liscio#5|liso#5|gladkij#2|gładki#2|cikanā#6*
snake;1;29;snake#1|Schlange#2|slang#2|slange#3*2|orm#4|serpent#5|serpente#5|serpiente#5|zmeâ#6|wąż#7|sām̐pa#5
snow;1;11;snow#1|Schnee#1|sneeuw#1|sne#1|snö#1|neige#1|neve#1|nieve#1|sneg#1|śnieg#1|barfa#2*3
stand;3;21;stand#1|stehen#1|staan#1|stå#1|stå#1|être debout#2*|stare in piedi#3|estar de pie#3|stoât'#1|stać#1|khaṛā honā#4
star;3;8;star#1|Stern#1|ster#1|stjerne#1|stjärna#1|étoile#1|stella#1|estrella#1|zvezda#2|gwiazda#2|tārā#1
stick;1;52;stick#1|Stock#1|stok#1|stok#1|pinne#2|bâton#3|bastone#3|palo#4|papka#5|kij#6|lāṭhī#7
stone;3;26;stone#1|Stein#1|steen#1|sten#1|sten#1|pierre#2*3|sasso#4|piedra#2*3|kamen'#5|kamień#5|patthar#6
straight;1;30;straight#1|gerade#2|recht#3|lige#4|rak#3|droit#3|dritto#3|recto#3|prâmoj#5|prosty#6|sidhā#7
sun;3;11;sun#1|Sonne#1|zon#1|sol#1|sol#1|soleil#1|sole#1|sol#1|solnce#1|słońce#1|sūraj#2*1
swell;1;36;swell#1|schwellen#1|zwellen#1|svulme#1|svälla#1|enfler#2|gonfiare#2|hincharse#2|puhnut'#3|puchnąć#3|phūlanā#4
swim;3;26;swim#1|schwimmen#1|zwemmen#1|svømme#1|simma#1|nager#2|nuotare#2|nadar#2|plyt'#3|pływać#3|tairanā#4
tail;3;38;tail#1|Schwanz#2|staart#3|hale#4|svans#5*2|queue#6|coda#6|cola#6|hvost#7|ogon#8|puñcha#9/duma#10*11
thick;1;33;thick#1|dick#1|dik#1|tyk#1|tjock#1|épais#2|grosso#3|gordo#4|tolstyj#5|gruby#6|moṭā#7
think;0;36;think#1|denken#1|denken#1|tænke#2*1|tänka#2*1|penser#3|pensare#3|pensar#3|dumat'#4|myśleć#5|socanā#6
three;1;2;three#1|drei#1|drie#1|tre#1|tre#1|trois#1|tre#1|tres#1|tri#1|trzy#1|tīna#1
throw;1;60;throw#1|werfen#2|gooien#3|kaste#4|kasta#4|lancer#5*|tirare#6|tirar#6|brosit'#7|rzucić#8|pheṅkanā#9
tie;1;23;tie#1|binden#2|binden#2|binde#2|binda#2|attacher#3*|legare#4|atar#5|vâzat'#6|wiązać#6|bāndhanā#2
tongue;3;7;tongue#1|Zunge#1|tong#1|tunge#1|tunga#1|langue#1|lingua#1|lengua#1|âzyk#1|język#1|jībha#1
tooth;3;5;tooth#1|Zahn#1|tand#1|tand#1|tand#1|dent#1|dente#1|diente#1|zub#2|ząb#2|dām̐ta#1
tree;3;37;tree#1|Baum#2|boom#2|træ#1|träd#1|arbre#3|albero#3|árbol#3|derevo#1|drzewo#1|peṛa#4
turn;0;44;turn#1*2|drehen#3|draaien#3|dreje#4*3|vända#5|tourner#2*|girare#6*|girar#6*|povoračivat'#7|obracać#7|muṛanā#8
two;3;1;two#1|zwei#1|twee#1|to#1|två#1|deux#1|due#1|dos#1|dva#1|dwa#1|do#1
vomit;1;45;be sick#1|sich übergeben#2|overgeven#2|kaste op#3|kräkas#4|vomir#5|vomitare#5|vomitar#5|rvat'#6|zwracać#7|ulaṭī karanā#8
hot;0;17;hot#1|warm#2|warm#2|varm#2|varm#2|chaud#3|caldo#3|caliente#3|tëplyj#4|ciepły#4|garama#5*2
wash;1;21;wash#1|waschen#1|wassen#1|vaske#2*1|tvätta#3|laver#4|lavare#4|lavar#4|myt'#5|myć#5|dhonā#6
water;3;11;water#1|Wasser#1|water#1|vand#1|vatten#1|eau#2|acqua#2|agua#2|voda#1|woda#1|pānī#3
wet;1;33;wet#1|nass#2|nat#2|våd#1|våt#1/blöt#3|mouillé#4|bagnato#5*|mojado#4|mokryj#6|mokry#6|bhīgā#7/gīlā#8
white;3;23;white#1|weiß#1|wit#1|hvid#1|vit#1|blanc#2*|bianco#2*|blanco#2*|belyj#3|biały#3|safeda#4*1
wide;1;23;wide#1|breit#2|breed#2|vid#1|vid#1|large#3|largo#3|ancho#4|širokij#5|szeroki#5|cauṛā#6
wind;1;25;wind#1|Wind#1|wind#1|vind#1|vind#1|vent#1|vento#1|viento#1|veter#1|wiatr#1|havā#2*
wing;1;29;wing#1*2|Flügel#3|vleugel#3|vinge#2|vinge#2|aile#4|ala#4|ala#4|krylo#5|skrzydło#5|paṅkha#6
woman;3;32;woman#1|Frau#2|vrouw#2|kvinde#3|kvinna#3|femme#4|donna#5|mujer#6|ženŝina#3|kobieta#7|strī#8*9/aurata#10*/mahilā#11*12
forest;1;36;woods#1|Wald#2|bos#3|skov#4|skog#4|bois#5*3|bosco#5*3|bosque#6*3|les#7|las#7|jaṅgala#8
worm;1;26;worm#1|Wurm#1|worm#1|orm#1|mask#2|ver#1|verme#1|gusano#3|červâk#4|robak#5|kīṛā#6
year;1;18;year#1|Jahr#1|jaar#1|år#1|år#1|an#2|anno#2|año#2|god#3|rok#4|sāla#5*6/varṣa#7*
yellow;3;27;yellow#1|gelb#1|geel#1|gul#1|gul#1|jaune#2|giallo#3*2|amarillo#4|žëltyj#1|żółty#1|pīlā#5
ant;0;21;ant#1|Ameise#1|mier#2|myre#2|myra#2|fourmi#2|formica#2|hormiga#2|muravej#2|mrówka#2|cīṇṭī#3
thigh;0;44;thigh#1|Oberschenkel#2|dij#1|lår#3|lår#3|cuisse#4|coscia#4|muslo#5|bedro#6|udo#7|jāṅgha#8
navel;0;25;belly-button#1/belly-button#2*|Bauchnabel#3|navel#3|navle#3|navel#3|nombril#3|ombelico#3|ombligo#3|pupok#4|pępek#4|nābhi#5*
fly (insect);0;15;fly#1|Fliege#1|vlieg#1|flue#1|fluga#1|mouche#2|mosca#2|mosca#2|muha#2|mucha#2|makkhī#3
yesterday;0;15;yesterday#1|gestern#1|gisteren#1|i går#1|igår#1|hier#1|ieri#1|ayer#1|včera#2|wczoraj#2|kala#3
shadow;0;18;shadow#1|Schatten#1|schaduw#1|skygge#2|skugga#2|ombre#3|ombra#3|sombra#3|ten'#4|cień#4|chāyā#5*
house;0;32;house#1|Haus#1|huis#1|hus#1|hus#1|maison#2|casa#3|casa#3|dom#4|dom#4|ghara#5
bitter;0;26;bitter#1|bitter#1|bitter#1|bitter#2*|bitter#1|amer#3|amaro#3|amargo#3|gor'kij#4|gorzki#4|kaṛavā#5
hard;0;37;hard#1|hart#1|hard#1|hård#1|hård#1|dur#2|duro#2|duro#2|tvërdyj#3|twardy#3|kaṛā#4*
sweet;0;21;sweet#1|süss#1|zoet#1|sød#1|söt#1|sucré#2*|dolce#3|dulce#3|sladkij#4*5|słodki#5|mīṭhā#6
go;0;23;go#1|gehen#1|gaan#1|gå#1|gå#1|aller ≠ va#2|andare ≠ va#2|ir ≠ va#2|idti#3|iść#3|jānā#4
run;0;36;run#1|rennen#1/laufen#2|rennen#1|løbe#2|springa#3|courir#4|correre#4|correr#4|bežat'#5|biec#5|dauṛanā#6
carry;0;30;carry#1*|tragen#2|dragen#2|bære#3|bära#3|porter#4|portare#4|llevar#5|nosit'#6|nosić#6|le jānā#7
take;0;33;take#1*2|nehmen#3|nemen#3|tage#2|ta#2|prendre#4|prendere#4|llevar#5|vzât'#6|wziąć#6|lenā#7
hide;0;48;hide#1|verstecken#2|verstoppen#3|gemme#4|gömma#4|cacher#5|nascondere#6|esconder#6|prâtat'#7|chować#8|chipānā#9
cry;0;33;cry#1*2|weinen#3|huilen#4|græde#5|gråta#5|pleurer#6|piangere#7|llorar#6|plakat'#7|płakać#7|ronā#8
do;0;17;do#1|tun#1/machen#2|doen#1|gøre#3|göra#3|faire#1|fare#1|hacer#1|delat'#1|robić#4|karanā#5
grind;0;19;grind#1|mahlen#2|fijnmalen#2|male#2|mala#2|moudre#2|macinare#3*|moler#2|molot'#2|mleć, mielić#2|pīsanā#4
claw;2;30;claw#1|Kralle#2|klauw#1|klo#1|klo#1|griffe#3*|artiglio#4*|zarpa#5|kogot'#6|pazur#7|pan̄jā#8*9`;
/** The same 170 meanings in Old Icelandic and six later languages: form, then + (same cognate set as Old Icelandic), - (another word) or * (another word, and a known loan). */
export const NORSE_LANGS = ['Old Icelandic', 'Icelandic', 'Norwegian (Bokmål)', 'Norwegian (Nynorsk)', 'Danish', 'Swedish', 'Faroese'];
export const NORSE = `aska|aska+|aske+|oske+|aske+|aska+|øska+
bak|bak+|rygg-|rygg-|ryg-|rygg-|bak+
illr|vondur-|dårlig-|dårleg-|dårlig-|dålig-|illur+
bǫrkr|börkur+|bark+|bark+||bark-|børkur+
kviðr|kviður+|mage-|mage-|mave-|mage-|bukur-
stórr|stór+|stor+|stor+|stor+|stor+|stórur+
fugl|fugl+|fugl+|fugl+|fugl+|fågel+|fuglur+
bíta|bíta+|bite+|bite+|bide+|bita+|bíta+
svartr|svartur+|svart+|svart+|sort+|svart+|svartur+
blóð|blóð+|blod+|blod+|blod+|blod+|blóð+
bein|bein+|ben+|bein+|knogle*|ben+|bein+
brjóst|brjóst+|bryst+|bryst+|bryst+|bröst+|bróst+
anda|anda+|puste*|puste*|ånde+|andas+|anda+
brenna|brenna+|brenne+|brenne+|brænde+|brinna+|brenna+
ský|ský+|sky+|sky+|sky+|moln-|skýggj+
kaldr|kaldur+|kald+|kald+|kold+|kall+|kaldur+
koma|koma+|komme+|kome+|komme+|komma+|koma+
telja|telja+|telle+|telje+|tælle+|räkna*|telja+
dagr|dagur+|dag+|dag+|dag+|dag+|dagur+
deyja|deyja+|dø+|døy+|dø+|dö+|doyggja+
grafa|grafa+|grave+|grave+|grave+|gräva+|grava+
saurigr|skítugur-|skitten-|skitten-|snavset*|smutsig*|skitin-
hundr|hundur+|hund+|hund+|hund+|hund+|hundur+
drekka|drekka+|drikke+|drikke+|drikke+|dricka+|drekka+
þurr|þurr+|tørr+|tørr+|tør+|torr+|turrur+
dust|ryk-|støv*|støv*|støv*|damm-|dust+
eyra|eyra+|øre+|øyre+|øre+|öra+|oyra+
mold|mold+|jord-|jord-|jord-|jord-|mold+
eta|borða-|spise*|ete+|spise*|äta+|eta+
egg|egg+|egg+|egg+|æg+|ägg+|egg+
auga|auga+|øye+|auge+|øje+|öga+|eyga+
falla|falla+|falle+|falle+|falde+|falla+|falla+
fjarri|langt-|langt-|langt-|langt væk-|långt borta-|fjarur+
ugga|hræðast/vera hræddur/óttast-|frykte*|frykt*|være bange*|vara rädd-|vera ræddur-
fjǫðr|fjöður+|fjær+|fjør+|fjer+|fjäder+|fjøður+
vega|slást/berjast+|slåss+|slåss+|slås+|slåss+|sláast+
nagl|nögl+|negl+|negl+|negl+|nagel+|naglur+
eldr|eldur+|ild+|eld+|ild+|eld+|eldur+
fiskr|fiskur+|fisk+|fisk+|fisk+|fisk+|fiskur+
fimm|fimm+|fem+|fem+|fem+|fem+|fimm+
blóm|blóm+|blomst+|blome+|blomst+|blomma+|blóma+
fljúga|fljúga+|fly+|fly+|flyve+|flyga+|flúgva+
þoka|þoka+|tåke+|tåke+|tåge+|dimma-|mjørki-
fótr|fótur+|fot+|fot+|fod+|fot+|fótur+
fjórir|fjórir+|fire+|fire+|fire+|fyra+|fýra+
frjósa|frjósa+|fryse+|fryse+|fryse+|frysa+|frysta+
aldin|ávöxtur-|frukt*|frukt*|frugt*|frukt*|frukt*
fullr|fullur+|full+|full+|fuld+|full+|fullur+
gefa|gefa+|gi+|gje+|give+|ge+|geva+
góðr|góður+|god+|god+|god+|bra*|góður+
gras|gras+|gress+|gras+|græs+|gräs+|gras+
grœnn|grænn+|grønn+|grøn+|grøn+|grön+|grønur+
hár|hár+|hår+|hår+|hår+|hår+|hár+
hǫnd|hönd+|hånd+|hand+|hånd+|hand+|hond+
hǫfuð|höfuð+|hode+|hovud+|hoved+|huvud+|høvd+
heyra|heyra+|høre+|høyre+|høre+|höra+|hoyra+
hjarta|hjarta+|hjerte+|hjerte+|hjerte+|hjärta+|hjarta+
þungr|þungur+|tung+|tung+|tung+|tung+|tungur+
slá|slá+|slå+|slå+|slå+|slå+|sláa+
horn|horn+|horn+|horn+|horn+|horn+|horn+
veiða|veiða+|jakte*|jakte*|jage*|jaga*|jaga*
íss|ís+|is+|is+|is+|is+|ísur+
deyða|drepa-|drepe-|drepe-|dræbe-|döda+|drepa-
kné|kné, hné+|kne+|kne+|knæ+|knä+|knæ+
vita|vita+|vite+|vite+|vide+|veta+|vita+
vatn|vatn+|innsjø-|innsjø-|sø-|sjö-|vatn+
hlæja|hlæja+|le+|le+|grine-|skratta-|læa+
blað|blað+|blad+|blad+|blad+|blad/löv+|blað+
vinstri|vinstri+|venstre+|venstre+|venstre+|vänster+|vinstri+
fótr|fótur+|ben-|bein-|ben-|ben-|bein-
lifa|búa-|leve+|leve+|leve+|leva+|búgva-
lifr|lifur+|lever+|lever+|lever+|lever+|livur+
langr|langur+|lang+|lang+|lang+|lång+|langur+
lús|lús+|lus+|lus+|lus+|lus+|lús+
maðr|maður+|mann+|mann+|mand+|man+|maður+
kjǫt|kjöt+|kjøtt+|kjøt+|kød+|kött+|kjøt+
tungl|tungl+|måne-|måne-|måne-|måne-|máni-
fjall|fjall+|fjell+|fjell+|bjerg-|berg-|fjall+
muðr|munnur+|munn+|munn+|mund+|mun+|munnur, muður+
nafn|nafn+|navn+|namn+|navn+|namn+|navn+
þrǫngr|mjór-|trang+|trong+|smal-|smal-|trongur+
nær|nærri+|nært+|nært+|i nærheden+|nära+|nær+
háls|háls+|nakke-|nakke-|hals+|hals+|hálsur+
nýr|nýr+|ny+|ny+|ny+|ny+|nýggjur+
nótt|nótt+|natt+|natt+|nat+|natt+|nátt+
nef|nef+|nese (nase)-|nase-|næse-|näsa-|nøs-
gamall|gamall+|gammel+|gamal/gamalt+|gammel+|gammal+|gamal+
einn|einn+|en+|ein+|en+|en+|ein+
leika|leika+|leke+|leike+|spille*|leka+|spæla*
draga|draga+|dra+|dra+|trække*|dra+|draga+
skýfa|ýta-|dytte-|dytte-|skubbe*|skjuta-|skúgva+
regn|regn+|regn+|regn+|regn+|regn+|regn+
rauðr|rauður+|rød+|raud+|rød+|röd+|reyður+
hœgri|hægri+|høyre+|høgre+|højre+|höger+|høgri+
á|á+|elv-|elv-|flod*|flod*|á+
rót|rót+|rot+|rot+|rod+|rot+|rót+
fúinn|morkinn-|råtten-|roten-|rådden-|rutten-|morkin-
kringlóttr|kringlóttur+|rund*|rund*|rund*|rund*|rundur*
salt|salt+|salt+|salt+|salt+|salt+|salt+
sandr|sandur+|sand+|sand+|sand+|sand+|sandur+
segja|segja+|si+|seie+|sige+|säga+|siga+
sær|sjór+|sjø+|sjø+|hav-|hav-|sjógvur+
sjá|sjá+|se+|sjå+|se+|se+|síggja+
sáð|fræ-|frø-|frø-|frø-|frö-|fræ-
sauma|sauma+|sy+|sy+|sy+|sy+|seyma+
hvass|beittur-|skarp-|skarp-|skarp-|vass+|hvassur+
skammr|stuttur-|kort*|kort*|kort*|kort*|stuttur-
syngja|syngja+|synge+|synge+|synge+|sjunga+|syngja+
sitja|sitja+|sitte+|sitte/sitje+|sidde+|sitta+|sita+
skinn|húð-|hud-|hud-|hud-|hud-|húð-
lopt|himinn-|himmel-|himmel-|himmel-|himmel-|himmal-
sofa|sofa+|sove+|sove+|sove+|sova+|sova+
lítill|lítill+|liten+|liten+|lille+|liten+|lítil+
þefa|þefa+|lukte*|lukt*|lugte*|lukta*|lukta*
reykr|reykur+|røyk (røk)+|røyk+|røg+|rök+|roykur+
sléttr|sléttur+|glatt*|glatt*|glat*|slät+|slættur+
ormr|slanga*|slange*|slange*|slange*|orm+|ormur+
snjár|snjór+|snø+|snø+|sne+|snö+|kavi-
standa|standa+|stå+|stå+|stå+|stå+|standa+
stjarna|stjarna+|stjerne+|stjerne+|stjerne+|stjärna+|stjørna+
stafr|stafur+|pinne-|pinne-|stok-|pinne-|keppur-
steinn|steinn+|stein+|stein+|sten+|sten+|steinur+
beinn|beinn+|rett-|rett-|lige-|rak-|beinur+
sól|sól+|sol+|sol+|sol+|sol+|sól+
svella|bólgna-|hovne-|hovne-|svulme+|svälla+|hovna-
svima|synda+|svømme+|symje+|svømme+|simma+|svimja+
rófa|rófa+|hale-|hale-|hale-|svans*|hali-
þykkr|þykkur+|tykk+|tjukk+|tyk+|tjock+|tjúkkur+
hyggja|hugsa+|tenke*|tenkje/tenke*|tænke*|tänka*|hugsa+
þrír|þrír+|tre+|tre+|tre+|tre+|tríggir+
verpa|kasta-|kaste-|kaste-|kaste-|kasta-|kasta-
binda|binda+|binde+|binde+|binde+|binda+|binda+
tunga|tunga+|tunge+|tunge+|tunge+|tunga+|tunga+
tǫnn|tönn+|tann+|tann+|tand+|tand+|tonn+
tré|tré+|tre+|tre+|træ+|träd+|træ+
venda|snúa-|snu-|snu-|dreje*|vända+|venda+
tveir|tveir+|to+|to+|to+|två+|tveir+
spýja|kasta upp-|kaste opp-|kaste opp-|kaste op-|kräkas-|spýggja+
heitr|heitur+|varm-|varm-|varm-|varm-|heitur+
þvá|þvo+|vaske*|vaske*|vaske*|tvätta+|vaska*
vatn|vatn+|vann+|vatn+|vand+|vatten+|vatn+
vátr|votur+|våt+|våt+|våd+|våt/blöt+|vátur+
hvítr|hvítur+|hvit+|kvit+|hvid+|vit+|hvítur+
víðr|víður+|bred-|brei-|vid+|vid+|víður+
veðr|vindur-|vind-|vind-|vind-|vind-|vindur-
vængr|vængur+|vinge+|vinge+|vinge+|vinge+|vongur+
kona|kona+|kvinne+|kvinne+|kvinde+|kvinna+|kona, kvinna+
skógr|skógur+|skog+|skog+|skov+|skog+|skógur, skóg+
ormr|ormur+|mark-|mark-|orm+|mask-|maðkur-
ár|ár+|år+|år+|år+|år+|ár+
gulr|gulur+|gul+|gul+|gul+|gul+|gulur+
maurr|maur+|maur+|maur+|myre+|myra+|meyra+
lær|læri+|lår+|lår+|lår+|lår+|lær+
nafli|nafli+|navle+|navle+|navle+|navel+|nalvi+
fluga|fluga+|flue+|flue+|flue+|fluga+|fluga+
gær|í gær+|i går+|i går+|i går+|igår+|í gjár+
skuggi|skuggi+|skygge+|skugge+|skygge+|skugga+|skuggi+
hús|hús+|hus+|hus+|hus+|hus+|hús+
bitr|beiskur+|bitter*|bitter*|bitter*|bitter+|beiskur+
harðr|harður+|hard+|hard+|hård+|hård+|harður+
sœtr|sætur+|søt+|søt+|sød+|söt+|søtur+
fara|fara+|gå-|gå-|gå-|gå-|fara+
renna|hlaupa-|løpe-|springe-|løbe-|springa-|renna+
bera|bera+|bære+|bere+|bære+|bära+|bera+
taka|taka+|ta+|ta+|tage+|ta+|taka+
fela|fela+|gjemme-|gøyme-|gemme-|gömma-|fjala+
gráta|gráta+|gråte+|gråte+|græde+|gråta+|gráta+
gøra|gera+|gjøre+|gjere+|gøre+|göra+|gera+
mala|mala+|male+|male+|male+|mala+|mala+
kló|kló+|klo+|klo+|klo+|klo+|klógv+`;
/** Ten languages known from old texts and a later language of the same line: [old, later, age of the texts in years as set in IE-CoR (Vedic: our choice, see the page), one sign per meaning: 1 kept, 0 lost, k kept and a known loan now, l lost and a known loan now, . no word recorded]. */
export const TEN = [
  ['Latin', 'Italian', 2050, '1l01001111111011101100110111011100101011111111011101110010l1010101111l10110111l10011111100011111011011111001101100101101001101100101111l11111ll0110l11l10111101110100101ll'],
  ['Old English', 'English', 1050, '100ll001111l01011l1lll0111101l111l111111l10111l11111111111l111010l110l1111001l111101111110l110lll011111111111ll100110111110111111100111l101111111l10111110111111111ll0l111'],
  ['Old Icelandic', 'Icelandic', 800, '11011111111111111111101110110111001111111111110111111111111111011111110111111111011111111101111101111110100110011111l11111110111110111101011111101111111111111111101111111'],
  ['Old High German', 'German', 1170, '11011111110111111111101111111111001l1111111111l1111101l111111111111011111101111111111111111110111l11111111k111111111011111011101111111101011111010011111111111111110101110'],
  ['Ancient Greek', 'Greek', 2400, '001101l101011110101110011110010101101001l1l111l0100001111101000101111010111100111000101110100111101111l11000111010111111100100100111111010000ll00110100111111l111010010011'],
  ['Classical Armenian', 'Armenian', 1550, '10kk1111k11111111l0110101111111110101l11110111l11111k11111011111111k10011101111111011k011k01k111k0111111k111101111k111011111l100010k11k1110110l10111101111k11110l1l0111111'],
  ['Old Irish', 'Irish', 1250, '11010110111110l111101101101111111010111110111111011101111101011111011111111101011011111111.l111111111011111111l111111111l111111101011010111111111111l111011101111111100111'],
  ['Old Church Slavonic', 'Bulgarian', 1000, '1001l01111101111101110011111111110111111111011011111011011111111011110101.11001111011111100111111111011111011k11100111110111111.110011111011111111101011011110111101111011'],
  ['Vedic', 'Hindi', 3150, '01ll0000ll00000010010.01101l01101000l1110001101110010111l001ll0l0010001001l10001l0l101010.0ll1l10ll00l0l1l0100l0001l0l01000l00100101110010l000l0l1l00l000l10l1.l000000111l'],
  ['Middle Persian', 'Persian', 1600, '01111k01111ll11111111l1011101011111l1l11001110l110l01111l0100.0l111101111k101111011111l111.1l0111110111101001111l11l11111kl1.11.l101k110101110k0101l11k1111.1011111110111.'],
];
/** Nine pairs of living languages: 1 = a common cognate set, 0 = none (known loans kept apart from their source, as in the database). */
export const LIVING = [
  ['English', 'German', '10000001010001011010000110111011001011110101111111111101100101010010001111101011010111110001110000111011010110010000011111011101110011001001101010001111001111111110000100'],
  ['Icelandic', 'Norwegian', '10010111111101111111111110100111101111111111110111111111111101111011100111110111010110111101110100111111100111111010111101010101011111111100111011110111111111011011101111'],
  ['French', 'Italian', '10010111111110111111001101111110111111111101111111111110100111011111011111101111101111111101100101111110101111110111110110111110110011101111101111011101111110110111100100'],
  ['Spanish', 'Portuguese', '10111111011110111111110111111111010011111111111111110111110011101111111101111111100111111001011111111111111111111011111111111100110111111111111011100111011011111111111110'],
  ['Russian', 'Polish', '10010010111010001011100111111101111011111101110110111111111101110111111011110101111111111101011111110111111110011111011101011100010111111011111111010011011111110111101010'],
  ['Hindi', 'Bengali', '01101100101011010111000011101100100001111111101010100101010111101011100011011011000111111000111001011111100101101110110111011001010111001011010110110000011110001110000110'],
  ['Irish', 'Welsh', '10011110100010010100000100110100000011011100100100000111010010011001011100000001000100110000011101100001000111001000101000000100010010001100010101100100000101101010000010'],
  ['English', 'Russian', '00000000000000000000000000101000000010010000100100000000100000001000000010000001000111010000000000100001100010000000011000010000010010101000100010000010000000000000000100'],
  ['English', 'Hindi', '00000000000000001000000000000010000000010001100100000000000100001000000000000001000101010000000000000000100000000000000100000000010011001000000000000000000000000000000000'],
];
