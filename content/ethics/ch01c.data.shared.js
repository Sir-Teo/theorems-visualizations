// Which of seven behaviours were found praised in 60 societies: bare facts read from the dots of Table 3 in
// O. S. Curry, D. A. Mullins, H. Whitehouse, "Is It Good to Cooperate?", Current Anthropology 60 (1), 2019, 47–69, doi:10.1086/701478
// (article © The Wenner-Gren Foundation; its table and text are not reproduced). 1 = at least one paragraph coded as praise,
// 0 = nothing coded, which is not disapproval. Column totals agree with the printed ones. The table prints "Ifagao" for Ifugao.
/** Columns: kin, group, reciprocity, bravery, respect, fairness (dividing), property. */
export const REGIONS = [
  ['Sub-Saharan Africa', 'Akan 1111101, Azande 1011101, Bemba 1100101, Dogon 0110101, Ganda 1011001, Lozi 1110111, Maasai 1111011, Mbuti 1100001, Tiv 1110101'],
  ['Circum-Mediterranean', 'Amhara 1111101, Hausa 1110111, Highland Scots 1110100, Kanuri 1010101, Kurds 1111101, Libyan Bedouin 1111111, Saami 1110011, Serbs 1100001, Shulh 1100001, Somali 0000100, Wolof 1011101'],
  ['East Eurasia', 'Andamans 0011001, Central Thai 1110101, Chukchee 1011101, Garo 1011101, Khasi 0000001, Korea 1111101, Santal 0110001, Sinhalese 1100011, Taiwan Hokkien 1111111, Yakut 1100101'],
  ['Insular Pacific', 'Aranda 0111001, Chuuk 1111101, Eastern Toraja 1111101, Iban 1101101, Ifugao 1111000, Kapauku 1111011, Lau Fijians 0011000, Tikopia 1110101, Trobriands 1110101'],
  ['South America', 'Aymara 1010001, Bahia Brazilians 1011111, Bororo 0100001, Guarani 0011100, Kogi 1110101, Kuna 1100101, Mataco 0101001, Ona 1111101, Saramaka 1100000, Tukano 1111001, Yanoama 1000001'],
  ['North America', 'Blackfoot 1111101, Copper Inuit 1111001, Hopi 1101101, Iroquois 1111101, Klamath 0010101, Ojibwa 1111101, Pawnee 0101001, Tarahumara 1010001, Tlingit 1111001, Tzeltal 0100001'],
];
/** Paragraphs coded as praise and as blame (Table 2), and the first agreement (Cohen’s kappa) between two sets of codes (p. 53). */
export const PRAISE = [214, 127, 151, 101, 133, 17, 218], BLAME = [0, 0, 0, 0, 0, 0, 1], KAPPA = [0.52, 0.47, 0.66, 0.65, 0.56, 0.14, 0.75];
