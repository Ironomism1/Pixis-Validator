import os
import cv2
import numpy as np
from skimage.feature import hog
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import SGDClassifier, LogisticRegression
from sklearn.svm import SVC
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report
from sklearn.neighbors import KNeighborsClassifier
import joblib
import json
import time


BASE_DIR = os.path.dirname(__file__)
DATASET_DIR = os.path.join(BASE_DIR, "dataset")
IMAGE_SIZE = (128, 128)
HOG_PARAMS = {
    "orientations": 9,
    # Use larger pixels_per_cell by default to reduce feature dimensionality and speed up training
    "pixels_per_cell": (16, 16),
    "cells_per_block": (2, 2),
    "block_norm": "L2-Hys",
    "transform_sqrt": True,
    "feature_vector": True,
}
# Controls to keep training time within target. Adjust as needed.
MAX_SAMPLES = 20000  # limit total samples (both classes) to this many to speed up training
SUBSAMPLE_RATIO = 0.75  # further subsample fraction of available data (applied after MAX_SAMPLES)
def load_dataset():
    X = []
    y = []
    real_path = os.path.join(DATASET_DIR, "REAL")
    fake_path = os.path.join(DATASET_DIR, "FAKE")

    def process_image(path, label):
        img = cv2.imread(path)
        if img is None:
            print(f"Warning: failed to read {path}")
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
    # Subsample to 75% to speed up training (user requested)
    rng = np.random.RandomState(42)
    if len(y) > 0:
        n_samples = int(len(y) * 0.75)
        if 0 < n_samples < len(y):
            idx = rng.choice(len(y), size=n_samples, replace=False)
            X = X[idx]
            y = y[idx]
    return X, y


def train_and_save():
    X, y = load_dataset()
    print("Loaded dataset shape:", X.shape, y.shape)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y, shuffle=True
    )

    scaler = StandardScaler()
    X_train_s = scaler.fit_transform(X_train)
    X_test_s = scaler.transform(X_test)

    models = {}

    # --- Model 1: SGDClassifier (similar to your original) ---
    sgd = SGDClassifier(
        loss="log_loss",
        max_iter=3000,
        tol=1e-4,
        random_state=42,
        class_weight="balanced",
        alpha=1e-4,
        learning_rate="optimal",
    )
    print("Training SGDClassifier...")
    start = time.time()
    sgd.fit(X_train_s, y_train)
    print("SGD done in", time.time() - start)
    models["sgd"] = sgd

    # --- Model 2: K-Nearest Neighbors (very fast to train) ---
    knn = KNeighborsClassifier(n_neighbors=5, n_jobs=-1)
    print("Training KNN (quick)...")
    start = time.time()
    knn.fit(X_train_s, y_train)
    print("KNN done in", time.time() - start)
    models["knn"] = knn

    # Evaluate and save
    out_dir = BASE_DIR
    joblib.dump(scaler, os.path.join(out_dir, "scaler.pkl"))
    print("Saved scaler to scaler.pkl")

    config = {"hog_params": HOG_PARAMS, "models": {}}

    for name, m in models.items():
        fname = f"{name}_fake_real_model.pkl"
        joblib.dump(m, os.path.join(out_dir, fname))
        config["models"][name] = fname
        print(f"Saved {name} -> {fname}")

        # quick eval
        y_pred = m.predict(X_test_s)
        acc = accuracy_score(y_test, y_pred)
        print(f"{name} accuracy: {acc:.4f}")
        print(classification_report(y_test, y_pred))

    # also save config
    with open(os.path.join(out_dir, "config.json"), "w") as f:
        json.dump(config, f, indent=2)
    print("Saved config.json")
    # create placeholder metrics files if not present
    for name in config['models'].keys():
        metrics_path = os.path.join(out_dir, f"{name}_metrics.json")
        if not os.path.exists(metrics_path):
            placeholder = {"accuracy": None, "confusion_matrix": None, "classification_report": None}
            with open(metrics_path, 'w') as mf:
                json.dump(placeholder, mf)
            print(f"Wrote placeholder metrics for {name}")


if __name__ == "__main__":
    train_and_save()
