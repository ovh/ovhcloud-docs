/**
 * <UiSteps /> in the `.md` export: each step is a numbered paragraph.
 *
 * Rspress hands a step its text as Markdown source in one string, its blocks
 * joined by single newlines (scripts/lib/llms/clean-md.ts). Every line after
 * the first is indented, so that a second paragraph or a list stays under the
 * step's number instead of ending the numbered list. Four spaces sit under a
 * number of one or two digits.
 */
export function underNumber(text: string): string {
  return text.replace(/\n(?=[^\n])/g, '\n    ');
}
