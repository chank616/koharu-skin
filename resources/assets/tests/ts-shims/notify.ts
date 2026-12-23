import type { Mock } from 'vitest'
import type { ModalOptions, ModalResult } from '../../src/components/Modal'
import type { Toast } from '../../src/scripts/toast'

export const showModal = {} as Mock<(options: ModalOptions | void) => Promise<ModalResult>>
export const toast = {} as Toast
