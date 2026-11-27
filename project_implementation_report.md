# 🚀 Detailed Project Implementation Report

## 1. Data Curation Pipeline
The data curation process is handled programmatically via a robust, leak-free pipeline defined in `data_pipeline.py`. The overarching goal is to prepare raw datasets into mature datasets fit for automated machine learning. Here is the step-by-step methodology used:

*   **Data Loading & Validation**: Data is initialized via `pandas` and an automatic target inference system is applied if a target column isn't explicitly provided (defaulting to the last column).
*   **Deduplication**: Redundant rows are dropped using standard pandas deduplication (`drop_duplicates()`), to prevent bias and overfitting.
*   **Missing Value Imputation**:
    *   *Numeric Data*: We use **K-Nearest Neighbors Imputation (`KNNImputer`)** configured with 5 neighbors. This preserves the multivariate relationship within the data rather than simply using mean/median.
    *   *Categorical Data*: Categorical variables with missing values are filled using the **Mode** (most frequent value).
*   **Outlier Removal**: Handled using the **Interquartile Range (IQR) method**. Data points falling below Q1 - 1.5 * IQR and above Q3 + 1.5 * IQR are filtered out to limit the influence of severe outliers.
*   **Encoding**: Categorical text columns are mathematically represented using **`LabelEncoder`** from `scikit-learn` for model compatibility.
*   **Feature Selection**: We use **Mutual Information (`mutual_info_classif`)**. Any feature possessing a mutual information score below a static threshold (0.01) towards the target variable is automatically dropped, removing noisy or useless features.
*   **Class Balancing (Handling Imbalance)**: The target variable’s distribution is inspected. If the minority class represents less than 30% of the dataset, **SMOTE** (Synthetic Minority Over-sampling Technique) from `imblearn` is automatically triggered to synthetically balance the training distribution.
*   **Scaling & Splitting**: The data undergoes an 80/20 train-test split utilizing *stratified sampling*. Post-splitting, a **`StandardScaler`** is applied to $X_{train}$ and mapped to $X_{test}$ ensuring **zero data leakage**.

## 2. Custom AutoML Engine
The automated machine learning architecture is defined in `automl_engine.py` using `scikit-learn`. The pipeline is built to systematically select and optimally tune the best classifier dynamically. 

*   **Base Model Selection**: The engine initializes four robust estimators:
    *   `LogisticRegression` (Baseline Linear Model)
    *   `RandomForestClassifier` (Tree-based Bagging)
    *   `GradientBoostingClassifier` (Tree-based Boosting)
    *   `SVC` (Support Vector Classifier with probability enabled)
*   **Evaluation Phase**: Each model undergoes a **5-fold Cross-Validation** (`cross_val_score`) on the training set to grab an average baseline accuracy.
*   **Hyperparameter Tuning Strategy**: 
    1.  The engine sorts the models based on their CV performance.
    2.  It selects the **Top 2 performing models** for further refinement, saving computational resources rather than tuning everything.
    3.  A **`RandomizedSearchCV`** (with 5 iterations and 3-fold CV) is executed over predefined hyperparameter distributions for these top two candidates.
*   **Model Persistency**: The top-performing tuned model is saved using `joblib` into `models/best_model.pkl` to be utilized by the API, explainability engine, and benchmarking class.

## 3. Explainable AI (XAI) Methods
Model interpretability is fully implemented by the `ModelExplainer` class located in `explainability.py`. The fundamental framework relies entirely on **SHAP** (SHapley Additive exPlanations) to calculate feature contributions:

*   **Dynamic Explainer Allocation**: The model type determines the specific SHAP explainer used to optimize speed and accuracy:
    *   *Tree-based models* (Random Forest, Gradient Boosting) use **`shap.TreeExplainer`**.
    *   *Linear models* (Logistic Regression) use **`shap.LinearExplainer`**.
    *   *Other models* (e.g., SVC) use **`shap.KernelExplainer`** using a background subset.
*   **Global Explainability**: Processes a feature-impact summary (`shap.summary_plot`). It generates an aggregated look at which features drove the model's predictions overall across the global dataset.
*   **Local Explainability**: For individual predictions (single data points/patients), it generates two distinct outputs:
    1.  **Waterfall Plots (`shap.plots.waterfall`)** to visually map out exactly how a specific prediction cascaded up or down from the dataset's base expected value.
    2.  **Structured JSON Metrics** which extracts `base_value`, `predicted_value`, and ranks sorted feature contributions (`shap_value`, `absolute_shap_value`, `direction`) dynamically for the web UI.

## 4. Cross-Dataset Benchmarking
Designed to test domain adoption, `CrossDatasetBenchmark` (`benchmark.py`) systematically evaluates a previously trained model against entirely new/unseen datasets structurally.

*   **Target Inference**: Intelligently tries to find the benchmark's target column either via a "hint" passed in, by checking common namings (`label`, `target`, `outcome`, `class`), or by defaulting to the final column.
*   **Feature Alignment**: It relies on `feature_names.json` saved during the initial training run. It scans the benchmark dataset to see which training features are present. 
    *   If features are missing, only the intersecting features available are used.
    *   If there are zero intersecting features, the pipeline explicitly drops the benchmark effort.
*   **Evaluation Strategy**: It applies the existing imputation pipelines identically, and scales the matched benchmark features freshly to map to the model's structure.
*   **Historical Comparison**: Finally, the system loads the original Test Evaluation metrics (Accuracy, F1-Score, ROC-AUC) from `reports/automl_results.json` and contrasts them side-by-side with the new Benchmark Metrics, outputting a comparative summary log into `reports/benchmark_comparison.json`.
