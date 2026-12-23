# GEOL7: Seismic waves

Ten lessons with interactive views, 30 modes. Written and checked by their authors, then reviewed by separate read-only agents. **No independent human acceptance is claimed.**

## Data shipped, with licences

| Material | Source and licence | How it was taken |
| --- | --- | --- |
| Earth model ak135 (7.1, 7.3) | Read from a file in ObsPy, a package under LGPL v3; no separate licence for the numbers was found | A few layers and a thinned table of 40 rows; travel times computed here, not compared with the official tables |
| Oldham’s times (7.1, 7.3) | Oldham 1906, public domain | Typed from page images, with the records Oldham marked as doubtful |
| Two seismograms (7.2, 7.6) | EarthScope, networks II and IU, CC BY 4.0 by EarthScope’s default rule; **the networks state no licence of their own that we found** | Turned, smoothed and thinned; the page says so |
| Speeds of waves over the whole globe (7.6) | Averages made here from the maps GDM52; **no licence stated** | Only 12 derived means; the maps are not shipped |
| Croatian stations of 1909 (7.4) | Mohorovičić 1910, in the translation of 1992; no licence stated | 24 stations typed |
| Shallow survey at Koenigssee (7.4) | pyGIMLi example data, CC BY 4.0 | Repacked, values unchanged |
| Kentland section (7.5) | Robitaille and Schmitt 2024, CC BY 4.0 | Traces averaged in pairs, filtered and evened out |
| Canberra after the Sumatra earthquake (7.7, 7.8) | GEOSCOPE, CC BY 4.0 | 250 hours, filtered and thinned; instrument response not removed |
| Observed frequencies (7.7) | Reference Earth Model site of Laske and Masters; **no licence stated**, asks to be cited | A few values quoted |
| Energy shares at a boundary (7.3) | Knott 1899, scan marked CC0 | Used as a check |

## Texts read

