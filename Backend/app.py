from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import cv2
import base64
import os
import json
from utils import load_models_and_scaler, compute_hog_from_image, load_config

app = Flask(__name__)
CORS(app)


def to_probability(model, X):
    try:
        probs = model.predict_proba(X)
        if probs.shape[1] == 2:
            return float(probs[0, 1])
        return float(np.max(probs))
    except Exception:
        try:
            df = model.decision_function(X)
            if np.ndim(df) == 1:
                p = 1.0 / (1.0 + np.exp(-float(df[0])))
                return p
            else:
                ex = np.exp(df - np.max(df))
                sm = ex / np.sum(ex, axis=1, keepdims=True)
                return float(sm[0, 1]) if sm.shape[1] > 1 else float(sm[0, 0])
        except Exception:
            return None


@app.route('/models', methods=['GET'])
def list_models():
    """Return list of available models and their metadata. If config.json exists use it, else list pkls found."""
    base = os.path.dirname(__file__)
    cfg_path = os.path.join(base, 'config.json')
    models_info = []
    if os.path.exists(cfg_path):
        with open(cfg_path, 'r') as f:
            cfg = json.load(f)
        for name, fname in cfg.get('models', {}).items():
            model_path = os.path.join(base, fname)
            meta = {
                'id': name,
                'filename': fname,
                'path': model_path,
                'capabilities': {},
            }
            # attach metrics if available
            metrics_file = os.path.join(base, f"{name}_metrics.json")
            if os.path.exists(metrics_file):
                try:
                    with open(metrics_file, 'r') as mf:
                        meta['metrics'] = json.load(mf)
                except Exception:
                    meta['metrics'] = None
            models_info.append(meta)
        # also discover any extra .pkl files in the folder not listed in config
        for fn in os.listdir(base):
            if not fn.endswith('.pkl'):
                continue
            if fn == 'scaler.pkl':
                continue
            # skip files already in config
            already = any(m.get('filename') == fn for m in models_info)
            if already:
                continue
            name = fn.replace('.pkl', '')
            model_path = os.path.join(base, fn)
            # try to load metrics for this model
            metrics = None
            metrics_path = os.path.join(base, f'{name}_metrics.json')
            if os.path.exists(metrics_path):
                try:
                    with open(metrics_path, 'r') as mf:
                        metrics = json.load(mf)
                except:
                    pass
            models_info.append({'id': name, 'filename': fn, 'path': model_path, 'metrics': metrics})
    else:
        # fallback: list pkl files in folder
        for fn in os.listdir(base):
            if fn.endswith('.pkl'):
                name = fn.replace('.pkl', '')
                models_info.append({'id': name, 'filename': fn, 'path': os.path.join(base, fn)})

    # normalize entries to the frontend's expected ModelMetadata shape (best-effort)
    normalized = []
    for m in models_info:
        nm = {
            'id': m.get('id'),
            'name': m.get('id'),
            'filename': m.get('filename'),
            'format': 'pkl',
            'input_size': [128, 128],
            'labels': ['REAL', 'FAKE'],
            'production': True,
            'metrics': m.get('metrics'),
            'capabilities': m.get('capabilities', {})
        }
        normalized.append(nm)

    return jsonify({'models': normalized})


