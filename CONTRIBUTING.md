# Contributing to Pixis Validator

Thank you for your interest in contributing to **Pixis Validator**! We welcome all contributions, from bug reports to feature implementations.

## Code of Conduct

Be respectful, inclusive, and constructive in all interactions.

## Getting Started

### 1. Fork & Clone
```bash
git clone https://github.com/YOUR-USERNAME/Pixis-Validator.git
cd Pixis-Validator
```

### 2. Set Up Development Environment

**Backend:**
```powershell
cd Backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
```

**Frontend:**
```bash
cd frontend
npm install
```

### 3. Create a Feature Branch
```bash
git checkout -b feature/your-feature-name
```

## Development Workflow

### Backend Development
- Place Python files in `Backend/` directory
- Follow PEP 8 style guide
- Add type hints where possible
- Test with: `python -m pytest`

### Frontend Development
- Follow TypeScript best practices
- Use functional components with hooks
- Maintain component organization
- Test with: `npm run test` (if configured)

## Making Changes

### 1. Make Your Changes
- Keep commits atomic and meaningful
- Write clear commit messages
- Reference issues if applicable

### 2. Test Your Changes
```bash
# Backend
cd Backend
.\.venv\Scripts\python.exe app.py

# Frontend (in separate terminal)
cd frontend
npm run dev
```

### 3. Commit & Push
```bash
git add .
git commit -m "feat: add descriptive message"
git push origin feature/your-feature-name
```

## Pull Request Process

1. **Title Format**: `[type]: description`
   - Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`

2. **Description**: Include
   - What changes were made
   - Why the changes were needed
   - How to test the changes
   - Any breaking changes

3. **Example PR**:
   ```
   feat: Add ensemble prediction confidence scoring
   
   - Implemented confidence calculation across 3 models
   - Updated API response with confidence metrics
   - Added UI display for confidence percentage
   - Tested with 50+ images
   ```

4. **Code Review**: Wait for maintainer feedback

## Issues & Bug Reports

### Reporting Bugs
**Title**: `[BUG] Clear description`

```markdown
## Description
What happened?

## Steps to Reproduce
1. Step 1
2. Step 2
3. Step 3

## Expected Behavior
What should have happened?

## Actual Behavior
What actually happened?

## Screenshots
(if applicable)

## Environment
- OS: Windows 11
- Python: 3.13
- Node: 18.0
```

### Feature Requests
**Title**: `[FEATURE] Description`

```markdown
## Description
What feature would you like?

## Use Case
Why is this needed?

## Proposed Solution
How should it work?

## Alternatives
Other approaches?
```

## Development Guidelines

### Code Style

**Python:**
```python
# Use type hints
def predict_image(image_path: str) -> dict[str, Any]:
    """Predict if image is fake or real."""
    pass

# Use docstrings
class ImageClassifier:
    """Classifies images using ensemble learning."""
    pass
```

**TypeScript:**
```typescript
// Use interfaces
interface PredictionResult {
  ensemble_prediction: string;
  confidence: number;
  model_predictions: ModelPrediction[];
}

// Use proper typing
function fetchPrediction(imagePath: string): Promise<PredictionResult> {
  // ...
}
```

### Component Organization

**Frontend Components:**
```
components/
├── features/
│   ├── ImageUploader.tsx      # Single responsibility
│   ├── PredictionsCard.tsx
│   └── index.ts               # Barrel export
├── ui/
│   ├── Button.tsx
│   └── index.ts
└── layout/
    ├── Navbar.tsx
    └── index.ts
```

### Commit Message Convention

```
[type](scope): subject

body

footer
```

**Types**: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`

**Examples:**
```
feat(backend): add ensemble voting mechanism
fix(frontend): resolve heatmap rendering issue
docs(readme): update installation instructions
```

## Testing

### Backend Testing
```powershell
# Run specific model test
.\.venv\Scripts\python.exe -m pytest tests/test_models.py

# Test API endpoints
.\.venv\Scripts\python.exe -m pytest tests/test_api.py
```

### Frontend Testing
```bash
npm run test
npm run test:coverage
```

## Documentation

- Update `README.md` for major changes
- Add docstrings to all functions
- Update API docs in comments
- Include TypeScript types/interfaces

## Performance Considerations

- Keep inference time < 200ms
- Monitor memory usage for models
- Optimize image processing
- Profile frontend bundle size

## Security

- Validate all user inputs
- Sanitize file uploads
- Never commit secrets (.env files)
- Use environment variables
- Report security issues privately

## Questions?

- 💬 Open a Discussion
- 📧 Email: your-email@example.com
- 💭 Check existing Issues

## License

By contributing, you agree your code will be licensed under MIT License.

---

**Thank you for contributing to Pixis Validator! 🚀**
