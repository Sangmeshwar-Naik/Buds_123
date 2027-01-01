import type { Colorway } from '../data/colorways'
import { findProductBySlug, type Product } from '../data/products'
import type { Route } from '../components/Navbar'
import ProductDetail from './ProductDetail'

type Props = {
  color: Colorway
  onColorChange: (c: Colorway) => void
  onNavigate: (r: Route) => void
  onAddToCart: (p: Product, c: Colorway) => void
}

export default function WiredEarphones(props: Props) {
  return <ProductDetail product={findProductBySlug('wired-earphones')} {...props} />
}
