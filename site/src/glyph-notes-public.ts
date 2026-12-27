import notes from "./glyph-notes-public.json"

const details: Record<string, { sample: string; note: string }> = notes
export const glyphNote = (char: string) => details[char].note
export const glyphSample = (char: string) => details[char].sample
