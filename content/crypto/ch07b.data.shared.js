// CRYPTO 7.9 and 7.10: the one real group and the records used by the views. Facts and numbers only.

/** The 2048-bit MODP prime, group 14 of RFC 3526 (May 2003), section 3; its generator there is 2.
 *  It equals 2^2048 − 2^1984 − 1 + 2^64·(⌊2^1918 π⌋ + 124476). */
export const P2048 = BigInt('0x' + `
FFFFFFFFFFFFFFFFC90FDAA22168C234C4C6628B80DC1CD129024E088A67CC74020BBEA63B139B22514A08798E3404DD
EF9519B3CD3A431B302B0A6DF25F14374FE1356D6D51C245E485B576625E7EC6F44C42E9A637ED6B0BFF5CB6F406B7ED
EE386BFB5A899FA5AE9F24117C4B1FE649286651ECE45B3DC2007CB8A163BF0598DA48361C55D39A69163FA8FD24CF5F
83655D23DCA3AD961C62F356208552BB9ED529077096966D670C354E4ABC9804F1746C08CA18217C32905E462E36CE3B
E39E772C180E86039B2783A2EC07A28FB5C55DF06F4C52C9DE2BCBF6955817183995497CEA956AE515D2261898FA0510
15728E5A8AACAA68FFFFFFFFFFFFFFFF`.replace(/\s/g, ''));

/** Discrete logarithms computed in public, each larger than the ones listed before it: [year with fraction, size in bits, who and how].
 *  Dates and sizes: Wikipedia, "Discrete logarithm records" (raw text of 23 December 2026, CC BY-SA 4.0);
 *  the 795-bit entry: Boudot and others, arXiv 2006.06197, p. 2; the 512-bit entry: Adrian and others 2015, section 3.3. */
export const FIELD = [
  [2005.46, 431, 'Joux and Lercier'],
  [2007.10, 530, 'Kleinjung'],
  [2014.44, 596, 'Bouvier, Gaudry, Imbert, Jeljeli and Thomé'],
  [2016.46, 768, 'Kleinjung, Diem, Lenstra, Priplata and Stahlke'],
  [2019.92, 795, 'Boudot, Gaudry, Guillevic, Heninger, Thomé and Zimmermann'],
];
export const CURVE = [
  [2002.29, 109, 'Certicom ECCp-109, a team of thousands led by Chris Monico'],
  [2009.54, 112, 'Bos, Kaihara, Kleinjung, Lenstra and Montgomery'],
  [2014.29, 113, 'Wenger and Wolfger, a Koblitz curve (April 2014)'],
  [2016.92, 117.35, 'Bernstein, Engels, Lange, Niederhagen, Paar, Schwabe and Zimmermann'],
];
/** Smallest sizes that NIST SP 800-57 Part 1 Rev. 5, Table 2, lists for 112 bits of security. */
export const LISTED = { field: 2048, curve: 224 };
/** Logjam, 512-bit primes: one week of preparation for each prime, then a median of 70 s for each logarithm. */
export const LOGJAM = { once: 7 * 86400, each: 70 };
/** Random inputs to g^(x₁) h^(x₂) in the group of squares of a k-bit-order safe prime: mean number of digests until the first repeat,
 *  400 runs each, computed by us with collisionRuns(k, 400) in ch07b.model.shared.js; standard errors 2 to 3%. */
export const REPEATS = [[10, 31.0375], [12, 56.455], [14, 115.865], [16, 229.765], [18, 445.045], [20, 908.96]];
