/** A machine is mounted fresh for every step. It calls `done` when the reader has done what the step asks. */
export type LabProps = { step: number; done: () => void }
