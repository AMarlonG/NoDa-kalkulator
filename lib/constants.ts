/**
 * Salary calculation constants used across the application
 */

/** Standard annual working hours in Norway */
export const ANNUAL_WORKING_HOURS = 1750;

/** Weeks per year, used to convert annual/monthly rates to weekly */
export const WEEKS_PER_YEAR = 52;

/** Working days per year (5 × 52), used to convert annual rates to daily */
export const WORKING_DAYS_PER_YEAR = 260;

/**
 * Self-employment markup percentage (36.8%)
 * This covers additional costs for self-employed workers:
 * - 15.8% - Employer's national insurance contribution and loss of rights
 * - 12.0% - Holiday pay
 * - 3.6% - National insurance contribution increase
 * - 0.4% - Voluntary occupational injury insurance
 * - 5.0% - Administrative costs
 */
export const SELF_EMPLOYMENT_MARKUP = 0.368;

/** Working days in one årsverk for dancers (NoDa lønnstabell dansere) */
export const DANCER_WORKING_DAYS_PER_YEAR = 229;
