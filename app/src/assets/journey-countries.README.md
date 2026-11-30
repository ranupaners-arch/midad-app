# Journey globe geography

`journey-countries.json` retains `world-countries.json` for the overview, replacing Indonesia, Sri Lanka, and Oman with Natural Earth 1:10m country geometry so city zoom has a detailed coastline. Coordinates are rounded to four decimals. The original station map asset is unchanged.

Source: https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_10m_admin_0_countries.geojson (downloaded 2026-11-30).
Natural Earth data is public domain: https://www.naturalearthdata.com/about/terms-of-use/.

The original three features were identified with d3 `geoContains` at [110, -7], [80.7, 7.8], and [57, 21]; replacement features were selected by `ADMIN` (Indonesia, Sri Lanka, Oman), with properties removed.

## Province boundaries

`indonesia-province-lines.json` contains Natural Earth 1:10m admin-1 boundary lines filtered by `ADM0_A3 = IDN`, with properties removed and coordinates rounded to four decimals. It is loaded when Indonesia is selected and drawn at zoom 4 or closer. These are cartographic boundaries from the source dataset.

Source: https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_10m_admin_1_states_provinces_lines.geojson (downloaded 2026-11-30; public domain under the same Natural Earth terms above).
