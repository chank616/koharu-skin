import { showModal, toast } from '@/scripts/notify'
import { post } from '@/scripts/net'
import resetAvatar from '@/views/user/profile/resetAvatar'

vi.mock('@/scripts/notify')
vi.mock('@/scripts/net')

test('reset avatar', async () => {
  showModal.mockRejectedValueOnce(null).mockResolvedValue({ value: '' })
  post.mockResolvedValue({ message: 'ok' })
  document.body.innerHTML = '<img alt="User Image" src="a">'

  await resetAvatar()
  expect(post).not.toHaveBeenCalled()

  await resetAvatar()
  expect(post).toHaveBeenCalledWith('/user/profile/avatar', { tid: 0 })
  expect(toast.success).toHaveBeenCalledWith('ok')
  expect(document.querySelector('img')!.getAttribute('src')).toBe('/avatar/0')
})
