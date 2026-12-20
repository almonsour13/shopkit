/**
 * Makes user text safe to use inside a Prisma `contains` filter. In a database
 * LIKE pattern, "%" and "_" are wildcards, so searching for "100%" or "_" would
 * otherwise match almost everything. This escapes them (and the escape
 * character itself) so they are searched for literally.
 */
export const escapeLikePattern = (text: string) =>
    text.replace(/[\\%_]/g, "\\$&");
