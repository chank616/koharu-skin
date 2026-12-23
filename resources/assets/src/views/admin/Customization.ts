function onColorChange(
  pickers: HTMLDivElement[],
  initial: string,
  update: (previous: string, current: string) => void,
): void {
  let previous = initial
  const handleClick = (event: MouseEvent) => {
    if (!(event.target instanceof HTMLInputElement)) return

    const current = event.target.value
    update(previous, current)
    previous = current
  }

  for (const picker of pickers) {
    picker.addEventListener('click', handleClick)
  }
}

export function registerNavbarPicker(
  navbar: HTMLElement,
  picker: HTMLDivElement,
  init: string,
): void {
  onColorChange([picker], init, (previous, current) => {
    navbar.classList.replace(`navbar-${previous}`, `navbar-${current}`)
    const light = ['light', 'warning', 'white', 'orange', 'lime'].includes(current)
    navbar.classList.toggle('navbar-light', light)
    navbar.classList.toggle('navbar-dark', !light)
  })
}

const navbar = document.querySelector<HTMLElement>('.wrapper > nav')
const picker = document.querySelector<HTMLDivElement>('#navbar-color-picker')
/* istanbul ignore next */
if (navbar && picker) {
  registerNavbarPicker(navbar, picker, blessing.extra.navbar || 'white')
}

export function registerSidebarPicker(
  sidebar: HTMLElement,
  { dark, light }: { dark: HTMLDivElement; light: HTMLDivElement },
  init: string,
): void {
  onColorChange([dark, light], init, (previous, current) => {
    sidebar.classList.replace(`sidebar-${previous}`, `sidebar-${current}`)
  })
}

const sidebar = document.querySelector<HTMLElement>('.main-sidebar')
const darkPicker = document.querySelector<HTMLDivElement>(
  '#sidebar-dark-picker',
)
const lightPicker = document.querySelector<HTMLDivElement>(
  '#sidebar-light-picker',
)
/* istanbul ignore next */
if (sidebar && darkPicker && lightPicker) {
  registerSidebarPicker(
    sidebar,
    { dark: darkPicker, light: lightPicker },
    blessing.extra.sidebar || 'dark-primary',
  )
}
