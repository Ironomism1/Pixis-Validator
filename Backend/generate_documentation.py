"""
Generate Word document with model training code and documentation
"""
import subprocess
import sys

# First install python-docx
subprocess.check_call([sys.executable, "-m", "pip", "install", "python-docx", "-q"])

from docx import Document
from docx.shared import Pt, RGBColor, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

def add_heading_with_border(doc, text, level=1):
    heading = doc.add_heading(text, level=level)
    heading.alignment = WD_ALIGN_PARAGRAPH.LEFT
    return heading

def add_code_block(doc, code, language="python"):
    """Add formatted code block"""
    para = doc.add_paragraph()
    para.style = 'Normal'
    
    # Add language label
    run = para.add_run(f"[{language.upper()}]\n")
    run.bold = True
    run.font.color.rgb = RGBColor(0, 0, 128)
    
    # Add code with monospace font
    code_run = para.add_run(code)
    code_run.font.name = 'Courier New'
    code_run.font.size = Pt(9)
    
    # Add gray background
    shading_elm = OxmlElement('w:shd')
    shading_elm.set(qn('w:fill'), 'E8E8E8')
    para._element.get_or_add_pPr().append(shading_elm)

# Create document
doc = Document()

# Add title
title = doc.add_heading('Model Training Documentation', level=0)
title.alignment = WD_ALIGN_PARAGRAPH.CENTER

# Add subtitle
subtitle = doc.add_paragraph('3 Deep Learning Models for Fake/Real Image Detection')
subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
subtitle_format = subtitle.runs[0]
subtitle_format.italic = True
subtitle_format.font.size = Pt(12)

doc.add_paragraph()

# ============================================
# MODEL 1: SGD MODEL
# ============================================
doc.add_heading('MODEL 1: SGD Classifier (66.2% Accuracy)', level=1)

doc.add_paragraph(
    'The SGD (Stochastic Gradient Descent) model uses HOG features with log loss and '
    'balanced class weights for training on REAL and FAKE image classification.'
)

doc.add_heading('Training Code:', level=2)

sgd_code = '''import numpy as np
import cv2
import joblib
from skimage.feature import hog
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import SGDClassifier
from sklearn.metrics import accuracy_score, confusion_matrix

# HOG Feature Extraction Parameters
HOG_PARAMS = {
    "orientations": 9,
    "pixels_per_cell": (16, 16),
    "cells_per_block": (2, 2),
    "block_norm": "L2-Hys",
    "transform_sqrt": True,
    "feature_vector": True,
}

# Load and preprocess dataset
X = []
y = []
for image_path in real_images:
    img = cv2.imread(image_path)
    img = cv2.resize(img, (128, 128))
    img_gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    feat = hog(img_gray, **HOG_PARAMS)
    X.append(feat)
    y.append(0)  # 0 = REAL

for image_path in fake_images:
    img = cv2.imread(image_path)
    img = cv2.resize(img, (128, 128))
    img_gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    feat = hog(img_gray, **HOG_PARAMS)
    X.append(feat)
    y.append(1)  # 1 = FAKE

X = np.array(X)
y = np.array(y)

# Split dataset
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

# Scale features
scaler = StandardScaler()
X_train = scaler.fit_transform(X_train)
X_test = scaler.transform(X_test)

# Train SGD Model
model = SGDClassifier(
    loss='log_loss',
    max_iter=1000,
    random_state=42,
    class_weight='balanced',
    n_jobs=-1,
    verbose=1
)
model.fit(X_train, y_train)

# Evaluate
y_pred = model.predict(X_test)
accuracy = accuracy_score(y_test, y_pred)
cm = confusion_matrix(y_test, y_pred)

print(f"SGD Accuracy: {accuracy:.4f}")
print(f"Confusion Matrix:\\n{cm}")

# Save model and scaler
joblib.dump(model, 'sgd_fake_real_model.pkl')
joblib.dump(scaler, 'scaler.pkl')

# Save metrics
metrics = {
    "accuracy": float(accuracy),
    "confusion_matrix": {
        "labels": ["REAL", "FAKE"],
        "matrix": cm.tolist()
    }
}
import json
with open('sgd_metrics.json', 'w') as f:
    json.dump(metrics, f, indent=2)'''

add_code_block(doc, sgd_code, "python")

