import { customAlphabet } from "nanoid";

// No 0/O or 1/I/l, because they look alike.
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const LENGTH = 10;
const PATTERN = new RegExp(`^[${ALPHABET}]{${LENGTH}}$`);

export const createPublicId = customAlphabet(ALPHABET, LENGTH);

export function isPublicId(value: string): boolean {
  return PATTERN.test(value);
}
