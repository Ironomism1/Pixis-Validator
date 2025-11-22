import os
import json
import cv2
import joblib
import numpy as np
from skimage.feature import hog
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report

BASE_DIR = os.path.dirname(__file__)
DATASET_DIR = os.path.join(BASE_DIR, "dataset")
IMAGE_SIZE = (128, 128)
# Full HOG parameters used for sgd_fake_real_model_2
HOG_PARAMS = {
    "orientations": 9,
    "pixels_per_cell": (8, 8),
    "cells_per_block": (2, 2),
    "block_norm": "L2-Hys",
    "transform_sqrt": True,
    "feature_vector": True,
}

def load_dataset():
    X = []
    y = []
    real_path = os.path.join(DATASET_DIR, "REAL")
    fake_path = os.path.join(DATASET_DIR, "FAKE")

    def process_image(path, label):
        img = cv2.imread(path)
        if img is None:
            return
        img = cv2.resize(img, IMAGE_SIZE)
        img_gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        feat = hog(img_gray, **HOG_PARAMS)
        X.append(feat)
        y.append(label)

    for fname in os.listdir(real_path):
        process_image(os.path.join(real_path, fname), 0)
    for fname in os.listdir(fake_path):
        process_image(os.path.join(fake_path, fname), 1)

    X = np.array(X)
    y = np.array(y)
    print("Loaded dataset shapes:", X.shape, y.shape)

    # limit to MAX_SAMPLES to keep runtime bounded
    MAX_SAMPLES = 20000
    SUBSAMPLE_RATIO = 0.75
    if len(y) > MAX_SAMPLES:
        idx = np.random.RandomState(42).choice(len(y), size=MAX_SAMPLES, replace=False)
        X = X[idx]
        y = y[idx]

    # further subsample fraction
    if 0 < SUBSAMPLE_RATIO < 1.0 and len(y) > 0:
        n_samples = int(len(y) * SUBSAMPLE_RATIO)
        if 0 < n_samples < len(y):
            idx = np.random.RandomState(7).choice(len(y), size=n_samples, replace=False)
            X = X[idx]
            y = y[idx]

    print("After limiting/subsampling:", X.shape, y.shape)
    return X, y

def main():
    print("Loading dataset...")
    X, y = load_dataset()
    
    print("Splitting dataset...")
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    print("Loading scaler...")
    scaler = joblib.load(os.path.join(BASE_DIR, "scaler.pkl"))
    X_test_s = scaler.transform(X_test)
    
    # Load the model that's missing metrics
    model_path = os.path.join(BASE_DIR, "sgd_fake_real_model_2.pkl")
    print(f"Loading model from {model_path}...")
    model = joblib.load(model_path)
    
    print("Computing predictions...")
    y_pred = model.predict(X_test_s)
    
    acc = float(accuracy_score(y_test, y_pred))
    cm = confusion_matrix(y_test, y_pred).tolist()
    report = classification_report(y_test, y_pred, output_dict=True)
    
    metrics = {
        "accuracy": acc,
        "confusion_matrix": cm,
        "classification_report": report
    }
    
    print(f"Accuracy: {acc:.4f}")
    print(f"Confusion Matrix: {cm}")
    
    # Save metrics
    metrics_file = os.path.join(BASE_DIR, "sgd_fake_real_model_2_metrics.json")
    with open(metrics_file, "w") as mf:
        json.dump(metrics, mf, indent=2)
    print(f"Saved metrics to {metrics_file}")

if __name__ == "__main__":
    main()
