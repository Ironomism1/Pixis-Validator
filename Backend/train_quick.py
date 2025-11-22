import os
import time
import json
import cv2
import joblib
import numpy as np
from skimage.feature import hog
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import SGDClassifier
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report


BASE_DIR = os.path.dirname(__file__)
DATASET_DIR = os.path.join(BASE_DIR, "dataset")
IMAGE_SIZE = (128, 128)
HOG_PARAMS = {
    "orientations": 9,
    "pixels_per_cell": (16, 16),
    "cells_per_block": (2, 2),
    "block_norm": "L2-Hys",
    "transform_sqrt": True,
    "feature_vector": True,
}

# Speed controls
MAX_SAMPLES = 20000  # total samples to keep (both classes combined)
SUBSAMPLE_RATIO = 0.75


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


def train():
    X, y = load_dataset()
    if len(y) == 0:
        raise RuntimeError("No data found in dataset directory. Make sure Backend/dataset/REAL and /FAKE exist.")

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

    scaler = StandardScaler()
    X_train_s = scaler.fit_transform(X_train)
    X_test_s = scaler.transform(X_test)

    models = {}

    # SGD (your original fast linear classifier)
    sgd = SGDClassifier(loss="log_loss", max_iter=3000, tol=1e-4, random_state=42, class_weight="balanced", alpha=1e-4)
    print("Training SGDClassifier...")
    t0 = time.time()
    sgd.fit(X_train_s, y_train)
    print("SGD done in %.1f sec" % (time.time() - t0))
    models["sgd"] = sgd

    # KNN (very fast to train)
    knn = KNeighborsClassifier(n_neighbors=5, n_jobs=-1)
    print("Training KNN...")
    t0 = time.time()
    knn.fit(X_train_s, y_train)
    print("KNN done in %.1f sec" % (time.time() - t0))
    models["knn"] = knn

    out_dir = BASE_DIR
    joblib.dump(scaler, os.path.join(out_dir, "scaler.pkl"))
    print("Saved scaler.pkl")

    config = {"hog_params": HOG_PARAMS, "models": {}}

    metrics = {}
    for name, m in models.items():
        fname = f"{name}_fake_real_model.pkl"
        joblib.dump(m, os.path.join(out_dir, fname))
        config["models"][name] = fname
        print(f"Saved {fname}")

        y_pred = m.predict(X_test_s)
        acc = float(accuracy_score(y_test, y_pred))
        cm = confusion_matrix(y_test, y_pred).tolist()
        report = classification_report(y_test, y_pred, output_dict=True)
        metrics[name] = {"accuracy": acc, "confusion_matrix": cm, "classification_report": report}

        print(f"{name} accuracy: {acc:.4f}")

    with open(os.path.join(out_dir, "config.json"), "w") as f:
        json.dump(config, f, indent=2)
    print("Saved config.json")

    for name, mdata in metrics.items():
        with open(os.path.join(out_dir, f"{name}_metrics.json"), "w") as mf:
            json.dump(mdata, mf, indent=2)
        print(f"Wrote metrics for {name}")


if __name__ == "__main__":
    train()
