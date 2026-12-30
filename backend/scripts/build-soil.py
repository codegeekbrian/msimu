"""Cut the iSDAsoil maps (CC-BY 4.0) into 1 degree tiles of about 1 km squares for Kenya.

Tile file soil/<south>_<west>.bin: one byte per cell, 100 x 100 cells per layer, rows north to south,
layers in the order listed in soil/index.json. 255 means no data.
"""
import json
import os
from pathlib import Path

import numpy as np
import rasterio
from rasterio.enums import Resampling
from rasterio.transform import from_origin
from rasterio.vrt import WarpedVRT

SOURCE = os.environ.get("MSIMU_SOIL_SOURCE", "/vsicurl/https://isdasoil.s3.amazonaws.com/soil_data/{name}/{name}.tif")
# id, iSDA file, how the app turns the stored number into a value, sensible stored range
LAYERS = [
    ("ph", "ph", "x/10", (30, 110)),
    ("sand", "sand_content", "x", (0, 100)),
    ("clay", "clay_content", "x", (0, 100)),
    ("carbon", "carbon_organic", "expm1(x/10)", (0, 80)),
]
WEST, SOUTH, EAST, NORTH = 33, -5, 42, 6
CELLS = 100  # per degree
NO_DATA = 255


def read_layer(name, expected):
    """Band 1 (0-20 cm mean) on the 0.01 degree grid, read from the map's ~1 km overview."""
    path = SOURCE.format(name=name)
    with rasterio.open(path) as src:
        levels = [i for i, factor in enumerate(src.overviews(1)) if factor <= 32]
    options = {"overview_level": levels[-1]} if levels else {}
    shape = ((NORTH - SOUTH) * CELLS, (EAST - WEST) * CELLS)
    with rasterio.open(path, **options) as src, WarpedVRT(
            src, crs="EPSG:4326", transform=from_origin(WEST, NORTH, 1 / CELLS, 1 / CELLS),
            height=shape[0], width=shape[1], resampling=Resampling.nearest) as grid:
        band = grid.read(1, masked=True)
    values = band.compressed()
    if values.size < 0.3 * band.size:
        raise ValueError(f"{name}: only {values.size / band.size:.0%} of the area has data")
    low, high = expected
    typical = float(np.median(values))
    if not low <= typical <= high:
        raise ValueError(f"{name}: typical value {typical} is outside {low}-{high}; the map format may have changed")
    return np.where(band.mask, NO_DATA, np.clip(band.data, 0, NO_DATA - 1)).astype("uint8")


def build(out):
    """Write the tiles and index into out/. Returns the number of tiles."""
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    grids = []
    for layer, name, _, expected in LAYERS:
        print(f"Reading {layer} ...", flush=True)
        grids.append(read_layer(name, expected))
    stack = np.stack(grids)
    tiles = []
    for south in range(SOUTH, NORTH):
        for west in range(WEST, EAST):
            row, col = (NORTH - 1 - south) * CELLS, (west - WEST) * CELLS
            tile = stack[:, row:row + CELLS, col:col + CELLS]
            if (tile == NO_DATA).all():
                continue
            tiles.append(f"{south}_{west}")
            (out / f"{tiles[-1]}.bin").write_bytes(tile.tobytes())
    (out / "index.json").write_text(json.dumps({
        "source": "iSDAsoil 0-20 cm, CC-BY 4.0 (map estimates, not a soil test)",
        "cells": CELLS, "noData": NO_DATA,
        "layers": [{"id": layer, "decode": decode} for layer, _, decode, _ in LAYERS],
        "tiles": tiles}), encoding="utf-8")
    return len(tiles)