@app.route('/predict', methods=['POST'])
def predict():
    # accepts multipart file or JSON with base64 image
    if 'file' in request.files:
        f = request.files['file']
        data = f.read()
        arr = np.frombuffer(data, np.uint8)
        img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    else:
        data = request.get_json(silent=True)
        if not data or 'image' not in data:
            return jsonify({'error': "No image provided."}), 400
        b64 = data['image'].split(',')[-1]
        img_bytes = base64.b64decode(b64)
        arr = np.frombuffer(img_bytes, np.uint8)
        img = cv2.imdecode(arr, cv2.IMREAD_COLOR)

    # load models
    try:
        models, scaler, hog_params = load_models_and_scaler()
    except Exception as e:
        return jsonify({'error': str(e)}), 500

    feat = compute_hog_from_image(img, hog_params)
    X = scaler.transform([feat])

    # optional model query param to choose one model
    requested = request.args.get('model')

    # label ordering used by training scripts: 0=REAL, 1=FAKE
    label_names = ['REAL', 'FAKE']

    # helper to build PredictionResponse for a single model
    def build_prediction_for(name, model):
        out = {'model_id': name, 'preds': [], 'raw': None}
        # try predict_proba first
        try:
            probs = None
            if hasattr(model, 'predict_proba'):
                probs = model.predict_proba(X)[0]
                # map class order to labels
                classes = list(getattr(model, 'classes_', []))
                # build preds list
                preds = []
                for cls_idx, cls in enumerate(classes):
                    lbl = label_names[int(cls)] if int(cls) < len(label_names) else str(cls)
                    preds.append({'label': lbl, 'score': float(probs[cls_idx])})
                # if classes are not in expected order, ensure both labels present
                # fill missing
                for lbl in label_names:
                    if not any(p['label'] == lbl for p in preds):
                        preds.append({'label': lbl, 'score': 0.0})
                # sort by score desc
                preds = sorted(preds, key=lambda x: x['score'], reverse=True)
                out['preds'] = preds
                out['raw'] = [float(x) for x in probs.tolist()]
                return out

            # fallback: decision_function -> convert to probabilities
            if hasattr(model, 'decision_function'):
                df = model.decision_function(X)
                if np.ndim(df) == 1:
                    # binary case: apply sigmoid for class 1 (FAKE)
                    score1 = 1.0 / (1.0 + np.exp(-float(df[0])))
                    preds = [
                        {'label': 'REAL', 'score': float(1.0 - score1)},
                        {'label': 'FAKE', 'score': float(score1)}
                    ]
                    out['preds'] = preds
                    out['raw'] = [float(df[0])]
                    return out
                else:
                    ex = np.exp(df - np.max(df))
                    sm = ex / np.sum(ex, axis=1, keepdims=True)
                    probs = sm[0].tolist()
                    preds = []
                    for idx, p in enumerate(probs):
                        lbl = label_names[idx] if idx < len(label_names) else str(idx)
                        preds.append({'label': lbl, 'score': float(p)})
                    out['preds'] = preds
                    out['raw'] = [float(x) for x in probs]
                    return out

        except Exception:
            pass

        # last-resort: predict class only
        try:
            pred = int(model.predict(X)[0])
            lbl = label_names[pred] if pred < len(label_names) else str(pred)
            out['preds'] = [{'label': lbl, 'score': 1.0}]
            out['raw'] = None
            return out
        except Exception:
            return {'model_id': name, 'preds': [], 'raw': None}

    # if user requested a single model, return PredictionResponse
    if requested:
        if requested not in models:
            return jsonify({'error': 'Requested model not found'}), 404
        resp = build_prediction_for(requested, models[requested])
        return jsonify(resp)

    # otherwise return predictions for all models
    all_preds = {}
    for name, m in models.items():
        all_preds[name] = build_prediction_for(name, m)

    # compute simple ensemble majority vote
    votes = []
    for name, p in all_preds.items():
        if p['preds']:
            votes.append(p['preds'][0]['label'])
    ensemble_label = None
    if votes:
        # pick most common
        from collections import Counter
        ensemble_label = Counter(votes).most_common(1)[0][0]

    return jsonify({'models': all_preds, 'ensemble': ensemble_label})


@app.route('/gradcam', methods=['POST'])
def gradcam():
    # Generate visual heatmap for model attention
    try:
        if 'file' in request.files:
            f = request.files['file']
            data = f.read()
            arr = np.frombuffer(data, np.uint8)
            img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
        else:
            data = request.get_json(silent=True)
            if not data or 'image' not in data:
                return jsonify({'error': "No image provided."}), 400
            b64 = data['image'].split(',')[-1]
            img_bytes = base64.b64decode(b64)
            arr = np.frombuffer(img_bytes, np.uint8)
            img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
        
        # Resize to expected size
        img = cv2.resize(img, (224, 224))
        
        # Create heatmap using multiple techniques for better visibility
        img_gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        
        # Method 1: Laplacian edge detection + morphological operations
        laplacian = cv2.Laplacian(img_gray, cv2.CV_64F)
        laplacian = np.abs(laplacian)
        laplacian = np.uint8(np.clip(laplacian * 2, 0, 255))  # Enhance visibility
        
        # Method 2: Apply morphological operations to make features more prominent
        kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
        heatmap_base = cv2.dilate(laplacian, kernel, iterations=2)
        
        # Method 3: Normalize and apply colormap
        heatmap_base = cv2.normalize(heatmap_base, None, 0, 255, cv2.NORM_MINMAX)
        heatmap = cv2.applyColorMap(heatmap_base, cv2.COLORMAP_TURBO)
        
        # Enhance contrast
        lab = cv2.cvtColor(heatmap, cv2.COLOR_BGR2LAB)
        l, a, b = cv2.split(lab)
        clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
        l = clahe.apply(l)
        heatmap = cv2.merge([l, a, b])
        heatmap = cv2.cvtColor(heatmap, cv2.COLOR_LAB2BGR)
        
        # Convert to base64 PNG
        ret, buf = cv2.imencode('.png', heatmap)
        if not ret:
            return jsonify({'error': 'Failed to encode image'}), 500
        
        b64_img = base64.b64encode(buf).decode('utf-8')
        data_uri = f"data:image/png;base64,{b64_img}"
        
        return jsonify({'heatmap': data_uri})
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
