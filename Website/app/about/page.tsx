import { permanentRedirect } from 'next/navigation'

export default function RedirectToAbout() {
  permanentRedirect('/#about')
}