| Text | Lessons | Part read | SHA-256 |
| --- | --- | --- | --- |
| [Poisson, Memoire sur la propagation du mouvement dans les milieux elastiques, Mem. Acad. Sci. 10 (read 11 Oct 1830), 549ff](https://archive.org/download/mmoiresdelacad10memo/mmoiresdelacad10memo_djvu.txt) | 7.1 | pp. 595-602 in OCR, p. 596 also as page image (Wikimedia Commons) | `50abddd71a93d057fbd9dc5f65928a2886b12efdda2430fb3747210df24b0aa6` |
| [Stokes, On the Dynamical Theory of Diffraction (read 1849), Math. and Phys. Papers II](https://archive.org/download/in.ernet.dli.2015.163104/) | 7.1 | pp. 246 and 259-260 (OCR). The URL is the item folder | `e3866ccf61bce1ff294ef7785d7dffe7b99db320b72c289ed79e8f634831c136` |
| [Oldham, Report on the Great Earthquake of 12th June 1897, Mem. Geol. Surv. India 29](https://archive.org/download/reportongreatea00oldhgoog/) | 7.1 | pp. about 250-253 (OCR). The URL is the item folder | `e0d259751cc8092e75e0b1008027f998582ed7410394fe51a5bfd296ec9cfbe8` |
| [Oldham, On the Propagation of Earthquake Motion to Great Distances, Phil. Trans. A 194, 135-174](https://archive.org/details/philtrans06685625) | 7.1 | pp. 135-137, 165-166 and related passages | `3e868c6ce97d53cbb77085cce57b071d1a9ddde7e1ddd7023a830c67319d3f87` |
| [Oldham, The Constitution of the Interior of the Earth, as Revealed by Earthquakes, QJGS 62, 456ff](https://archive.org/details/oldham-1906-quarterlyjournal-62190geol) | 7.1, 7.3 | All 20 pages; tables on page images. Item carries a Public Domain Mark | `0dd4178b8a41ea2f89200d4e2b13c7f696074118e22d97303609e6dedad278dd` |
| [Gutenberg, Ueber Erdbebenwellen VII A, Nachr. Ges. Wiss. Goettingen 1914, 125-176](https://gdz.sub.uni-goettingen.de/download/pdf/PPN252457811_1914/LOG_0024.pdf) | 7.1, 7.3 | Title page, pp. 148-152 and p. 176 (page images). GDZ terms: non-commercial | `3d2f9ff7b735ece9c127793bc343e988e54464e99e6dbdf56e3c99eb55d94e0b` |
| [H. F. Reid 1915, Proc. Am. Phil. Soc. 54, 290-297](https://archive.org/details/jstor-983875) | 7.1 | Whole paper (OCR) | `6effe40c8d38997d93f3068aa642fb5bb98f7dc0180ca435fa13aa46cf449372` |
| [Harold Jeffreys, RAS obituary, MacTutor, University of St Andrews](https://mathshistory.st-andrews.ac.uk/Obituaries/Jeffreys_RAS/) | 7.1 | Passages on the core (secondary source for Jeffreys 1926) | `e0918665239e82162400d12fc50a855a182d605d171e7d74890f37dd3317c3fb` |
| [Ellefsen 1993, finite-difference simulation of P-SV and SH waves, USGS OFR 93-714](https://pubs.usgs.gov/of/1993/0714/report.pdf) | 7.1 | Section 3 and Appendices C-D; some displayed formulas are lost in the OCR | `5d7e0623cece08f9d4682678e676ebddc35ee38dab01592be7337e5cde1ac6e2` |
| [Rayleigh, On Waves Propagated along the Plane Surface of an Elastic Solid (1885), Scientific Papers II art. 130, 441-447](https://archive.org/details/cu31924005544139) | 7.2 | Whole article 130 (OCR) | `cac81396e08252ef34716f2ab9f895b2e668cb8ce62499f4f619707df71cec05` |
| [Love, Some Problems of Geodynamics (Cambridge, 1911)](https://archive.org/details/someproblemsofge00loveuoft) | 7.2, 7.6 | pp. 160-164 (sections 177-181) as page images, pp. 176-177, plus searches of the OCR; public domain | `574acea60b79dcc855b972a0cfee9ac16346c87975485def64630710e0a111aa` |
| [Knott, Reflexion and Refraction of Elastic Waves, with Seismological Applications, Phil. Mag. (5) 48, 64-97](https://zenodo.org/record/1801708/files/article.pdf) | 7.3 | pp. 64-66, 72-75. Zenodo marks the scan CC0 | `44bc0d1d7908a977599dd0ddad1233c4c37184b5a22a4140dcc30ea6254041be` |
| [Zoeppritz, Ueber Erdbebenwellen VII b, Nachr. Ges. Wiss. Goettingen 1919, 66-84](https://gdz.p.sub.uni-goettingen.de/download/pdf/PPN252457811_1919/LOG_0010.pdf) | 7.3 | pp. 66-74 and 78-84 as page images | `ee34449e262f5a097946c8ad0c165ddd91142f64d7e582c07deb38e7c3ecb660` |
| [Kennett, Seismic Wave Propagation in Stratified Media, ANU E Press 2009](https://library.oapen.org/bitstream/handle/20.500.12657/33627/459524.pdf) | 7.6 | pp. 86-87 and 236-238 (section 11.2); free to read, all rights reserved | `f444e548a68b18d881938f17752f18679c0abc58b0e1aa649d4c61f8c202638a` |
| [PREM, ak135 and IASP91 model files distributed with ObsPy TauP](https://raw.githubusercontent.com/obspy/obspy/master/obspy/taup/data/ak135.tvel) | 7.1, 7.3 | All three files. Package licence LGPL v3 (obspy/LICENSE.txt); no separate licence seen for the model numbers | `6f49b58a7c34e2b1fe5d68ac529111ebd930602af0e917242d99aff3e88b52ac` |
| [AusPass ak135 page, travel-time version of the model](https://auspass.edu.au/research/ak135/ak135t.txt) | background | Header and model table; no licence stated | `8ae66baa9fd8e9b4478366cd17402346b96d164a2cd024fdc9b4d4e1bbbbcd09` |
| [Mohorovicic, Earthquake of 8 October 1909, English translation, Geofizika 9 (1992) 3-55](https://hrcak.srce.hr/file/31518) | 7.4 | Page images: tables pp. 13-18, 31, 35, 37 and method and results pp. 24-39 and 55 | `50e5f24ee56d93190fdd4f2fe6a2c259f4909cb2326523b149bae6685282e3be` |
| [Koenigssee refraction first arrivals, pyGIMLi example-data](https://raw.githubusercontent.com/gimli-org/example-data/master/traveltime/koenigsee.sgt) | 7.4 | Whole file, and the repository LICENSE (Creative Commons Attribution 4.0 International) | `cf8f6c8c79fd0f60984eefc61aff67b567b0c875f8f5c663fe904cdbf0d0414a` |
| [Ekstrom, GDM52 phase and group velocity maps, Lamont-Doherty](https://www.ldeo.columbia.edu/~ekstrom/Projects/SWP/GDM52/dispersion_maps.html) | 7.6 | Index page (hash is of that page) and 47 map files; the paper itself was not read; no licence stated | `00db52f03eb1f4950205524f525b83c80de57161452e7a5eaca83fb9981b641b` |
| [II.BFO.00 LHZ/LHN/LHE, 1 h from 2012-02-26T06:17:19, EarthScope FDSN service](https://service.earthscope.org/fdsnws/dataselect/1/query) | 7.6 | Decoded in full with a small Steim decoder; the end-sample check passed on every record | `5ee2f80204f46bee3c0ba705ab65ce0be06b31ced8ba7ac23419dd6a8dc48847` |
| [IU.KIP.00 LHZ/LH1/LH2, 80 min from 2014-05-12T18:38:36, EarthScope FDSN service](https://service.earthscope.org/fdsnws/dataselect/1/query?net=IU&sta=KIP&loc=00&cha=LH?&start=2014-05-12T18:38:36&end=2014-05-12T19:58:36) | 7.6 | Decoded in full, end-sample check passed | `5941832ef7e2d9c43e3509c10381009886786fb6d0357aa4a0ebd126c66a30c8` |
| [EarthScope, sponsored open data documentation](https://docs.earthscope.org/sponsored-open-data) | 7.6 | Licence and citation passage | `not recorded` |
| [Robitaille & Schmitt (2024), Seismic Reflection Data from the Kentland Impact Structure, Indiana (Zenodo; CC BY 4.0): README, unmigrated stack …](https://zenodo.org/records/14212172) | 7.5 | README, SEG-Y text and binary headers, both stacks, and about 1,440 of 310,176 shot traces by byte range | `not recorded` |
| [Claerbout, Basic Earth Imaging (2010), author's free edition, Stanford Exploration Project](https://sepwww.stanford.edu/sep/prof/bei11.2010.pdf) | 7.5 | sections 3.4.2-3.4.4 (PDF pages 47-49); 4.4.2 skimmed | `742e9190e0f4f9a6b25fae217051927027a5be7dd60f2fde82a54137af110a48` |
| [Dix (1955), Seismic velocities from surface measurements, Geophysics 20, 68-86 (abstract only)](https://api.openalex.org/works/doi:10.1190/1.1438126) | 7.5 | abstract | `f5409af0148bd5bb069a4ddd841dca6c877927cd81a40c1c31eef7145f44adbb` |
| [Mayne (1962), Common reflection point horizontal data stacking techniques, Geophysics 27, 927-938 (abstract only)](https://api.openalex.org/works/doi:10.1190/1.1439118) | 7.5 | abstract | `86dfc07fd0741aad3c02258ce164dde0370d1e16368ab2a2b8b15a32eaebfc52` |
| [US patent 2,732,906 (filed 1950, granted 1956)](https://patents.google.com/patent/US2732906A/en) | background | dates only, not the claims; the inventor's name was not checked in the text | `74faa6e1882bda21404cc10d196d7fefb362ab385fc3a551b30ffdc8d3b37c2b` |
| [Fessenden, Method and apparatus for locating ore-bodies, US patent 1,240,328 (filed 1917, granted 18 Sept 1917)](https://patents.google.com/patent/US1240328A/en) | 7.5 | front data, claims, parts of the description | `007898780f470a971c00bfa07634b8f6da0dec77505691c7bbba31ac2b917f99` |
| [Karcher, Determination of subsurface formations, US patent 1,843,725 (filed 1 May 1929, granted 2 Feb 1932)](https://patents.google.com/patent/US1843725A/en) | 7.5 | dates and method passages | `539bbe3b1f4b932a6b343f9134c393829b4a15d98442aa8deaea11b09a2bc681` |
| [Everett, 'Seismograph', Encyclopedia of Oklahoma History and Culture](https://www.okhistory.org/publications/enc/entry?entry=SE008) | 7.5 | full entry | `194ade05587c07c9d597695555e8e2badcc79a1edea1b8d3321c0cff46859e6a` |
| [Hall (2021), 100 years of seismic reflection, Agile blog (with a timeline)](https://agilescientific.com/blog/2021/8/9/100-years-of-seismic-reflection) | 7.5 | full post | `88f354d7677a79a25a4accb4181243ddfb3629c871fdce114bc21cb140e3eca9` |
| [Geological Society of America Memoir 208 (2012), chapter 3, history of controlled-source seismology (copy on a USGS staff page)](https://escweb.wr.usgs.gov/share/mooney/143/Geological-Society-of-America-Memoirs-2012-Articles-2012.2208(03).pdf) | 7.5 | passages on Fessenden, Karcher and Mintrop (PDF p. 7 and following) | `cc2334e09695ae3d7e2e93c6046802af060a61b41f8682e33c49f4418263da71` |
| [University of Göttingen, Ludger Mintrop (1880 to 1956)](https://www.uni-goettingen.de/en/ludger-mintrop-1880-to-1956/105216.html) | background | full page | `659fb9b1546fb3efa6925214606453acafe0c502e20aff8bcd9af0260b717244` |
| [Barkaszi & Kelly (2024), Analysis of protected species observer data, northern Gulf of Mexico 2002-2015, PLOS ONE (open access)](https://doi.org/10.1371/journal.pone.0300658) | 7.5 | abstract and introduction | `fedad3212589172ab0ff344034fac020f7b78d0f2b81e3bc575e2c79ba8699d4` |
| [USGS Open-File Report 00-286, 22 regional seismic lines, National Petroleum Reserve-Alaska (US public domain)](https://pubs.usgs.gov/of/2000/ofr-00-0286/) | background | introduction; headers of line R-1 | `not recorded` |
| [Smith (1961), An Investigation of the Earth's Free Oscillations, PhD thesis, Caltech](https://thesis.caltech.edu/6319/1/Smith_sw_1961.pdf) | 7.7, 7.8 | abstract, introduction, Tables I-III, fine structure and excitation chapters | `d0797b91a68c3bcef911cc09faaf8507e5ca94d1a52cd90eabaab70eb527513f` |
| [Ness, Harrison & Slichter (1961), Observations of the free oscillations of the Earth, JGR 66, 621-629 (abstract only)](https://api.openalex.org/works/doi:10.1029/JZ066i002p00621) | 7.7 | abstract | `bbf56bc8582cb7e7c44e0b5346c40c3601ff6b2c20cd0be91708481999b468ca` |
| [Lamb, On the Vibrations of an Elastic Sphere, Proc. London Math. Soc. 13 (Zenodo scan, CC0)](https://zenodo.org/records/2423349) | 7.7 | section 13 and closing page (pp. 211-212) | `9d06b9198d3972c3eaed38924bca9958ec054d678b1811afee8b2f98f4dcf18d` |
| [Reference Earth Model web page, UC San Diego: mode frequency and 1000/Q tables](https://igppweb.ucsd.edu/~gabi/rem.dir/surface/rem.surf.html) | 7.7 | page and tables for spheroidal, toroidal and radial modes | `not recorded` |
| [Park et al. (2005), Earth's free oscillations excited by the 26 December 2004 Sumatra-Andaman earthquake, Science 308, 1139-1144 (abstract only)](https://api.openalex.org/works/doi:10.1126/science.1112305) | 7.7 | abstract | `dd7af0590a99758f7b243a42d6a8ab36c5f38d5f9b3c197f8a8fb24d68996170` |
| [GEOSCOPE station G.CAN (Canberra) VHZ, 20 Dec 2004 to 26 Mar 2005 (network DOI 10.18715/GEOSCOPE.G, CC BY 4.0)](https://service.earthscope.org/fdsnws/dataselect/1/query?net=G&sta=CAN&cha=VHZ&starttime=2004-12-20T00:00:00&endtime=2005-03-27T00:00:00) | background | decoded and analysed; licence read from DataCite | `ad5f4c32bb73730dc5bd7ea66df21eb08d0b63f69c455528b074b90b38afb17f` |
| [II.BFO.00.VHZ (Black Forest Observatory), 20 Dec 2004 to 26 Mar 2005 (network DOI 10.7914/SN/II, no licence field)](https://service.earthscope.org/fdsnws/dataselect/1/query?net=II&sta=BFO&loc=00&cha=VHZ&starttime=2004-12-20T00:00:00&endtime=2005-03-27T00:00:00) | 7.9 | decoded and analysed; StationXML stage 1 poles and zeros | `not recorded` |
| [PREM table A.1, isotropic version (Shearer textbook appendix, posted as a University of Hawaii course sheet)](https://www.soest.hawaii.edu/GG/FACULTY/smithkonter/GG631/problemsets/PS14_PREM.pdf) | 7.8 | full | `58a6fb62222915a136e3445e0523037eb3bd1fc679a9c003e4bf4faf65fd7d1f` |
| [Dziewonski & Anderson (1981), PREM, PEPI 25, 297-356 (CaltechAUTHORS record, metadata and abstract only)](https://authors.library.caltech.edu/54945) | background | abstract | `not recorded` |
| [Kjartansson (1979), Attenuation of Seismic Waves in Rocks, PhD thesis, Stanford](https://earthsci.stanford.edu/research/srb/docs/theses/SRB_8_DEC79_Kjartansson.pdf) | 7.8 | thesis pp. 1-3 and 5-19 (scanned pages, read as images) | `3e3fc2e7b1f4e6f3c2b1cc207dfc214a3ec8a9497d294cca4268e2f09cccb5bd` |
| [Futterman (1962), Dispersive body waves, JGR 67, 5279-5291 (abstract only)](https://api.openalex.org/works/doi:10.1029/JZ067i013p05279) | 7.8 | abstract | `33f6810d9f2ba5e085246ddc83e019607349906be3da9f23240d750dd7ea6474` |
| [Liu, Anderson & Kanamori (1976), Velocity dispersion due to anelasticity, Geophys. J. R. astr. Soc. 47, 41-58 (CaltechAUTHORS)](https://authors.library.caltech.edu/51929) | 7.8 | summary, sections 1-2, discussion of the theories and section 5.2 | `74ec2988be3c48fb8f58ea19cdabc4f0560e577f886936e9724dbfa2221ac2f3` |
| [Aki & Chouet (1975), Origin of coda waves, JGR 80, 3322-3342 (abstract only)](https://api.openalex.org/works/doi:10.1029/JB080i023p03322) | 7.8 | abstract | `2e1ac6b0057341bf7a4ba3bc1eb2630c89bd0a07cd93adeafef6a0c15b554a71` |
| [Shearer (2007), Seismic scattering in the deep Earth, Treatise on Geophysics 1.20 (author's page)](https://igppweb.ucsd.edu/~shearer/mahi/PDF/2007/shearer_scattering_2007.pdf) | 7.8 | section 1.20.2 and coda review passages | `87831c9577eed21d35f1eec96c49f3541d98118b33298c8a4d255083c7a8037c` |
| [Herraiz & Espinosa (1986), coda wave review, USGS Open-File Report 86-455](https://pubs.usgs.gov/of/1986/0455/report.pdf) | 7.8 | PDF pp. 20-21 | `e42c86b5e120316a2a439dc04999cdb4e0618d1c851122ef290fc3f25d652d0f` |
| [Clayton & Wiggins (1976), Source shape estimation and deconvolution of teleseismic bodywaves, Geophys. J. R. astr. Soc. 47, 151-177 (CaltechAUTHORS)](https://authors.library.caltech.edu/records/8yp8w-ygx72/files/Clayton1976b.pdf) | 7.9 | summary, introduction, section 3.1 | `8b35b1237d117f17d04becd94430cb919b1599fdb56f15292043b590c6c9d1bd` |
| [Zhang & Olugboji (2024), Crustal imaging with noisy teleseismic receiver functions, BSSA 114, 1600-1612 (NSF public access repository)](https://par.nsf.gov/servlets/purl/10471836) | 7.9 | abstract and introduction | `9938c9dcf6efa46246935ec3df9f765dfa72946c6971265f60d1e5137cb9f219` |
| [II.PFO.00 BH1/BH2/BHZ, 19 Aug 2018 00:30-00:36 UTC (Fiji Mw 8.2, 600 km deep)](https://service.earthscope.org/fdsnws/dataselect/1/query?net=II&sta=PFO&loc=00&cha=BH?&starttime=2018-08-19T00:30:00&endtime=2018-08-19T00:36:00) | background | decoded and analysed | `1ef828aba9ae31fbba46b4dd79983b4b2a473b5de5c3c6249b90da8988f478bb` |
| [Global CMT catalogue, jan76_dec20.ndk](https://www.ldeo.columbia.edu/~gcmt/projects/CMT/catalog/jan76_dec20.ndk) | 7.9 | entries for 2004-12-26, 2011-03-11 and 2018-08-19 | `baed5ad29a69b57344c6025b27769b1012858aa6b5c807f984696d573c0f0eb4` |
| [Aki, Christoffersson & Husebye (1977), JGR 82, 277-296 (abstract only)](https://api.openalex.org/works/doi:10.1029/JB082i002p00277) | 7.10 | abstract | `ed68f8fb3d6f749922411be075ac5af9a786485f441bedb5a4dd64e6c68de5b1` |
| [NORSAR Scientific Report 5-74/75, section F (Aki, Christoffersson, Husebye)](https://www.norsar.no/getfile.php/1316652-1681725583/norsar.no/R-D/Publications/4483_Aki_etal1975.pdf) | 7.10 | full extract, pp. 26-28 | `35d79f78cc3889a1824230ed84d49e8369ae5d8d3494b1b64a0d20ba0dba8c56` |
| [NORSAR Scientific Report 2-77/78, section VI.4 (Husebye & Christoffersson)](https://www.norsar.no/getfile.php/1316952-1681726048/norsar.no/R-D/Publications/4549_Husebye%2BChristoffersson1978.pdf) | 7.10 | full extract, pp. 37-39 | `b888a90066e24280ef82a5d41b4701ef3b68efef37030bfd2dc10c50f988ba1e` |
| [Dziewonski (1984), Mapping the lower mantle, JGR 89, 5929-5952 (abstract only)](https://api.openalex.org/works/doi:10.1029/JB089iB07p05929) | 7.10 | abstract | `0014bf3892c086ed7a9a49ac3ceaa52a5be9fa2a161254aeeed0b815bebde4a8` |
| [Lévêque, Rivera & Wittlinger (1993), checker-board test, GJI 115, 313-318 (abstract only)](https://api.openalex.org/works/doi:10.1111/j.1365-246X.1993.tb05605.x) | 7.10 | abstract | `e1da5a9402e7658f68588fdb4a6b67b9e4b5312cd6a40a8acf2ac91b9a481839` |
| [Backus & Gilbert (1968), The resolving power of gross Earth data (abstract only)](https://api.openalex.org/works/doi:10.1111/j.1365-246X.1968.tb00216.x) | background | abstract | `34ffce5a9b4cb1ed69cddaa32c315863d9324d3304156f02df61ff73acb4e7de` |
| [SIO 224 notes, A brief look at resolution analysis (UC San Diego)](https://igppweb.ucsd.edu/~guy/sio224/resolution.pdf) | 7.10 | full (5 pp.) | `561cf776444f8b41fef06e19c94df4d90141884badb7e2ce626510d4e3d171db` |
| [Fichtner, Ritsema & Thrastarson (2025), A high-resolution discourse on seismic tomography (arXiv preprint, not peer reviewed)](https://arxiv.org/pdf/2501.14301) | 7.10 | summary, introduction, section 4.1.3, glossary | `6e3ba66537914f68a0e3381fff223d6ddc5873a46edd7fa7ad4463f07877c294` |
| [Montelli et al. (2004), Finite-frequency tomography reveals a variety of plumes, Science 303, 338-343 (abstract); and the 2003 Penrose conference …](https://api.openalex.org/works/doi:10.1126/science.1092485) | 7.10 | abstract; full 3-page conference abstract (https://mantleplumes.awh.durham.ac.uk/Penrose/PenPDFAbstracts/Montelli_Raffaella_abs.pdf) | `not recorded` |
| [Van der Hilst & de Hoop (2005), Banana-doughnut kernels and mantle tomography, GJI 163, 956-961 (author's page)](https://hilst.mit.edu/wp-content/uploads/2017/05/2005_gji_163-956-961.pdf) | 7.10 | full | `27403be673cb8f6aa46c0a9b741030c3b84a17e40098bc1f2b950acc2b088f44` |
| [Van der Hilst & de Hoop (2006), Reply to Montelli, Nolet & Dahlen, GJI 167, 1211-1214 (author's page)](https://hilst.mit.edu/wp-content/uploads/2017/05/2006_gji_167-1211-1214.pdf) | 7.10 | summary and opening section | `beae74cefa2d004c7d0a013e752e64dd99edb1a605954a958adf88e187dd6652` |
| [Nolet, Allen & Zhao (2007), Mantle plume tomography, Chemical Geology 241, 248-263 (author's page)](https://rallen.berkeley.edu/pub/2007nolet/NoletAllenZhaoPlumeTomo2007.pdf) | 7.10 | abstract and introduction | `f26149fa214afb81d42555ee45000e951fc5e01cdd8db1cc67bde76c309e33e2` |
| [Hosseini et al. (2020), Global mantle structure from multifrequency tomography, GJI 220, 96-141 (CC BY 4.0)](https://ora.ox.ac.uk/objects/uuid:8f3f6f6e-e6b6-4c2a-bc49-4af111613fd6/files/rxw42n791m) | 7.10 | summary, Iceland passages, conclusions | `0a645a76e942251c478d462694385a467f82a93c420c519837f639a473c27e50` |

## Checks

| Check | Result |
| --- | --- |
| `tests/wave-geol7*.test.mjs` | 41 tests: wave speeds against finite-difference films, Rayleigh and Love equations, energy sums at boundaries, refraction and stacking formulas, modes of a ball, loss and dispersion, deconvolution, tomography, and readouts at the ends of the controls |
| `node scripts/build.mjs --strict` | 0 errors, 0 warnings |
| `node scripts/check.mjs geol/7 --modes --quiet` | 10 lessons run in every mode, 0 failed, 0 warnings |
| Control sweep at 320 and 1200 px | 120 settings: no script error, broken number, overflow or empty picture |
| Share links | 100 links reopened, all with the same readout |
| Looking | All 30 modes at 1200 px in light and at 320 px in dark |
| Full suite, 12 shards from the working tree after integration | 6,222 of 6,222 tests passed, run once over the four chapters GEOL7, PHYSIO7, AERO7 and LING8 together |
| `node scripts/smoke.mjs`, 272 routes, light and dark | 272 of 272 passed in each theme |

## Defects found and repaired

Four reviewers and a source checker raised 57 findings, some of them twice. Other agents reproduced each one before changing anything; all were upheld, at least in part, and repaired. The most serious:

- **7.1:** a reopened link could show another sentence, because the readout judged a film that was still being computed. Records that Oldham himself doubted were scored like the good ones.
- **7.2:** colours that show displacement were labelled as motion, and “straight up and down” was printed for grains that also move sideways.
- **7.3:** a ray going straight down was said to come up at the shock itself, not on the far side of the Earth.
- **7.5:** the strongest false echo was missing from the made-up record without a word. Echoes were called flat when they were not.
- **7.6:** the period of the slowest group for a 7 km layer was given as 3 s; it is 3.8 s.
- **7.7:** frequency gaps were blamed on a short record at every length. Credit for the theory of rotational splitting was missing.
- **7.8:** the weak low end of the pulse was reported as the point where noise takes over.
- **7.9:** noise was mentioned with the noise at zero, and a poor setting was called about as good as the method gets.
- **7.10:** two modes quietly assume that the ground beside the model is exactly average; the page now says so. The account of the dispute over plumes left out the later position of their supporters.

## Limits

Several materials have no stated licence (GDM52, the mode tables, ak135, the 1992 translation, networks II and IU). Only small extracts are shipped, and whether they may stay is a decision for the owner of the site. The ball in 7.7 has no gravity and no layers, so its slowest mode takes 42 or 77 minutes and not the 54 observed. The marine model in 7.5 is made up. The reply of the Princeton group on plumes was not read. Lehmann 1936 and the papers behind ak135 and PREM were not read, and the references say so.
