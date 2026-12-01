import { Home, metadataFor, VIEWPORT } from '../_home/Home'

export const metadata = metadataFor('es')
export const viewport = VIEWPORT

export default function Page() {
  return <Home lang="es" />
}
