import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import SVC
from sklearn.linear_model import LogisticRegression
from sklearn.neural_network import MLPClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import cross_val_score, GridSearchCV
import json
from datetime import datetime
import joblib

class EndoscopyClassifier:
    """
    Machine Learning classifier for endoscopy image analysis
    Using scikit-learn for implementation
    """
    
    def __init__(self, model_type='rf', num_classes=10):
        self.model_type = model_type
        self.num_classes = num_classes
        self.model = None
        self.scaler = StandardScaler()
        self.class_names = []
        self.training_history = {
            'train_loss': [],
            'val_loss': [],
            'train_accuracy': [],
            'val_accuracy': [],
            'timestamps': []
        }
    
    def initialize_model(self):
        """Initialize the selected model architecture"""
        if self.model_type == 'rf':
            self.model = RandomForestClassifier(
                n_estimators=100,
                max_depth=20,
                min_samples_split=5,
                min_samples_leaf=2,
                random_state=42,
                n_jobs=-1
            )
        elif self.model_type == 'svm':
            self.model = SVC(
                C=1.0,
                kernel='rbf',
                gamma='scale',
                probability=True,
                random_state=42
            )
        elif self.model_type == 'lr':
            self.model = LogisticRegression(
                multi_class='multinomial',
                solver='lbfgs',
                max_iter=1000,
                C=1.0,
                random_state=42
            )
        elif self.model_type == 'mlp':
            self.model = MLPClassifier(
                hidden_layer_sizes=(256, 128),
                activation='relu',
                solver='adam',
                alpha=0.0001,
                batch_size=32,
                learning_rate='adaptive',
                max_iter=200,
                random_state=42,
                early_stopping=True,
                validation_fraction=0.1
            )
        else:
            raise ValueError(f"Unknown model type: {self.model_type}")
        
        print(f"Initialized {self.model_type.upper()} model")
        return self.model
    
    def preprocess_data(self, X_train, X_val=None, X_test=None):
        """Preprocess data using standardization"""
        # Fit scaler on training data
        X_train_scaled = self.scaler.fit_transform(X_train)
        
        # Transform validation and test data if provided
        results = {'X_train': X_train_scaled}
        
        if X_val is not None:
            results['X_val'] = self.scaler.transform(X_val)
        
        if X_test is not None:
            results['X_test'] = self.scaler.transform(X_test)
        
        return results
    
    def train(self, X_train, y_train, X_val=None, y_val=None, 
              hyperparameter_tuning=False):
        """Train the model"""
        print(f"Training {self.model_type.upper()} model...")
        
        # Initialize model if not already done
        if self.model is None:
            self.initialize_model()
        
        # Hyperparameter tuning if requested
        if hyperparameter_tuning:
            best_params = self.tune_hyperparameters(X_train, y_train)
            self.model.set_params(**best_params)
            print(f"Best hyperparameters: {best_params}")
        
        # Scale the data
        scaled_data = self.preprocess_data(X_train, X_val)
        X_train_scaled = scaled_data['X_train']
        
        # Record training start time
        start_time = datetime.now()
        
        # Train the model
        self.model.fit(X_train_scaled, y_train)
        
        # Calculate training accuracy
        train_accuracy = self.model.score(X_train_scaled, y_train)
        self.training_history['train_accuracy'].append(train_accuracy)
        
        # Calculate validation accuracy if validation data provided
        if X_val is not None and y_val is not None:
            X_val_scaled = scaled_data['X_val']
            val_accuracy = self.model.score(X_val_scaled, y_val)
            self.training_history['val_accuracy'].append(val_accuracy)
        else:
            val_accuracy = None
        
        # Record training end time and duration
        end_time = datetime.now()
        training_duration = (end_time - start_time).total_seconds()
        
        # Store training info
        self.training_history['timestamps'].append({
            'start': start_time.isoformat(),
            'end': end_time.isoformat(),
            'duration_seconds': training_duration
        })
        
        print(f"Training completed in {training_duration:.2f} seconds")
        print(f"Training Accuracy: {train_accuracy:.4f}")
        if val_accuracy is not None:
            print(f"Validation Accuracy: {val_accuracy:.4f}")
        
        return {
            'train_accuracy': train_accuracy,
            'val_accuracy': val_accuracy,
            'training_duration': training_duration,
            'model_type': self.model_type,
            'num_classes': self.num_classes
        }
    
    def tune_hyperparameters(self, X_train, y_train):
        """Perform hyperparameter tuning using GridSearchCV"""
        print("Performing hyperparameter tuning...")
        
        # Define parameter grids for different models
        if self.model_type == 'rf':
            param_grid = {
                'n_estimators': [50, 100, 200],
                'max_depth': [10, 20, 30, None],
                'min_samples_split': [2, 5, 10],
                'min_samples_leaf': [1, 2, 4]
            }
        elif self.model_type == 'svm':
            param_grid = {
                'C': [0.1, 1, 10],
                'gamma': ['scale', 'auto', 0.1, 0.01],
                'kernel': ['rbf', 'linear']
            }
        elif self.model_type == 'mlp':
            param_grid = {
                'hidden_layer_sizes': [(128,), (256,), (128, 64), (256, 128)],
                'alpha': [0.0001, 0.001, 0.01],
                'learning_rate': ['constant', 'adaptive']
            }
        else:
            print("Hyperparameter tuning not implemented for this model type")
            return {}
        
        # Perform grid search
        grid_search = GridSearchCV(
            self.model,
            param_grid,
            cv=3,
            scoring='accuracy',
            n_jobs=-1,
            verbose=1
        )
        
        # Scale the data
        X_train_scaled = self.scaler.fit_transform(X_train)
        
        # Fit grid search
        grid_search.fit(X_train_scaled, y_train)
        
        print(f"Best CV accuracy: {grid_search.best_score_:.4f}")
        return grid_search.best_params_
    
    def predict(self, X):
        """Make predictions on new data"""
        if self.model is None:
            raise ValueError("Model not trained yet. Call train() first.")
        
        # Scale the data
        X_scaled = self.scaler.transform(X)
        
        # Make predictions
        predictions = self.model.predict(X_scaled)
        probabilities = self.model.predict_proba(X_scaled)
        
        return predictions, probabilities
    
    def evaluate(self, X_test, y_test):
        """Evaluate model performance on test set"""
        if self.model is None:
            raise ValueError("Model not trained yet. Call train() first.")
        
        # Make predictions
        predictions, probabilities = self.predict(X_test)
        
        # Calculate accuracy
        accuracy = np.mean(predictions == y_test)
        
        # Get confidence scores
        confidence_scores = np.max(probabilities, axis=1)
        
        return {
            'accuracy': accuracy,
            'predictions': predictions,
            'probabilities': probabilities,
            'confidence_scores': confidence_scores,
            'true_labels': y_test
        }
    
    def cross_validate(self, X, y, cv=5):
        """Perform cross-validation"""
        if self.model is None:
            self.initialize_model()
        
        # Scale the data
        X_scaled = self.scaler.fit_transform(X)
        
        # Perform cross-validation
        cv_scores = cross_val_score(
            self.model, X_scaled, y, 
            cv=cv, scoring='accuracy', n_jobs=-1
        )
        
        return {
            'cv_scores': cv_scores.tolist(),
            'mean_score': np.mean(cv_scores),
            'std_score': np.std(cv_scores),
            'cv_folds': cv
        }
    
    def save_model(self, filepath='saved_models/endoscopy_model.joblib'):
        """Save the trained model and scaler"""
        import os
        os.makedirs(os.path.dirname(filepath), exist_ok=True)
        
        model_data = {
            'model': self.model,
            'scaler': self.scaler,
            'model_type': self.model_type,
            'num_classes': self.num_classes,
            'class_names': self.class_names,
            'training_history': self.training_history,
            'saved_timestamp': datetime.now().isoformat()
        }
        
        joblib.dump(model_data, filepath)
        print(f"Model saved to {filepath}")
    
    def load_model(self, filepath='saved_models/endoscopy_model.joblib'):
        """Load a trained model"""
        model_data = joblib.load(filepath)
        
        self.model = model_data['model']
        self.scaler = model_data['scaler']
        self.model_type = model_data['model_type']
        self.num_classes = model_data['num_classes']
        self.class_names = model_data.get('class_names', [])
        self.training_history = model_data.get('training_history', {})
        
        print(f"Model loaded from {filepath}")
        print(f"Model type: {self.model_type}")
        print(f"Number of classes: {self.num_classes}")
        
        return self
    
    def get_feature_importance(self):
        """Get feature importance (for tree-based models)"""
        if self.model_type != 'rf':
            print("Feature importance only available for Random Forest models")
            return None
        
        if hasattr(self.model, 'feature_importances_'):
            return self.model.feature_importances_
        return None
    
    def generate_prediction_report(self, X_sample, y_sample=None, image_ids=None):
        """Generate detailed prediction report"""
        predictions, probabilities = self.predict(X_sample)
        
        report = []
        for i in range(len(X_sample)):
            pred_idx = int(predictions[i])
            pred_class = self.class_names[pred_idx] if self.class_names else str(pred_idx)
            confidence = float(np.max(probabilities[i]))
            
            item = {
                'image_id': image_ids[i] if image_ids else f"image_{i}",
                'predicted_class': pred_class,
                'confidence': confidence,
                'all_probabilities': probabilities[i].tolist()
            }
            
            if y_sample is not None:
                true_idx = int(y_sample[i])
                true_class = self.class_names[true_idx] if self.class_names else str(true_idx)
                item['true_class'] = true_class
                item['correct'] = (predictions[i] == y_sample[i])
            
            report.append(item)
        
        return report