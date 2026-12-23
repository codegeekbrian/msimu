# Kaggle ↔ Hugging Face setup and model publishing

This is the planned connection for moving trained Msimu model artefacts from Kaggle to Hugging Face. It does not upload raw datasets. The publishing step stays disabled until a model has passed its held-out test evaluation.

## 1. Connect Kaggle to GitHub

Use the repository's `develop` branch only.

1. Open the Kaggle notebook associated with Msimu.
2. Use Kaggle's GitHub integration or your established pull/push workflow to sync `codegeekbrian/msimu`.
3. Select `develop` as the working branch.
4. Pull the latest notebook source before running it.
5. After a successful run, save a Kaggle Version and push the executed notebook back to `develop`.

Do not put Kaggle API credentials in the repository. If Kaggle requires an account token for a separate private-dataset download, store it in Kaggle Secrets and read it at runtime.

## 2. Connect Kaggle to Hugging Face for downloads

Public Hugging Face datasets do not require a token. A token is only needed for gated/private datasets or other authenticated access.

1. Create/sign in to a Hugging Face account.
2. In Hugging Face Settings → Access Tokens, create a token with read access only if a restricted dataset owner has granted access.
3. In Kaggle, open the notebook's Add-ons / Secrets panel.
4. Add a secret named `HF_TOKEN` and paste the token value there.
5. Grant the notebook permission to read that secret.

Read it in a notebook without printing it:

```python
from kaggle_secrets import UserSecretsClient
import os

user_secrets = UserSecretsClient()
hf_token = user_secrets.get_secret("HF_TOKEN")
os.environ["HF_TOKEN"] = hf_token
```

If the token is not required, do not create or add one. Never paste a token into ChatGPT, a notebook cell, a GitHub file, a Kaggle output or a commit.

## 3. Create a Hugging Face model repository

After the model is trained and evaluated, create one repository per domain model. Keep the repositories private initially if the data licence, model card or deployment plan requires review.

Suggested names:

- `msimu-soil-model`
- `msimu-weather-model`
- `msimu-market-model`

Use a separate Hugging Face write token for publishing. Create it with the minimum write permission needed, then add it to Kaggle Secrets as `HF_WRITE_TOKEN`. Do not reuse a read-only token.

## 4. Artefacts to prepare for each model

Each model folder should contain only the compact inference package and its documentation:

```text
model/
  model.joblib              # or the framework-native model format
  feature_schema.json       # exact ordered features, types, units and preprocessing contract
  metrics.json              # validation and held-out test metrics, split definition and date
  model_card.md             # intended use, limitations, training sources and licence notes
  requirements.txt          # pinned inference dependencies
```

Also include the model version, training-code commit SHA, dataset-manifest checksum, geographic coverage, target definition and known limitations in the model card or metrics metadata.

Do not upload raw source data, Kaggle credentials, HF tokens, temporary caches, notebook checkpoints or files that the source licence does not permit redistribution.

## 5. Publishing code (keep disabled until approval)

The example below is deliberately gated. It should be added to a dedicated model-training/publishing notebook only after a model passes its held-out test gate. Set `PUBLISH_MODEL = True` manually only for an approved release.

```python
from pathlib import Path
from kaggle_secrets import UserSecretsClient
from huggingface_hub import HfApi, create_repo

PUBLISH_MODEL = False
MODEL_DIR = Path("/kaggle/working/model_release")
REPO_ID = "YOUR_HF_USERNAME/msimu-soil-model"

if PUBLISH_MODEL:
    token = UserSecretsClient().get_secret("HF_WRITE_TOKEN")
    api = HfApi(token=token)
    create_repo(REPO_ID, repo_type="model", private=True, exist_ok=True, token=token)
    api.upload_folder(
        repo_id=REPO_ID,
        repo_type="model",
        folder_path=str(MODEL_DIR),
        commit_message="Publish evaluated Msimu soil model",
        ignore_patterns=["*.csv", "*.parquet", "*.zip", "*.ipynb", ".env"],
    )
    print(f"Published model repository: https://huggingface.co/{REPO_ID}")
else:
    print("Publishing disabled. Complete evaluation and review before release.")
```

Replace the example repository ID with the actual Hugging Face account and repository. The upload command sends the contents of `MODEL_DIR`; review that folder before enabling publishing.

## 6. Release gate

Do not publish until all of the following are true:

- The target is scientifically defensible and its units/meaning are documented.
- Train, validation and test splits are recorded and leakage checks pass.
- The final test metrics are computed on data not used for tuning.
- Baselines, per-crop/per-location metrics, coverage and uncertainty are reported.
- Preprocessing and feature order are saved with the model.
- The model loads in a clean inference environment and produces the documented output schema.
- Source licences permit the intended model use and redistribution.
- No raw/private data or secrets are included in the release folder.

The farmer-facing application should call the hosted prediction API. It should not download training datasets or large model files onto a farmer's phone.
