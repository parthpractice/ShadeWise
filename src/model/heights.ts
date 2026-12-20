import type { Block } from './site.ts'

export type HeightSource =
  'published' | 'osm' | 'temporal' | 'dataset' | 'floors' | 'map' | 'default' | 'entered'
export const sources: Record<HeightSource, string> = {
  published: 'Published height',
  osm: 'OSM height tag',
  temporal: 'Satellite estimate · 2023',
  dataset: 'Dataset estimate',
  floors: 'Storey estimate',
  map: 'Map estimate',
  default: 'Default height',
  entered: 'Entered height',
}
export function origin(b: Block): HeightSource {
  return b.originalH !== undefined ? 'entered' : b.landmark ? 'published' : (b.origin ?? 'map')
}
export function buildingCentre(b: Block) {
  const xs = b.points.map((p) => p.x),
    ys = b.points.map((p) => p.y)
  return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 }
}
export function changeHeight(b: Block, h?: number): Block {
  const originalH = b.originalH ?? b.h
  if (h === undefined || h === originalH) return { ...b, h: originalH, originalH: undefined }
  if (!Number.isFinite(h) || h < 1 || h > 900 || h <= (b.base ?? 0))
    throw Error('Height must exceed the base and stay between 1 and 900 metres.')
  return { ...b, h, originalH }
}
export function supportsHeight(b: Block) {
  return (
    (b.outline === undefined || b.outline === 'overture') &&
    (b.base === undefined || (Number.isFinite(b.base) && b.base >= 0 && b.base < b.h)) &&
    (b.originalH === undefined ||
      (Number.isFinite(b.originalH) &&
        b.originalH >= 1 &&
        b.originalH <= 900 &&
        b.originalH > (b.base ?? 0))) &&
    (b.origin === undefined ||
      ['osm', 'temporal', 'dataset', 'floors', 'map', 'default'].includes(b.origin)) &&
    (b.label === undefined ||
      (typeof b.label === 'string' && b.label.length <= 95 && !/[\p{Cc}]/u.test(b.label))) &&
    (b.tint === undefined || (typeof b.tint === 'string' && /^#[0-9a-f]{6}$/i.test(b.tint))) &&
    (b.floors === undefined || (Number.isInteger(b.floors) && b.floors >= 1 && b.floors <= 240))
  )
}
export function applyRecord(block: Block, props: Record<string, unknown>): Block {
  const b = { ...block }
  const floors = Number(props.num_floors),
    h = Number(props.height),
    low = Number(props.min_height)
  if (Number.isInteger(floors) && floors >= 1 && floors <= 240) b.floors = floors
  if (Number.isFinite(h) && h >= 1 && h <= 900 && h > (b.base ?? 0)) {
    b.h = h
    b.origin = props['@height_source'] === 'OpenStreetMap' ? 'osm' : 'dataset'
  } else if (b.floors && b.origin === 'default' && b.floors * 3.2 > (b.base ?? 0)) {
    b.h = Math.round(b.floors * 32) / 10
    b.origin = 'floors'
  }
  if (Number.isFinite(low) && low >= 0 && low < b.h) b.base = low
  if (typeof props.facade_color === 'string' && /^#[a-f0-9]{6}$/i.test(props.facade_color))
    b.tint = props.facade_color
  return b
}
