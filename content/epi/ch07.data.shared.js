// Counts for EPI 7.2. Deaths and patients of three magnesium trials: from the Cochrane review of Li, Zhang, Zhang and Egger (2007), as tabulated in the R package metadat 1.6-0, dat.li2007 rows 6, 14 and 18 (W. Viechtbauer, GPL ≥ 2, https://cran.r-project.org/package=metadat).
// Shechter's counts agree with the abstract of the paper (PMID 2195862); MAGIC's with PMID 12401244. ISIS-4's magnesium counts are the same in dat.egger2001, row 16; its abstract as read is cut off before them. The review itself was not read. x: deaths, n: patients; 1 = magnesium, 0 = control.
export const TRIALS = {
  shechter: { name: 'Shechter 1990', x1: 1, n1: 50, x0: 9, n0: 53 },
  isis: { name: 'ISIS-4 1995', x1: 2216, n1: 29011, x0: 2103, n0: 29039 },
  magic: { name: 'MAGIC 2002', x1: 475, n1: 3113, x0: 472, n0: 3100 },
};
// Shechter's trial in the older table dat.egger2001 (row 6) of the same package, after Egger, Davey Smith and Altman (2001): other group sizes.
export const OLDER = { x1: 1, n1: 59, x0: 9, n0: 56 };
// Greenland et al. (2016), CC BY 4.0, misinterpretations 16 and 17: made-up pairs of studies (difference, standard error).
export const PAIRS = { sides: [3, 2, 3, 1], same: [3, 1, 12, 4] };
