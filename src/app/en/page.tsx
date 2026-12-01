import { Home, metadataFor, VIEWPORT } from '../_home/Home'

export const metadata = metadataFor('en')
export const viewport = VIEWPORT

export default function Page() {
  return <Home lang="en" />
}
