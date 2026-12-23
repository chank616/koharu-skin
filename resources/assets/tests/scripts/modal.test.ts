import { fireEvent, screen } from '@testing-library/react'
import { t } from '@/scripts/i18n'
import { showModal } from '@/scripts/modal'

test('show modal', async () => {
  const result = showModal()
  const title = await screen.findByText(t('general.tip'))
  expect(title).toHaveClass('modal-title')
  fireEvent.click(document.querySelector<HTMLButtonElement>('.btn-primary')!)
  const { value } = await result
  expect(value).toBe('')
  expect(title).not.toBeInTheDocument()
})
