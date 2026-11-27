# Explainable AutoML Pipeline - Final Project Report

## 1. Project Overview
The Explainable AutoML Pipeline is a comprehensive, end-to-end Machine Learning platform designed to automatically train, evaluate, and explain predictive models. It bridges the gap between complex machine learning workflows and domain experts by providing a seamless, modern React-based user interface paired with a robust, high-performance FastAPI backend.

## 2. Aims and Objectives
* **Automation**: Automate data ingestion, preprocessing, and model selection with minimal user intervention.
* **Explainability (XAI)**: Integrate SHAP (SHapley Additive exPlanations) to interpret both global (dataset-wide) and local (individual prediction) model decisions, ensuring transparent AI.
* **Data Quality Assessment**: Automatically evaluate uploaded datasets for completeness, uniqueness, and consistency to ensure high-quality training data.
* **Provenance Tracking**: Maintain a persistent, trackable log of experiments, hyperparameters, and dataset versions for reliable reproducibility and auditing.
* **Benchmarking**: Enable the comparison of champion models against newly uploaded, unseen datasets to test real-world generalization.

## 3. Technology Stack

### Frontend (User Interface)
* **Framework**: React 18 powered by Vite.
* **Styling**: Tailwind CSS for responsive and elegant styling.
* **UI Components**: shadcn-ui and Radix UI primitives for accessible, high-quality interface elements.
* **Data Visualization**: Recharts for dynamic, interactive charts.

### Backend (API & Machine Learning Engine)
* **Framework**: Python 3 with FastAPI and Uvicorn for asynchronous, high-throughput REST API endpoints.
* **Data Processing**: Pandas and NumPy.
* **Machine Learning**: Scikit-Learn.
* **Explainability**: SHAP for generating explainability visualizations.

## 4. Project Architecture and Detailed Flow

The platform's architecture is modularized into distinct components that handle the complete lifecycle of a machine learning model. The step-by-step systemic flow is as follows:

### Phase 1: Data Ingestion and Quality Assessment (`main.py`)
Users begin by uploading tabular datasets (CSV format) directly through the browser. The FastAPI backend ingests these files into the `/data` directory and performs an immediate, rigorous quality assessment. It calculates metrics such as:
- **Completeness**: Evaluates missing values across all cells.
- **Uniqueness**: Identifies duplicated rows.
- **Consistency**: Verifies column data type conformance.
These metrics are returned to the frontend as an "Overall Quality Score" alongside a detailed schema breakdown.

### Phase 2: Automated Data Pipeline & Training (`data_pipeline.py` & `automl_engine.py`)
Once dataset curation is acknowledged, the user selects a target feature and triggers the automated training sequence.
* **Data Pipeline (`data_pipeline.py`)**: Orchestrates the core preprocessing logic. It correctly formats the data, imputes missing values strategically, and isolates the target labels.
* **AutoML Engine (`automl_engine.py`)**: Responsible for model training. It applies algorithms to evaluate optimal hyperparameters, implementing cross-validation to locate the most robust model for the given data.

### Phase 3: Explainable AI Generation (`explainability.py`)
Post-training, the platform treats interpretability as a first-class citizen. The champion model resulting from the AutoML engine is analyzed via the `explainability.py` module using SHAP. This step generates base64-encoded visualizations indicating:
- **Global Feature Importance**: Highlighting which dataset features had the greatest impact on the model's overall predictive behavior.
- **Local Explanations**: Demonstrating exactly why a specific, individual decision was made by the model.

### Phase 4: Provenance Tracking (`provenance.py`)
Throughout Phase 2 and Phase 3, the platform tracks the entire "lineage" of the model. The `provenance.py` module persists run IDs, metadata, hyperparameters, and evaluation metrics into a dedicated ledger (`logs/experiment_log.json`). This ensures full auditability.

### Phase 5: Cross-Dataset Benchmarking (`benchmark.py`)
To prevent overfitting and ensure practical viability, users can upload external validation setups. The platform evaluates the current "champion" model against this newly provided dataset. It outputs a side-by-side comparative analysis between the original training performance and the real-world benchmark performance.

## 5. Usage and Installation Guidelines

### Starting the Backend Configuration
It is recommended to run the backend in a virtual environment.
```bash
# 1. Provide dependencies
pip install -r requirements.txt

# 2. Start the FastAPI server on port 8000
python main.py
```
The API should now be responsive at `http://127.0.0.1:8000`.

### Starting the Frontend Configuration
Ensure you have Node.js optimally configured on your environment.
```bash
# 1. Install Node modules
npm install

# 2. Launch the Vite development server
npm run dev
```

## 6. Directory Structure
* `/data`: Storage container for all user-uploaded `.csv` datasets and benchmark files.
* `/models`: Houses serialized, trained champion models (e.g. `best_model.pkl`).
* `/reports`: Collects exported performance reports and benchmark comparisons.
* `/logs`: Maintains `experiment_log.json` for full model provenance tracking.
* `/src`: Contains the entire React frontend source code, components, and hooks.
* `main.py`: The FastAPI backend application and API routing surface.
