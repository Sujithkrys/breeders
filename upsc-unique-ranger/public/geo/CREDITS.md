# Map data credits

Built by `scripts/india-relief.py`.

- **Boundary:** Natural Earth, 1:10m Admin 0 countries, India point of view (`ne_10m_admin_0_countries_ind`). Public domain. naturalearthdata.com
  This version draws India's external boundary as India claims it, including all of Jammu & Kashmir and Ladakh. Before publishing any film, compare the outline against the Survey of India political map.
- **Elevation:** AWS Terrain Tiles (Mapzen Terrarium), zoom 6, from the AWS Open Data registry. Its sources include SRTM, ETOPO1 and GMTED. The data is free to use, with attribution.
  Credit line for the video description: "Elevation: AWS Terrain Tiles (SRTM, ETOPO1, GMTED and others)."

Files:
- `india-height.png`: 16-bit heights (metres = value × 0.2), 2400 × 2680, equirectangular around 22°N.
- `india-mask.png`: 255 inside India.
- `india-mesh.png`: 900 px wide copy for the browser (R×256+G = value, B = mask).
- `india-outline.json`: projected outline rings, grid and extent.

## Coloured map (scripts/india-map-data.py)

- **Satellite colour:** NASA Blue Marble Next Generation (NASA Earth Observatory, via NASA GIBS). Public domain. Credit line: "Imagery: NASA Blue Marble."
- **States, UTs and India outline:** DataMeet India community, `datameet/maps` (States/Admin2, Country/india-composite), CC BY 4.0. Credit line: "Boundaries: DataMeet (CC BY 4.0)."
  It has 36 units (28 states + 8 UTs), current as of 2026.
- **Terrain and seafloor:** AWS Terrain Tiles, as above.
- **USA (frame usa-1861):** Natural Earth 1:50m admin-1 states, public domain. These are today's borders, which the frame says on screen.

Files: `region-height.png` (land and seafloor, packed), `region-sat.jpg`, `states.json`, `india-composite.json`, `us-states.json`.
