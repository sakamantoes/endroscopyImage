#!/usr/bin/env python3
"""
Training script for the Upper Endoscopy Deep Learning System
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from model.model_architecture import EndoscopyClassifier
from model.utils import ModelUtils
import json
import numpy as np
from datetime import datetime
import argparse

def numpy_to_python(obj):
    """
    Convert numpy types to Python native types for JSON serialization
    """
    if isinstance(obj, (np.integer, np.int64, np.int32, np.int16, np.int8)):
        return int(obj)
    elif isinstance(obj, (np.floating, np.float64, np.float32, np.float16)):
        return float(obj)
    elif isinstance(obj, np.ndarray):
        return obj.tolist()
    elif isinstance(obj, np.bool_):
        return bool(obj)
    elif isinstance(obj, dict):
        return {key: numpy_to_python(value) for key, value in obj.items()}
    elif isinstance(obj, list):
        return [numpy_to_python(item) for item in obj]
    elif isinstance(obj, tuple):
        return tuple(numpy_to_python(item) for item in obj)
    elif isinstance(obj, set):
        return [numpy_to_python(item) for item in obj]
    else:
        return obj

def train_endoscopy_model(model_type='rf', use_sample_data=False):
    """
    Main training function for the endoscopy classification model
    
    Args:
        model_type: Type of model to train ('rf', 'svm', 'lr', 'mlp')
        use_sample_data: Whether to use sample dataset for quick testing
    """
    
    print("=" * 60)
    print("UPPER ENDOSCOPY DEEP LEARNING SYSTEM - MODEL TRAINING")
    print("=" * 60)
    
    # Load dataset
    print("\n1. Loading dataset...")
    if use_sample_data:
        dataset_file = 'dataset/sample_annotations.json'
        print(f"Using sample dataset: {dataset_file}")
    else:
        dataset_file = 'dataset/annotations.json'
        print(f"Using full dataset: {dataset_file}")
    
    X, y, image_info, class_names = ModelUtils.load_dataset(dataset_file)
    print(f"Dataset loaded: {X.shape[0]} samples, {X.shape[1]} features")
    print(f"Number of classes: {len(class_names)}")
    print(f"Classes: {class_names}")
    
    # Split dataset
    print("\n2. Splitting dataset...")
    split_data = ModelUtils.split_dataset(X, y, test_size=0.2, val_size=0.1)
    
    print(f"Training set: {split_data['X_train'].shape[0]} samples")
    print(f"Validation set: {split_data['X_val'].shape[0]} samples")
    print(f"Test set: {split_data['X_test'].shape[0]} samples")
    
    # Initialize and train model
    print(f"\n3. Training {model_type.upper()} model...")
    model = EndoscopyClassifier(model_type=model_type, num_classes=len(class_names))
    model.class_names = class_names
    
    # Train the model
    training_results = model.train(
        split_data['X_train'], split_data['y_train'],
        split_data['X_val'], split_data['y_val'],
        hyperparameter_tuning=False
    )
    
    # Evaluate on test set
    print("\n4. Evaluating model on test set...")
    evaluation_results = model.evaluate(split_data['X_test'], split_data['y_test'])
    
    print(f"Test Accuracy: {evaluation_results['accuracy']:.4f}")
    
    # Calculate comprehensive metrics
    print("\n5. Calculating comprehensive metrics...")
    metrics = ModelUtils.calculate_metrics(
        evaluation_results['true_labels'],
        evaluation_results['predictions'],
        class_names
    )
    
    print(f"Overall Accuracy: {metrics['accuracy']:.4f}")
    print(f"Precision (Weighted): {metrics['precision_weighted']:.4f}")
    print(f"Recall (Weighted): {metrics['recall_weighted']:.4f}")
    print(f"F1-Score (Weighted): {metrics['f1_weighted']:.4f}")
    
    # Perform cross-validation
    print("\n6. Performing cross-validation...")
    cv_results = model.cross_validate(X, y, cv=5)
    print(f"Cross-validation scores: {cv_results['cv_scores']}")
    print(f"Mean CV Accuracy: {cv_results['mean_score']:.4f} (+/- {cv_results['std_score']:.4f})")
    
    # Save the model
    print("\n7. Saving model...")
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    model_filename = f"saved_models/endoscopy_model_{model_type}_{timestamp}.joblib"
    model.save_model(model_filename)
    
    # Generate performance plots
    print("\n8. Generating performance visualizations...")
    ModelUtils.generate_performance_plots(metrics, class_names)
    
    # Save training results - Convert all numpy types to Python types first
    results_summary = {
        'training_info': {
            'timestamp': datetime.now().isoformat(),
            'model_type': model_type,
            'dataset': dataset_file,
            'num_samples': int(X.shape[0]),
            'num_features': int(X.shape[1]),
            'num_classes': len(class_names),
            'classes': class_names
        },
        'data_split': {
            'train_size': int(split_data['X_train'].shape[0]),
            'val_size': int(split_data['X_val'].shape[0]),
            'test_size': int(split_data['X_test'].shape[0])
        },
        'training_results': {
            'train_accuracy': float(training_results['train_accuracy']),
            'val_accuracy': float(training_results['val_accuracy']) if training_results['val_accuracy'] else None,
            'training_duration': float(training_results['training_duration']),
            'model_type': training_results['model_type'],
            'num_classes': int(training_results['num_classes'])
        },
        'test_results': {
            'accuracy': float(evaluation_results['accuracy']),
            'predictions': evaluation_results['predictions'].tolist() if hasattr(evaluation_results['predictions'], 'tolist') else list(evaluation_results['predictions']),
            'confidence_scores': evaluation_results['confidence_scores'].tolist() if hasattr(evaluation_results['confidence_scores'], 'tolist') else list(evaluation_results['confidence_scores'])
        },
        'evaluation_metrics': {
            'accuracy': float(metrics['accuracy']),
            'precision_macro': float(metrics['precision_macro']),
            'precision_weighted': float(metrics['precision_weighted']),
            'recall_macro': float(metrics['recall_macro']),
            'recall_weighted': float(metrics['recall_weighted']),
            'f1_macro': float(metrics['f1_macro']),
            'f1_weighted': float(metrics['f1_weighted']),
            'confusion_matrix': metrics['confusion_matrix'],
            'per_class': {}
        },
        'cross_validation': {
            'cv_scores': [float(score) for score in cv_results['cv_scores']],
            'mean_score': float(cv_results['mean_score']),
            'std_score': float(cv_results['std_score']),
            'cv_folds': int(cv_results['cv_folds'])
        },
        'model_file': model_filename
    }
    
    # Convert per_class metrics
    for class_name in class_names:
        results_summary['evaluation_metrics']['per_class'][class_name] = {
            'precision': float(metrics['per_class'][class_name]['precision']),
            'recall': float(metrics['per_class'][class_name]['recall']),
            'f1_score': float(metrics['per_class'][class_name]['f1_score']),
            'support': int(metrics['per_class'][class_name]['support'])
        }
    
    # Add classification report
    if 'classification_report' in metrics:
        # Convert classification report to serializable format
        report_dict = {}
        for key, value in metrics['classification_report'].items():
            if isinstance(value, dict):
                report_dict[key] = {k: float(v) if isinstance(v, (np.floating, float)) else int(v) if isinstance(v, (np.integer, int)) else v 
                                   for k, v in value.items()}
            else:
                report_dict[key] = float(value) if isinstance(value, (np.floating, float)) else int(value) if isinstance(value, (np.integer, int)) else value
        results_summary['evaluation_metrics']['classification_report'] = report_dict
    
    results_file = f"saved_models/training_results_{timestamp}.json"
    with open(results_file, 'w') as f:
        json.dump(results_summary, f, indent=2)
    
    print(f"\nResults saved to: {results_file}")
    
    # Print per-class metrics
    print("\n9. Per-class Performance Metrics:")
    print("-" * 80)
    print(f"{'Class':<25} {'Precision':<12} {'Recall':<12} {'F1-Score':<12} {'Support':<10}")
    print("-" * 80)
    
    for class_name in class_names:
        class_metrics = metrics['per_class'][class_name]
        print(f"{class_name:<25} "
              f"{class_metrics['precision']:<12.4f} "
              f"{class_metrics['recall']:<12.4f} "
              f"{class_metrics['f1_score']:<12.4f} "
              f"{class_metrics['support']:<10}")
    
    print("-" * 80)
    
    # Generate prediction report for sample images
    print("\n10. Generating sample predictions...")
    sample_indices = np.random.choice(len(split_data['X_test']), min(5, len(split_data['X_test'])), replace=False)
    X_sample = split_data['X_test'][sample_indices]
    y_sample = split_data['y_test'][sample_indices]
    
    report = model.generate_prediction_report(X_sample, y_sample)
    
    print("\nSample Predictions:")
    for i, pred in enumerate(report):
        print(f"\nSample {i+1}:")
        print(f"  True Class: {pred['true_class']}")
        print(f"  Predicted: {pred['predicted_class']}")
        print(f"  Confidence: {pred['confidence']:.4f}")
        print(f"  Correct: {pred['correct']}")
    
    print("\n" + "=" * 60)
    print("MODEL TRAINING COMPLETED SUCCESSFULLY!")
    print("=" * 60)
    
    return results_summary

def main():
    """Command-line interface for training"""
    parser = argparse.ArgumentParser(description='Train Upper Endoscopy Classification Model')
    parser.add_argument('--model-type', type=str, default='rf',
                       choices=['rf', 'svm', 'lr', 'mlp'],
                       help='Type of model to train (default: rf)')
    parser.add_argument('--sample', action='store_true',
                       help='Use sample dataset for quick testing')
    parser.add_argument('--tune', action='store_true',
                       help='Perform hyperparameter tuning')
    
    args = parser.parse_args()
    
    try:
        results = train_endoscopy_model(
            model_type=args.model_type,
            use_sample_data=args.sample
        )
        
        # Save a simple version for the web app
        simple_results = {
            'accuracy': results['test_results']['accuracy'],
            'model_type': results['training_info']['model_type'],
            'training_date': results['training_info']['timestamp'],
            'num_classes': results['training_info']['num_classes'],
            'per_class_accuracy': {
                class_name: results['evaluation_metrics']['per_class'][class_name]['f1_score']
                for class_name in results['training_info']['classes']
            }
        }
        
        with open('saved_models/model_performance.json', 'w') as f:
            json.dump(simple_results, f, indent=2)
        
        print(f"\nModel performance summary saved to: saved_models/model_performance.json")
        
    except Exception as e:
        print(f"Error during training: {str(e)}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

if __name__ == "__main__":
    main()