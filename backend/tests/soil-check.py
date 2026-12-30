"""Run build-soil.py on small made-up maps and read a known place back."""
import json, os, sys, tempfile
from pathlib import Path
import numpy as np, rasterio
from rasterio.transform import from_bounds
from rasterio.warp import transform_bounds

work = Path(tempfile.mkdtemp())
bounds = transform_bounds("EPSG:4326", "EPSG:3857", 33, -5, 42, 6)
FILL = {"ph": 62, "sand_content": 40, "clay_content": 30, "carbon_organic": 29}

def make(values):
    for name, value in values.items():
        data = np.full((1100, 900), value, "uint8")
        data[:, :100] = 0  # a strip with no data
        with rasterio.open(work / f"{name}.tif", "w", driver="GTiff", height=1100, width=900, count=1,
                           dtype="uint8", crs="EPSG:3857", nodata=0, transform=from_bounds(*bounds, 900, 1100)) as f:
            f.write(data, 1)
            f.build_overviews([2, 4])

os.environ["MSIMU_SOIL_SOURCE"] = str(work) + "/{name}.tif"
soil = {"__name__": "soil"}
exec((Path(__file__).resolve().parents[1] / "scripts" / "build-soil.py").read_text(encoding="utf-8"), soil)
make(FILL)
count = soil["build"](work / "soil")
index = json.loads((work / "soil" / "index.json").read_text())
assert count == len(index["tiles"]) > 50, count
tile = np.frombuffer((work / "soil" / "0_37.bin").read_bytes(), "uint8").reshape(4, 100, 100)
assert tile[:, 95, 65].tolist() == list(FILL.values()), tile[:, 95, 65]
assert "0_33" not in index["tiles"], "an empty tile was written"
make({"ph": 7})  # wrong scale must fail loudly
try:
    soil["build"](work / "bad")
    sys.exit("FAILED: a wrong pH scale was accepted")
except ValueError as error:
    assert "ph" in str(error)
print(f"soil check passed ({count} tiles)")
