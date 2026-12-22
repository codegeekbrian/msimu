# Crop suitability modelling notes

I am using the first two notebooks in this folder to establish and evaluate a baseline crop-suitability classifier.

## Notebooks

- `01_crop_suitability_baseline.ipynb` compares Random Forest, Extra Trees and HistGradientBoosting on the supplied crop recommendation benchmark.
- `02_crop_suitability_validation.ipynb` uses a stratified training, validation and test workflow. Candidate models are fitted on the training partition, selected using validation performance, then the selected model is refitted on training plus validation data and evaluated on the untouched test partition.

## Benchmark input

The initial file is `Crop_recommendation.csv`. It contains the expected features:

- `N`, `P`, `K`
- `temperature`, `humidity`
- `ph`, `rainfall`
- `label` (crop class)

The notebook checks the input file and required columns before training. I run the notebooks in Kaggle with Python, pandas, NumPy and scikit-learn; matplotlib and joblib are used where required by the notebook.

## How I interpret the results

The benchmark helps me verify that the training and evaluation pipeline works. It does not prove that the model will generalise to Meru County, another Kenyan county, a different season or actual farm conditions.

A high score on a benchmark dataset is not the same as a validated agronomic recommendation. Before farmer-facing use, I need to:

1. Establish the dataset's origin, collection method, units and intended use.
2. Build a Kenya-relevant dataset using multiple sources with compatible spatial and temporal coverage.
3. Keep direct measurements separate from gridded or modelled estimates.
4. Evaluate across independent locations and seasons where data permits.
5. Review the features, outputs and limitations with local agronomic expertise.

I will not treat the benchmark's labels as proof of local suitability, and I will not interpret crop suitability as profitability. Market analysis will require its own historical price, market and cost data.

## Reproducibility

I keep the notebook code and executed outputs in GitHub. I pull from and push to the `develop` branch through the Kaggle workflow described in [the backend README](README.md). Large source datasets should remain in Kaggle or another appropriate data store rather than being committed to this repository.