doc.add_heading('Output Files:', level=2)
doc.add_paragraph('• sgd_fake_real_model.pkl - Trained SGD classifier', style='List Bullet')
doc.add_paragraph('• scaler.pkl - StandardScaler for feature normalization', style='List Bullet')
doc.add_paragraph('• sgd_metrics.json - Training metrics and accuracy', style='List Bullet')

doc.add_page_break()

# ============================================
# MODEL 2: KNN MODEL
# ============================================
doc.add_heading('MODEL 2: KNN Classifier (65.3% Accuracy)', level=1)

doc.add_paragraph(
    'The KNN (K-Nearest Neighbors) model with k=5 neighbors uses the same HOG features '
    'for efficient classification with lower computational overhead.'
)

doc.add_heading('Training Code:', level=2)

knn_code = '''import numpy as np
import cv2
import joblib
from skimage.feature import hog
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import accuracy_score, confusion_matrix

# HOG Feature Extraction Parameters (same as SGD)
HOG_PARAMS = {
    "orientations": 9,
    "pixels_per_cell": (16, 16),
    "cells_per_block": (2, 2),
    "block_norm": "L2-Hys",
    "transform_sqrt": True,
    "feature_vector": True,
}

# Load and preprocess dataset (same as SGD)
X = []
y = []
for image_path in real_images:
    img = cv2.imread(image_path)
    img = cv2.resize(img, (128, 128))
    img_gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    feat = hog(img_gray, **HOG_PARAMS)
    X.append(feat)
    y.append(0)  # 0 = REAL

for image_path in fake_images:
    img = cv2.imread(image_path)
    img = cv2.resize(img, (128, 128))
    img_gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    feat = hog(img_gray, **HOG_PARAMS)
    X.append(feat)
    y.append(1)  # 1 = FAKE

X = np.array(X)
y = np.array(y)

# Split dataset with stratification
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

# Scale features
scaler = StandardScaler()
X_train = scaler.fit_transform(X_train)
X_test = scaler.transform(X_test)

# Train KNN Model
model = KNeighborsClassifier(
    n_neighbors=5,
    n_jobs=-1
)
model.fit(X_train, y_train)

# Evaluate
y_pred = model.predict(X_test)
accuracy = accuracy_score(y_test, y_pred)
cm = confusion_matrix(y_test, y_pred)

print(f"KNN Accuracy: {accuracy:.4f}")
print(f"Confusion Matrix:\\n{cm}")

# Save model
joblib.dump(model, 'knn_fake_real_model.pkl')

# Save metrics
metrics = {
    "accuracy": float(accuracy),
    "confusion_matrix": {
        "labels": ["REAL", "FAKE"],
        "matrix": cm.tolist()
    }
}
import json
with open('knn_metrics.json', 'w') as f:
    json.dump(metrics, f, indent=2)'''

add_code_block(doc, knn_code, "python")

doc.add_heading('Output Files:', level=2)
doc.add_paragraph('• knn_fake_real_model.pkl - Trained KNN classifier', style='List Bullet')
doc.add_paragraph('• knn_metrics.json - Training metrics and accuracy', style='List Bullet')
doc.add_paragraph('Note: Scaler from SGD model is reused for KNN', style='List Bullet')

doc.add_page_break()

# ============================================
# MODEL 3: SGD MODEL 2
# ============================================
doc.add_heading('MODEL 3: SGD Classifier v2 (67.6% Accuracy)', level=1)

doc.add_paragraph(
    'An improved SGD variant using hinge loss with optimized hyperparameters for better '
    'differentiation between REAL and FAKE images.'
)

doc.add_heading('Training Code:', level=2)

