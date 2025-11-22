# 🚀 PROJECT PIXIS - QUICK START COMMANDS

## ⚡ FASTEST WAY TO RUN

### PowerShell (Recommended - Auto-starts both services)
```powershell
cd "c:\Users\Shriyansh Mishra\Documents\Codes\Projects\Project Pixis"
.\RUN_APP.ps1
```
This will automatically start both backend and frontend in separate windows!

---

### Batch File (Alternative)
```cmd
cd "c:\Users\Shriyansh Mishra\Documents\Codes\Projects\Project Pixis"
RUN_APP.bat
```

---

## 🔧 MANUAL START (3 Easy Steps)

### Step 1️⃣: Start Backend (Terminal 1)
```powershell
cd "c:\Users\Shriyansh Mishra\Documents\Codes\Projects\Project Pixis\Backend"
.\.venv\Scripts\python.exe app.py
```
✅ Wait for: `Running on http://127.0.0.1:5000`

### Step 2️⃣: Start Frontend (Terminal 2)
```powershell
cd "c:\Users\Shriyansh Mishra\Documents\Codes\Projects\Project Pixis\frontend"
npm run dev
```
✅ Wait for: `http://localhost:3000` or `http://localhost:3002`

### Step 3️⃣: Open Browser
Go to one of these URLs:
- http://localhost:3000
- http://localhost:3002
- http://localhost:3001

(Vite will show which port in the terminal)

---

## 📊 VERIFY IT'S WORKING

### Test Backend Models
```powershell
$response = Invoke-WebRequest -Uri "http://localhost:5000/models" -UseBasicParsing
$response.Content | ConvertFrom-Json | Select-Object -ExpandProperty models | ForEach-Object {
    Write-Host "$($_.id): $($_.metrics.accuracy * 100)%"
}
```

Should show:
```
sgd: 66.2%
knn: 65.3%
sgd_fake_real_model_2: 67.6%
```

---

## 🛑 HOW TO STOP

### Option 1: Close Windows
Close the terminal windows running backend and frontend

### Option 2: Kill Processes
```powershell
Get-Process -Name python* | Stop-Process -Force
Get-Process -Name node* | Stop-Process -Force
```

---

## 📱 URLS WHEN RUNNING

| Service | URL | Purpose |
|---------|-----|---------|
| Backend API | http://localhost:5000 | Model predictions & heatmaps |
| Frontend | http://localhost:3000 (or 3002) | Web UI for analysis |
| Models Endpoint | http://localhost:5000/models | See model metrics |
| Predict Endpoint | http://localhost:5000/predict | Send images for prediction |
| Heatmap Endpoint | http://localhost:5000/gradcam | Generate heatmaps |

---

## 🎯 USAGE FLOW

1. **Start Both Services** → Use RUN_APP.ps1 or manual steps
2. **Open Browser** → Navigate to frontend URL
3. **Upload Image** → Click to select REAL or FAKE image
4. **View Results** → See predictions from all 3 models
5. **Analyze** → Toggle between ORIGINAL/OVERLAY/HEATMAP modes
6. **Adjust** → Use alpha slider for transparency

---

## 🐛 QUICK TROUBLESHOOTING

### "Port already in use"
```powershell
Get-Process -Name python*, node* | Stop-Process -Force
```

### "Backend not responding"
- Check backend terminal for errors
- Make sure port 5000 is free
- Restart backend with: `python app.py`

### "Frontend not loading"
- Check frontend terminal for build errors
- Try different port (3000, 3001, 3002, 3003...)
- Run: `npm install` in frontend folder

### "Models showing wrong accuracy"
- Backend is using mock data
- Restart backend and refresh frontend
- Verify with `/models` endpoint

---

## 📝 CONFIGURATION FILES

| File | Purpose |
|------|---------|
| `Backend/app.py` | Main Flask API |
| `Backend/utils.py` | HOG feature extraction & model loading |
| `Backend/config.json` | Model list configuration |
| `Backend/requirements.txt` | Python dependencies |
| `frontend/package.json` | Node dependencies |
| `frontend/vite.config.ts` | Vite build config |
| `README.md` | Full documentation |

---

## ✨ FEATURES

✅ 3 Trained ML Models (SGD, KNN, SGD v2)  
✅ Ensemble Voting for Better Predictions  
✅ Visual Heatmap Analysis  
✅ Multiple Display Modes (Overlay, Side-by-Side, etc.)  
✅ Adjustable Transparency (Alpha Slider)  
✅ Model Metrics Dashboard  
✅ Dark Mode Support  
✅ History Tracking  

---

## 📊 MODEL DETAILS

| Model | Algorithm | Accuracy | Speed |
|-------|-----------|----------|-------|
| Model 1 | SGD (Log Loss) | 66.2% | Fast ⚡ |
| Model 2 | KNN (k=5) | 65.3% | Fast ⚡ |
| Model 3 | SGD (Hinge Loss) | 67.6% | Fast ⚡ |

All trained on: 6000 images (3000 REAL + 3000 FAKE)  
Features: HOG (9 orientations, 16×16 pixels_per_cell)  
Size: 128 × 128 pixels

---

## 💡 TIPS

- Heatmap shows which regions the model considers important
- Ensemble voting uses majority vote from all 3 models
- Switch modes in the Visual Analysis panel
- Alpha slider: 0 (transparent) to 1 (opaque)
- All predictions run in parallel for faster results
- Models use StandardScaler normalization

---

## 📚 MORE HELP

See `README.md` in project root for:
- Full API documentation
- Installation instructions
- Model training guide
- Project structure
- Advanced troubleshooting

---

**Ready to analyze? Just run: `.\RUN_APP.ps1` 🚀**
