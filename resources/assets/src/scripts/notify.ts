import { Toast } from './toast'

export const toast = blessing.notify?.toast ?? new Toast()

if (process.env.NODE_ENV === 'test') {
  afterEach(() => {
    toast.clear()
  })
}

export { showModal } from './modal'
