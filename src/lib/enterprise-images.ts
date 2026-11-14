import coffee from '@/assets/coffee-cherries.jpg';
import maize from '@/assets/maize.jpg';
import matooke from '@/assets/matooke.jpg';
import broilers from '@/assets/broilers-house.jpg';
import layers from '@/assets/layers-nesting.jpg';
import piggery from '@/assets/piggery.jpg';
import tilapia from '@/assets/tilapia-pond.jpg';
import dairy from '@/assets/dairy.jpg';
import passion from '@/assets/passion-fruit.jpg';
import fallback from '@/assets/hero-farm.jpg';
// One explicit photo per enterprise; never share a photo between enterprises.
export const enterpriseImages: Record<string, string> = { coffee, maize, matooke, broilers, layers, piggery, tilapia, dairy, passion, poultry: layers };
export const enterpriseFallbackImage = fallback;
/** Swap a failed enterprise photo for the general farm photo once, so no broken icon shows. */
export function useFallbackImage(event: { currentTarget: HTMLImageElement }) {
  const img = event.currentTarget;
  if (img.dataset['fallback']) return;
  img.dataset['fallback'] = '1';
  img.src = fallback;
}
