import numpy as np
import json
import pickle
from datetime import datetime
from sklearn.metrics import confusion_matrix, classification_report
import matplotlib.pyplot as plt
import seaborn as sns
from pathlib import Path

class ModelUtils:
    """Utility functions for model training and evaluation"""
    
    @staticmethod
    def load_dataset(annotations_file='dataset/annotations.json'):
        """Load and prepare dataset from annotations"""
        with open(annotations_file, 'r') as f:
            data = json.load(f)
        
        # Extract features and labels
        X = []
        y = []
        image_info = []
        
        for img in data['images']:
            # Simulate feature extraction (in real implementation, this would be CNN features)
            features = ModelUtils.simulate_cnn_features(img['pathology'])
            X.append(features)
            y.append(data['classes'].index(img['pathology']))
            image_info.append({
                'id': img['id'],
                'filename': img['filename'],
                'pathology': img['pathology'],
                'clinical_notes': img['clinical_notes']
            })
        
        return np.array(X), np.array(y), image_info, data['classes']
    
    @staticmethod
    def simulate_cnn_features(pathology):
        """Simulate CNN-extracted features for each pathology"""
        # Create deterministic but varied features based on pathology
        np.random.seed(abs(hash(pathology)) % 10000)
        
        # Different pathologies have different feature patterns
        if pathology == "normal":
            base_pattern = np.zeros(512)
            base_pattern[:50] = np.random.randn(50) * 0.1 + 0.5
        elif pathology in ["esophagitis", "erosions"]:
            base_pattern = np.zeros(512)
            base_pattern[50:150] = np.random.randn(100) * 0.2 + 0.7
        elif pathology in ["gastric_ulcer", "duodenal_ulcer"]:
            base_pattern = np.zeros(512)
            base_pattern[150:250] = np.random.randn(100) * 0.3 + 0.8
        elif pathology in ["barretts_esophagus", "polyps"]:
            base_pattern = np.zeros(512)
            base_pattern[250:350] = np.random.randn(100) * 0.25 + 0.6
        else:  # cancer cases
            base_pattern = np.zeros(512)
            base_pattern[350:450] = np.random.randn(100) * 0.4 + 0.9
        
        # Add some noise
        noise = np.random.randn(512) * 0.1
        return base_pattern + noise
    
    @staticmethod
    def split_dataset(X, y, test_size=0.2, val_size=0.1, random_state=42):
        """Split dataset into train, validation, and test sets"""
        from sklearn.model_selection import train_test_split
        
        # First split: train+val vs test
        X_train_val, X_test, y_train_val, y_test = train_test_split(
            X, y, test_size=test_size, random_state=random_state, stratify=y
        )
        
        # Second split: train vs val
        val_ratio = val_size / (1 - test_size)
        X_train, X_val, y_train, y_val = train_test_split(
            X_train_val, y_train_val, test_size=val_ratio, 
            random_state=random_state, stratify=y_train_val
        )
        
        return {
            'X_train': X_train, 'y_train': y_train,
            'X_val': X_val, 'y_val': y_val,
            'X_test': X_test, 'y_test': y_test
        }
    
    @staticmethod
    def calculate_metrics(y_true, y_pred, class_names):
        """Calculate comprehensive evaluation metrics"""
        from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
        
        metrics = {
            'accuracy': accuracy_score(y_true, y_pred),
            'precision_macro': precision_score(y_true, y_pred, average='macro', zero_division=0),
            'precision_weighted': precision_score(y_true, y_pred, average='weighted', zero_division=0),
            'recall_macro': recall_score(y_true, y_pred, average='macro', zero_division=0),
            'recall_weighted': recall_score(y_true, y_pred, average='weighted', zero_division=0),
            'f1_macro': f1_score(y_true, y_pred, average='macro', zero_division=0),
            'f1_weighted': f1_score(y_true, y_pred, average='weighted', zero_division=0)
        }
        
        # Per-class metrics
        per_class_metrics = {}
        for i, class_name in enumerate(class_names):
            class_y_true = (y_true == i).astype(int)
            class_y_pred = (y_pred == i).astype(int)
            
            if len(np.unique(class_y_true)) > 1 and len(np.unique(class_y_pred)) > 1:
                class_precision = precision_score(class_y_true, class_y_pred, zero_division=0)
                class_recall = recall_score(class_y_true, class_y_pred, zero_division=0)
                class_f1 = f1_score(class_y_true, class_y_pred, zero_division=0)
            else:
                class_precision = class_recall = class_f1 = 0.0
            
            per_class_metrics[class_name] = {
                'precision': class_precision,
                'recall': class_recall,
                'f1_score': class_f1,
                'support': np.sum(class_y_true)
            }
        
        metrics['per_class'] = per_class_metrics
        
        # Confusion matrix
        metrics['confusion_matrix'] = confusion_matrix(y_true, y_pred).tolist()
        
        # Classification report
        report = classification_report(y_true, y_pred, 
                                      target_names=class_names, 
                                      output_dict=True, 
                                      zero_division=0)
        metrics['classification_report'] = report
        
        return metrics
    
    @staticmethod
    def save_model(model, filepath='saved_models/endoscopy_model.pkl'):
        """Save trained model to disk"""
        Path('saved_models').mkdir(exist_ok=True)
        with open(filepath, 'wb') as f:
            pickle.dump(model, f)
        print(f"Model saved to {filepath}")
    
    @staticmethod
    def load_model(filepath='saved_models/endoscopy_model.pkl'):
        """Load trained model from disk"""
        with open(filepath, 'rb') as f:
            model = pickle.load(f)
        print(f"Model loaded from {filepath}")
        return model
    
    @staticmethod
    def generate_performance_plots(metrics, class_names, output_dir='saved_models/plots'):
        """Generate visualization plots for model performance"""
        Path(output_dir).mkdir(exist_ok=True)
        
        # 1. Confusion Matrix Heatmap
        plt.figure(figsize=(12, 10))
        sns.heatmap(metrics['confusion_matrix'], 
                   annot=True, fmt='d', 
                   xticklabels=class_names,
                   yticklabels=class_names,
                   cmap='Blues')
        plt.title('Confusion Matrix', fontsize=16)
        plt.xlabel('Predicted Label', fontsize=12)
        plt.ylabel('True Label', fontsize=12)
        plt.tight_layout()
        plt.savefig(f'{output_dir}/confusion_matrix.png', dpi=300)
        plt.close()
        
        # 2. Per-class Metrics Bar Plot
        per_class_metrics = metrics['per_class']
        classes = list(per_class_metrics.keys())
        precision_scores = [per_class_metrics[c]['precision'] for c in classes]
        recall_scores = [per_class_metrics[c]['recall'] for c in classes]
        f1_scores = [per_class_metrics[c]['f1_score'] for c in classes]
        
        x = np.arange(len(classes))
        width = 0.25
        
        plt.figure(figsize=(14, 8))
        plt.bar(x - width, precision_scores, width, label='Precision', alpha=0.8)
        plt.bar(x, recall_scores, width, label='Recall', alpha=0.8)
        plt.bar(x + width, f1_scores, width, label='F1-Score', alpha=0.8)
        
        plt.xlabel('Classes', fontsize=12)
        plt.ylabel('Score', fontsize=12)
        plt.title('Per-class Evaluation Metrics', fontsize=16)
        plt.xticks(x, classes, rotation=45, ha='right')
        plt.legend()
        plt.grid(True, alpha=0.3)
        plt.tight_layout()
        plt.savefig(f'{output_dir}/per_class_metrics.png', dpi=300)
        plt.close()
        
        # 3. Overall Metrics Summary
        overall_metrics = {
            'Accuracy': metrics['accuracy'],
            'Precision (Macro)': metrics['precision_macro'],
            'Recall (Macro)': metrics['recall_macro'],
            'F1-Score (Macro)': metrics['f1_macro']
        }
        
        plt.figure(figsize=(8, 6))
        bars = plt.bar(overall_metrics.keys(), overall_metrics.values(), color=['#2E86AB', '#A23B72', '#F18F01', '#C73E1D'])
        plt.title('Overall Model Performance', fontsize=16)
        plt.ylabel('Score', fontsize=12)
        plt.ylim(0, 1)
        plt.grid(True, alpha=0.3)
        
        # Add value labels on bars
        for bar in bars:
            height = bar.get_height()
            plt.text(bar.get_x() + bar.get_width()/2., height + 0.01,
                    f'{height:.3f}', ha='center', va='bottom')
        
        plt.tight_layout()
        plt.savefig(f'{output_dir}/overall_metrics.png', dpi=300)
        plt.close()
        
        print(f"Performance plots saved to {output_dir}/")
    
    @staticmethod
    def save_training_history(history, filepath='saved_models/training_history.json'):
        """Save training history to JSON file"""
        history_dict = {
            'timestamp': datetime.now().isoformat(),
            'training_loss': history.get('train_loss', []),
            'validation_loss': history.get('val_loss', []),
            'training_accuracy': history.get('train_accuracy', []),
            'validation_accuracy': history.get('val_accuracy', []),
            'epochs': len(history.get('train_loss', [])),
            'final_train_accuracy': history.get('train_accuracy', [-1])[-1] if history.get('train_accuracy') else None,
            'final_val_accuracy': history.get('val_accuracy', [-1])[-1] if history.get('val_accuracy') else None
        }
        
        with open(filepath, 'w') as f:
            json.dump(history_dict, f, indent=2)
        
        print(f"Training history saved to {filepath}")