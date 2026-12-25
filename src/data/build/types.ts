/** Code shown in lessons is imported from /examples, where it is tested. Edit it there. */
export type Example = {
  id: string
  tab: string
  title: string
  when: string
  packages: string[]
  /** There is no Node version, so the packages are from pip */
  only?: 'py'
  /** Shown instead of, or after, the tested versions. Say so when an example was not run. */
  check?: string
  setup: { cmd: string; does: string }[]
  files: { name: string; code: string }[]
  notes: string[]
  mistake: string
  more?: { to: string; label: string }
  /** What is different in the Python version, if there is one */
  py?: Partial<Example>
}
export type Interview = { /** its place in the first version of the list, once others were removed. “I knew it” is saved under this number */ was?: number; q: string; kind: string; answer: string[]; code?: { name: string; code: string }; checking: string; trap: string; next: string; /** what is different in Python */ py?: Partial<Interview> }
export type Extra = { examples: Example[]; interview: Interview[] }

