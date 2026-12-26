/** Email addresses out of what people type and paste: lists with commas, lines of a table, `Ada <ada@example.com>`. */

/** As the HTML standard has it for `type="email"`, but with a dot in the domain: these are sent through the internet. */
const EMAIL =
  /^[\w.!#$%&'*+/=?^`{|}~-]+@[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?(?:\.[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?)+$/iu;
/** The longest address that mail can be sent to (RFC 5321). */
const LONGEST = 254;

export const isEmail = (text: string): boolean => text.length <= LONGEST && EMAIL.test(text);

/** Whether two addresses are the same mailbox. Capitals make no difference at any provider in use. */
export const sameKey = (email: string): string => email.toLowerCase();

/** What stands between two addresses, also as Japanese and Chinese keyboards type it. */
const BETWEEN = /[,;\n\r\t、，；]+/u;
export const hasSeveral = (text: string): boolean => /[,;\s、，；]/u.test(text.trim());

/** The addresses in one part. Of `Ada Lovelace <ada@example.com>` only what is in the brackets. */
function addressesIn(part: string): string[] {
  const inBrackets = [...part.matchAll(/<([^<>]*)>/gu)].map(([, address = '']) => address.trim());
  if (inBrackets.length > 0) return inBrackets;
  return part.split(/\s+/u);
}

/** All that is meant as an address, in its order, each once. What is no address is in it too. */
export function readEmails(text: string): string[] {
  // `"Lovelace, Ada" <ada@example.com>`: the comma in the name is not between two addresses.
  // NFKC: `＠` and `ａ` from a Japanese keyboard are the letters that are meant
  const parts = text
    .replaceAll(/"[^"\n]*"/gu, ' ')
    .split(BETWEEN)
    .flatMap(addressesIn)
    .map((part) => part.normalize('NFKC').replace(/^mailto:/iu, ''))
    .filter((part) => part !== '');
  return withoutTwice(parts);
}

export function withoutTwice(emails: readonly string[]): string[] {
  const seen = new Set<string>();
  return emails.filter((email) => {
    const key = sameKey(email);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