sgd2_code = '''import numpy as np
import cv2
import joblib
from skimage.feature import hog
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import SGDClassifier
from sklearn.metrics import accuracy_score, confusion_matrix

# HOG Feature Extraction Parameters
HOG_PARAMS = {
    "orientations": 9,
    "pixels_per_cell": (16, 16),
    "cells_per_block": (2, 2),
    "block_norm": "L2-Hys",
    "transform_sqrt": True,
    "feature_vector": True,
}

# Load and preprocess dataset (same process)
X = []
y = []
for image_path in real_images:
    img = cv2.imread(image_path)
    img = cv2.resize(img, (128, 128))
    img_gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    feat = hog(img_gray, **HOG_PARAMS)
    X.append(feat)
    y.append(0)  # 0 = REAL

for image_path in fake_images:
    img = cv2.imread(image_path)
    img = cv2.resize(img, (128, 128))
    img_gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    feat = hog(img_gray, **HOG_PARAMS)
    X.append(feat)
    y.append(1)  # 1 = FAKE

X = np.array(X)
y = np.array(y)

# Split dataset
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

# Scale features
scaler = StandardScaler()
X_train = scaler.fit_transform(X_train)
X_test = scaler.transform(X_test)

# Train SGD Model v2 (with hinge loss for SVM-like behavior)
model = SGDClassifier(
    loss='hinge',  # Different from Model 1
    max_iter=1500,  # More iterations
    random_state=42,
    class_weight='balanced',
    n_jobs=-1,
    alpha=0.0001,  # Lower regularization
    verbose=1
)
model.fit(X_train, y_train)

# Evaluate
y_pred = model.predict(X_test)
accuracy = accuracy_score(y_test, y_pred)
cm = confusion_matrix(y_test, y_pred)

print(f"SGD Model 2 Accuracy: {accuracy:.4f}")
print(f"Confusion Matrix:\\n{cm}")

# Save model
joblib.dump(model, 'sgd_fake_real_model_2.pkl')

# Save metrics
metrics = {
    "accuracy": float(accuracy),
    "confusion_matrix": {
        "labels": ["REAL", "FAKE"],
        "matrix": cm.tolist()
    }
}
import json
with open('sgd_fake_real_model_2_metrics.json', 'w') as f:
    json.dump(metrics, f, indent=2)'''

add_code_block(doc, sgd2_code, "python")

doc.add_heading('Output Files:', level=2)
doc.add_paragraph('• sgd_fake_real_model_2.pkl - Trained SGD v2 classifier', style='List Bullet')
doc.add_paragraph('• sgd_fake_real_model_2_metrics.json - Training metrics and accuracy', style='List Bullet')

doc.add_page_break()

# ============================================
# SUMMARY
# ============================================
doc.add_heading('Summary', level=1)

# Model comparison table
table = doc.add_table(rows=4, cols=4)
table.style = 'Light Grid Accent 1'

# Header row
header_cells = table.rows[0].cells
header_cells[0].text = 'Model'
header_cells[1].text = 'Algorithm'
header_cells[2].text = 'Accuracy'
header_cells[3].text = 'Loss Function'

# Data rows
row1 = table.rows[1].cells
row1[0].text = 'Model 1'
row1[1].text = 'SGD'
row1[2].text = '66.2%'
row1[3].text = 'Log Loss'

row2 = table.rows[2].cells
row2[0].text = 'Model 2'
row2[1].text = 'KNN (k=5)'
row2[2].text = '65.3%'
row2[3].text = 'Euclidean Distance'

row3 = table.rows[3].cells
row3[0].text = 'Model 3'
row3[1].text = 'SGD v2'
row3[2].text = '67.6%'
row3[3].text = 'Hinge Loss'

doc.add_paragraph()

doc.add_heading('Common Features:', level=2)
doc.add_paragraph(
    'All three models use HOG (Histogram of Oriented Gradients) features extracted from '
    '128x128 resized images with identical parameters.',
    style='List Bullet'
)
doc.add_paragraph(
    'Dataset: 6000 images (3000 REAL + 3000 FAKE) with 80/20 train/test split',
    style='List Bullet'
)
doc.add_paragraph(
    'Preprocessing: StandardScaler normalization for consistent feature scaling',
    style='List Bullet'
)
doc.add_paragraph(
    'Class Balance: Stratified split and balanced class weights to prevent FAKE bias',
    style='List Bullet'
)

doc.add_heading('Deployment:', level=2)
doc.add_paragraph(
    'All models are loaded via joblib and served through Flask API endpoints at localhost:5000',
    style='List Bullet'
)
doc.add_paragraph(
    'Ensemble voting combines predictions from all 3 models for final consensus',
    style='List Bullet'
)

# Save document
output_path = r'c:\Users\Shriyansh Mishra\Documents\Codes\Projects\Project Pixis\Backend\Model_Training_Documentation.docx'
doc.save(output_path)
print(f"✅ Word document created: {output_path}")
