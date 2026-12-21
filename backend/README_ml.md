# My crop suitability experiment

I am using `01_crop_suitability_baseline.ipynb` to compare a few machine-learning baselines for crop suitability as part of Msimu.

## Running the notebook

I need Python with `pandas`, `numpy`, `scikit-learn`, `matplotlib` and `joblib`. I also need to provide a `Crop_recommendation.csv` file with these columns: `N`, `P`, `K`, `temperature`, `humidity`, `ph`, `rainfall` and `label`. The notebook checks the file and required columns before training.

The notebook compares Random Forest, Extra Trees and HistGradientBoosting using stratified cross-validation, then evaluates the selected model on a holdout split. It saves the model and run metadata in an `artifacts/` directory.

## Current limitations

This is an early experiment, not a finished Msimu recommendation service. The benchmark data has not been verified as representative of Meru County or Kenya. Its random split does not show whether a model will work in another location or season. Values outside the observed training-data ranges are flagged, but those ranges are not agronomic suitability thresholds.

Before I use this for farmer-facing recommendations, I need to verify the dataset's source and units, find locally relevant soil, weather and crop-outcome records, test on independent locations and seasons, and get agronomic input. I will not treat benchmark scores as proof of field performance or fill data gaps with invented observations.
