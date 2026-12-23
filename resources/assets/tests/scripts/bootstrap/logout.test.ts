import { logout } from '@/scripts/bootstrap/logout'
import { post } from '@/scripts/net'
import { showModal } from '@/scripts/notify'
import urls from '@/scripts/urls'

vi.mock('@/scripts/net')
vi.mock('@/scripts/notify')

test('log out', async () => {
  showModal.mockRejectedValueOnce(null).mockResolvedValueOnce({ value: '' })
  post.mockResolvedValue({ message: '' })

  await logout()
  expect(post).not.toHaveBeenCalled()

  await logout()
  expect(post).toHaveBeenCalledWith(urls.auth.logout())
})
