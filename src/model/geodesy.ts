// Google Research Open Buildings Temporal V1. Only the public 2023 manifest names
// are bundled (CC BY 4.0). See docs/RESIDENTIAL.md. No address or raster cache.
const cells = new Set(
  '01-32723 01-32724 01-32726 03-32728 03-32729 05-32728 05-32729 05-32730 07-32723 07-32724 07-32725 09-32626 09-32627 0d-32627 0d-32628 0d-32629 0d-32630 0f-32627 0f-32628 0f-32629 0f-32630 11-32631 11-32632 11-32633 11-32634 13-32631 13-32632 13-32633 13-32634 15-32634 15-32635 15-32636 15-32637 17-32634 17-32635 17-32636 17-32637 17-32638 19-32734 19-32735 19-32736 19-32737 19-32738 1b-32731 1b-32732 1b-32733 1b-32734 1d-32733 1d-32734 1f-32734 1f-32735 1f-32736 1f-32737 1f-32738 21-32738 21-32739 21-32740 23-32738 23-32739 23-32740 23-32741 25-32742 25-32743 2d-32749 2d-32750 2d-32751 2d-32752 2d-32753 2f-32747 2f-32748 2f-32749 31-32646 31-32647 31-32648 31-32649 33-32649 33-32650 33-32651 33-32652 33-32653 35-32651 37-32646 37-32647 37-32648 39-32642 39-32643 39-32644 39-32645 3b-32642 3b-32643 3b-32644 3b-32645 3d-32638 3d-32639 3f-32641 3f-32642 67-32653 69-32753 69-32754 81-32611 81-32612 83-32611 83-32612 85-32612 85-32613 85-32614 85-32615 87-32612 87-32613 87-32614 89-32616 89-32617 89-32618 89-32619 8d-32619 8d-32620 8d-32621 8d-32622 8d-32623 8f-32616 8f-32617 8f-32618 8f-32619 91-32716 91-32717 91-32718 91-32719 93-32719 93-32720 93-32721 93-32722 93-32723 95-32719 95-32720 95-32721 95-32722 95-32723 97-32717 97-32718 97-32719 99-32712 99-32713 9b-32715 b5-32737 bd-32718 bd-32719 bd-32720 bd-32721 bf-32719 bf-32720 bf-32721'.split(
    ' ',
  ),
)
const rad = Math.PI / 180
// S2 level 2. Project onto the dominant cube face, then encode two Hilbert steps.
export function s2Region(lat: number, lon: number) {
  const x = Math.cos(lat * rad) * Math.cos(lon * rad),
    y = Math.cos(lat * rad) * Math.sin(lon * rad),
    z = Math.sin(lat * rad)
  const v = [x, y, z],
    a = v.map(Math.abs),
    major = a.indexOf(Math.max(...a))
  const face = major + (v[major] < 0 ? 3 : 0)
  const [u, w] = [
    [y / x, z / x],
    [-x / y, z / y],
    [-x / z, -y / z],
    [z / x, y / x],
    [z / y, -x / y],
    [-y / z, -x / z],
  ][face]
  const cell = (s: number) =>
    Math.max(
      0,
      Math.min(3, Math.floor(2 * (s >= 0 ? Math.sqrt(1 + 3 * s) : 2 - Math.sqrt(1 - 3 * s)))),
    )
  const i = cell(u),
    j = cell(w)
  let orient = face & 1,
    token = face
  for (const bit of [1, 0]) {
    const pos = [
      [0, 1, 3, 2],
      [0, 2, 3, 1],
      [3, 2, 0, 1],
      [3, 1, 0, 2],
    ][orient].indexOf((((i >> bit) & 1) << 1) + ((j >> bit) & 1))
    token = (token << 2) | pos
    orient ^= [1, 0, 0, 3][pos]
  }
  return (token * 2 + 1).toString(16).padStart(2, '0')
}
// WGS84 transverse Mercator, within one 6-degree UTM zone. East and north in metres.
export function utm(
  lat: number,
  lon: number,
  zone = Math.min(60, Math.floor((lon + 180) / 6) + 1),
) {
  const p = lat * rad,
    e = 0.0066943799901413165,
    ee = e / (1 - e),
    r = 6378137
  const n = r / Math.sqrt(1 - e * Math.sin(p) ** 2)
  const t = Math.tan(p) ** 2,
    c = ee * Math.cos(p) ** 2,
    a = (lon - (zone * 6 - 183)) * rad * Math.cos(p)
  const m =
    r *
    ((1 - e / 4 - (3 * e ** 2) / 64 - (5 * e ** 3) / 256) * p -
      ((3 * e) / 8 + (3 * e ** 2) / 32 + (45 * e ** 3) / 1024) * Math.sin(2 * p) +
      ((15 * e ** 2) / 256 + (45 * e ** 3) / 1024) * Math.sin(4 * p) -
      ((35 * e ** 3) / 3072) * Math.sin(6 * p))
  return {
    x:
      500000 +
      0.9996 *
        n *
        (a + ((1 - t + c) * a ** 3) / 6 + ((5 - 18 * t + t * t + 72 * c - 58 * ee) * a ** 5) / 120),
    y:
      (lat < 0 ? 10000000 : 0) +
      0.9996 *
        (m +
          n *
            Math.tan(p) *
            ((a * a) / 2 +
              ((5 - t + 9 * c + 4 * c * c) * a ** 4) / 24 +
              ((61 - 58 * t + t * t + 600 * c - 330 * ee) * a ** 6) / 720)),
    zone,
  }
}
export function region(lat: number, lon: number) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 62 || Math.abs(lon) > 180)
    return
  const o = utm(lat, lon),
    cell = s2Region(lat, lon),
    epsg = (lat < 0 ? 32700 : 32600) + o.zone
  if (!cells.has(cell + '-' + epsg)) return
  const step = 180 / (Math.PI * 6378137)
  const east = utm(lat, lon + step / Math.cos(lat * rad), o.zone)
  const north = utm(lat + step, lon, o.zone)
  // When the difference crosses the equator, remove UTM's southern false northing.
  const northMetre = north.y - o.y + (lat < 0 && lat + step >= 0 ? 10000000 : 0)
  // The local map uses spherical Web Mercator metres, y increasing to the south.
  const project = (x: number, y: number) => ({
    x: o.x + (east.x - o.x) * x - (north.x - o.x) * y,
    y: o.y + (east.y - o.y) * x - northMetre * y,
  })
  return { key: 'v1/manifests/' + cell + '_EPSG_' + epsg + '_2023_06_30.json', o, project }
}
