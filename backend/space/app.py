"""Msimu models Space: load every model, report it, and predict where the bundle allows."""
import warnings

import gradio as gr
import joblib
import pandas as pd
import spaces
from huggingface_hub import hf_hub_download, list_repo_files

REPO_ID = "CodeGeekBrian/msimu-models"


def describe(item, depth=0):
    """Summarise a saved object so we can see its inputs without downloading it."""
    info = {"type": type(item).__name__}
    for attr in ("feature_names_in_", "n_features_in_"):
        value = getattr(item, attr, None)
        if value is not None:
            info[attr] = value.tolist() if hasattr(value, "tolist") else value
    if depth < 3 and isinstance(item, dict):
        info["keys"] = {str(k): describe(v, depth + 1) for k, v in item.items()}
    elif depth < 3 and hasattr(item, "steps"):
        info["steps"] = {name: describe(step, depth + 1) for name, step in item.steps}
    elif isinstance(item, (list, tuple)):
        info["length"] = len(item)
        if all(isinstance(v, str) for v in item):
            info["values"] = list(item)
    elif isinstance(item, (str, int, float, bool)):
        info["value"] = item
    return info


def load_model(path):
    """Load one model. A failure is reported and does not stop the others."""
    try:
        with warnings.catch_warnings(record=True) as caught:
            warnings.simplefilter("always")
            model = joblib.load(hf_hub_download(REPO_ID, path))
        notes = sorted({str(w.message) for w in caught})
        MODELS[path] = model
        return {"status": "loaded", "warnings": notes, "contents": describe(model)}
    except Exception as error:
        return {"status": "failed", "error": f"{type(error).__name__}: {error}"}


def find_choices(pipeline):
    """Read the allowed values of each text input from the fitted encoder."""
    choices = {}
    for _, step, columns in pipeline.named_steps["preprocess"].transformers_:
        last = step.steps[-1][1] if hasattr(step, "steps") else step
        for column, values in zip(columns, getattr(last, "categories_", [])):
            choices[column] = values.tolist()
    return choices


def predict(bundle, features, values):
    """Run every target. A target that fails shows its error beside the others."""
    row = dict(zip(features, values))
    blank = [name for name, value in row.items() if value is None or value == ""]
    frame = pd.DataFrame([{k: float("nan") if k in blank else v for k, v in row.items()}])
    results = {}
    for target, pipeline in bundle["models"].items():
        try:
            wanted = bundle["targets"][target]["features"]
            results[target] = round(float(pipeline.predict(frame[wanted])[0]), 4)
        except Exception as error:
            results[target] = f"failed: {type(error).__name__}: {error}"
    return {"predictions": results, "blank_inputs": blank}


def add_predictor(path, bundle):
    """Build one form and one API endpoint, named after the bundle's domain."""
    name = bundle["domain"]
    first = next(iter(bundle["models"]))
    features = bundle["targets"][first]["features"]
    choices = find_choices(bundle["models"][first])
    with gr.Tab(name):
        inputs = [
            gr.Dropdown(choices[f], label=f, value=None) if f in choices else gr.Number(label=f, value=None)
            for f in features
        ]
        output = gr.JSON(label="Result")
        gr.Button("Predict").click(
            lambda *values: predict(bundle, features, values),
            inputs, output, api_name=name,
        )


MODELS = {}
REPORT = {p: load_model(p) for p in list_repo_files(REPO_ID) if p.endswith(".joblib")}
print(REPORT)


@spaces.GPU
def use_gpu():
    """Never called by the app. ZeroGPU will not start without one such function."""
    return None


with gr.Blocks() as demo:
    gr.Markdown("## Msimu models")
    for path, bundle in MODELS.items():
        try:
            add_predictor(path, bundle)
        except Exception as error:
            REPORT[path]["predictor"] = f"not built: {type(error).__name__}: {error}"
    with gr.Tab("inspect"):
        output = gr.JSON(label="Models found")
        gr.Button("Inspect").click(lambda: REPORT, outputs=output, api_name="inspect")
    gr.Button(visible=False).click(use_gpu, api_name=False)

demo.launch()
