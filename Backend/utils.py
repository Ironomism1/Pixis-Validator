import os
import json
import cv2
import numpy as np
from skimage.feature import hog
import joblib

BASE_DIR = os.path.dirname(__file__)


def load_config():
    cfg_path = os.path.join(BASE_DIR, "config.json")
    if not os.path.exists(cfg_path):
        raise FileNotFoundError(f"config.json not found in {BASE_DIR}. Run train_models.py first.")
    with open(cfg_path, "r") as f:
        return json.load(f)


def compute_hog_from_image(img_bgr, hog_params, image_size=(128, 128)):
    img = cv2.resize(img_bgr, image_size)
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    feat = hog(gray, **hog_params)
    return feat


def load_models_and_scaler(config=None):
    if config is None:
        config = load_config()
    models = {}
    # load models listed in config (if any)
    for name, fname in config.get("models", {}).items():
        path = os.path.join(BASE_DIR, fname)
        if not os.path.exists(path):
            # skip missing file but continue to allow discovery of other pkls
            continue
        models[name] = joblib.load(path)

    # discover any additional .pkl files in the backend folder (except scaler)
    for fn in os.listdir(BASE_DIR):
        if not fn.endswith('.pkl'):
            continue
        if fn == 'scaler.pkl':
            continue
        name = fn.replace('.pkl', '')
        if name in models:
            continue
        path = os.path.join(BASE_DIR, fn)
        try:
            models[name] = joblib.load(path)
        except Exception:
            # ignore files that aren't models
            continue

    scaler_path = os.path.join(BASE_DIR, "scaler.pkl")
    if not os.path.exists(scaler_path):
        raise FileNotFoundError("scaler.pkl not found. Run training first.")
    scaler = joblib.load(scaler_path)

    return models, scaler, config.get("hog_params")
