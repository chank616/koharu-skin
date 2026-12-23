import type { Mock } from 'vitest'
import type { ModalOptions, ModalResult } from '../../../src/components/Modal'
import type { Toast } from '../../../src/scripts/toast'

export const showModal: Mock<
  (options: ModalOptions | void) => Promise<ModalResult>
>
export const toast: Toast
