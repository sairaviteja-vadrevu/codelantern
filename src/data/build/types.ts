/** Code shown in lessons is imported from /examples, where it is tested. Edit it there. */
export type Example = {
  id: string
  tab: string
  title: string
  when: string
  packages: string[]
  /** Shown instead of, or after, the tested versions. Say so when an example was not run. */
  check?: string
  setup: { cmd: string; does: string }[]
  files: { name: string; code: string }[]
  notes: string[]
  mistake: string
}
export type Interview = { q: string; kind: string; answer: string[]; code?: { name: string; code: string }; checking: string; trap: string; next: string }
export type Extra = { examples: Example[]; interview: Interview[] }

