"""
Retrain models with balanced datasets and better training parameters
"""
import os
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

HOG_PARAMS_QUICK = {
    "orientations": 9,
    "pixels_per_cell": (16, 16),
    "cells_per_block": (2, 2),
    "block_norm": "L2-Hys",
    "transform_sqrt": True,
    "feature_vector": True,
}

def load_balanced_dataset(max_per_class=2000):
    """Load dataset with equal samples from each class"""
    X = []
    y = []
    real_path = os.path.join(DATASET_DIR, "REAL")
    fake_path = os.path.join(DATASET_DIR, "FAKE")

    def process_image(path, label):
        try:
            img = cv2.imread(path)
            if img is None:
                return None
            img = cv2.resize(img, IMAGE_SIZE)
            img_gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
            feat = hog(img_gray, **HOG_PARAMS_QUICK)
            return feat, label
        except:
            return None

    # Load REAL images (label=0)
    count_real = 0
    for fname in os.listdir(real_path):
        if count_real >= max_per_class:
            break
        result = process_image(os.path.join(real_path, fname), 0)
        if result:
            feat, label = result
            X.append(feat)
            y.append(label)
            count_real += 1

    # Load FAKE images (label=1)
    count_fake = 0
    for fname in os.listdir(fake_path):
        if count_fake >= max_per_class:
            break
        result = process_image(os.path.join(fake_path, fname), 1)
        if result:
            feat, label = result
            X.append(feat)
            y.append(label)
            count_fake += 1

    print(f"Loaded {count_real} REAL and {count_fake} FAKE images")
    return np.array(X), np.array(y)

def train_sgd():
    print("\n=== Training SGD Model ===")
    X, y = load_balanced_dataset(max_per_class=3000)
    
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    scaler = StandardScaler()
    X_train = scaler.fit_transform(X_train)
    X_test = scaler.transform(X_test)
    
    # Train with class weight to handle imbalance
    model = SGDClassifier(
        loss='log_loss',
        max_iter=1000,
        random_state=42,
        class_weight='balanced',
        n_jobs=-1,
        verbose=1
    )
    model.fit(X_train, y_train)
    
    y_pred = model.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    print(f"SGD Accuracy: {acc:.4f}")
    print(f"Classification Report:\n{classification_report(y_test, y_pred, target_names=['REAL', 'FAKE'])}")
    
    # Save model
    joblib.dump(model, os.path.join(BASE_DIR, 'sgd_fake_real_model.pkl'))
    joblib.dump(scaler, os.path.join(BASE_DIR, 'scaler.pkl'))
    
    # Save metrics
    metrics = {
        "accuracy": float(acc),
        "train_size": len(X_train),
        "test_size": len(X_test),
        "confusion_matrix": confusion_matrix(y_test, y_pred).tolist(),
        "labels": ["REAL", "FAKE"]
    }
    with open(os.path.join(BASE_DIR, 'sgd_metrics.json'), 'w') as f:
        json.dump(metrics, f, indent=2)
    
    return scaler

def train_knn(scaler):
    print("\n=== Training KNN Model ===")
    X, y = load_balanced_dataset(max_per_class=3000)
    
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    X_train = scaler.fit_transform(X_train)
    X_test = scaler.transform(X_test)
    
    # Train KNN with fewer neighbors
    model = KNeighborsClassifier(n_neighbors=5, n_jobs=-1)
    model.fit(X_train, y_train)
    
    y_pred = model.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    print(f"KNN Accuracy: {acc:.4f}")
    print(f"Classification Report:\n{classification_report(y_test, y_pred, target_names=['REAL', 'FAKE'])}")
    
    # Save model
    joblib.dump(model, os.path.join(BASE_DIR, 'knn_fake_real_model.pkl'))
    
    # Save metrics
    metrics = {
        "accuracy": float(acc),
        "train_size": len(X_train),
        "test_size": len(X_test),
        "confusion_matrix": confusion_matrix(y_test, y_pred).tolist(),
        "labels": ["REAL", "FAKE"]
    }
    with open(os.path.join(BASE_DIR, 'knn_metrics.json'), 'w') as f:
        json.dump(metrics, f, indent=2)

def train_sgd_2(scaler):
    print("\n=== Training SGD Model 2 (with different params) ===")
    X, y = load_balanced_dataset(max_per_class=3000)
    
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    X_train = scaler.fit_transform(X_train)
    X_test = scaler.transform(X_test)
    
    # Train with different hyperparameters
    model = SGDClassifier(
        loss='hinge',  # Use hinge instead of log
        max_iter=1500,
        random_state=42,
        class_weight='balanced',
        n_jobs=-1,
        alpha=0.0001,
        verbose=1
    )
    model.fit(X_train, y_train)
    
    y_pred = model.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    print(f"SGD Model 2 Accuracy: {acc:.4f}")
    print(f"Classification Report:\n{classification_report(y_test, y_pred, target_names=['REAL', 'FAKE'])}")
    
    # Save model
    joblib.dump(model, os.path.join(BASE_DIR, 'sgd_fake_real_model_2.pkl'))
    
    # Save metrics
    metrics = {
        "accuracy": float(acc),
        "train_size": len(X_train),
        "test_size": len(X_test),
        "confusion_matrix": confusion_matrix(y_test, y_pred).tolist(),
        "labels": ["REAL", "FAKE"]
    }
    with open(os.path.join(BASE_DIR, 'sgd_fake_real_model_2_metrics.json'), 'w') as f:
        json.dump(metrics, f, indent=2)

if __name__ == '__main__':
    print("Retraining models with balanced datasets...")
    scaler = train_sgd()
    train_knn(scaler)
    train_sgd_2(scaler)
    print("\nAll models retrained and saved!")
