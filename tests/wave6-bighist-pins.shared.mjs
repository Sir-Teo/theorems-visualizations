// Lets the earlier PHIL/TECH proofs keep reading the repository exactly as it was before Big History chapter 6 joined the reading roster.
import { stateAt, step } from './roster-steps.shared.mjs';
export { sha, undo } from './roster-steps.shared.mjs';
export const transition = step('wave6-bighist'), { addedIds } = transition;
const before = stateAt('wave6-bighist');
/** Bytes of a repository file, the whole generated tree, and the loaded content, all before that integration. */
export const previousBytes = before.bytes, previousGenerated = before.generated, previousLoadAll = before.load;
