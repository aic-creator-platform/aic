/* AIC Creator Platform: what every server action takes and answers. A form's named fields arrive as strings, or a
   list of strings for repeated names (checkbox groups). */
export type Fields = Record<string, string | string[]>;
export type Answer = { ok: true } | { ok: false; error: string };
