export * from "./blocked-hashes"

export const FNV_OFFSET_BASIS = 0xcb_f2_9c_e4_84_22_23_25n

export const FNV_PRIME = 0x1_00_00_00_01_b3n

export const FNV_MASK_64 = 0xff_ff_ff_ff_ff_ff_ff_ffn

export const CYRILLIC_HOMOGLYPH_MAP: Record<string, string> = {
  a: "а",
  b: "в",
  c: "с",
  e: "е",
  h: "н",
  i: "і",
  k: "к",
  m: "м",
  o: "о",
  p: "р",
  t: "т",
  x: "х",
  y: "у",
  "0": "о",
  "1": "и",
  "3": "з",
  "4": "ч",
  "6": "б",
  "@": "а",
  $: "с",
}

export const LATIN_HOMOGLYPH_MAP: Record<string, string> = {
  а: "a",
  в: "b",
  е: "e",
  і: "i",
  к: "k",
  м: "m",
  н: "h",
  о: "o",
  р: "p",
  с: "c",
  т: "t",
  х: "x",
  у: "y",
  "0": "o",
  "1": "i",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  "@": "a",
  $: "s",
  "!": "i",
}

export const BlockedReason = {
  Profanity: "Profanity",
  Meme: "Meme",
} as const
export type BlockedReason = (typeof BlockedReason)[keyof typeof BlockedReason]
