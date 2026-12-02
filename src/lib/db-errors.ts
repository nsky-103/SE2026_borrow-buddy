const GENERIC_ERROR = "Something went wrong. Please try again.";

/**
 * Turns an error message from one of our database functions into text we can show.
 * The functions raise messages written for people ("Request not found."), but
 * Postgres errors (constraints, permissions, bad input) are not, so those get a
 * generic message and are logged instead.
 */
export function messageFor(dbMessage: string, context: string): string {
  if (/violates|constraint|permission denied|row-level|function|invalid input syntax/i.test(dbMessage)) {
    console.error(`${context} failed`, dbMessage);
    return GENERIC_ERROR;
  }
  return dbMessage;
}
