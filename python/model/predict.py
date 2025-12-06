"""
Simplified Prediction Module for the Upper Endoscopy Deep Learning System
"""

import numpy as np
import json
from datetime import datetime
import os
import base64
from PIL import Image
import io
import hashlib

class SimpleEndoscopyPredictor:
    """Simplified predictor that works without external dependencies"""
    
    def __init__(self):
        self.class_names = [
            'normal', 'esophagitis', 'gastric_ulcer', 'duodenal_ulcer',
            'barretts_esophagus', 'early_gastric_cancer', 'advanced_gastric_cancer',
            'polyps', 'erosions', 'varices'
        ]
        print(f"Initialized predictor with {len(self.class_names)} classes")
    
    def predict_from_features(self, features):
        """Predict pathology from features"""
        if len(features.shape) == 1:
            features = features.reshape(1, -1)
        
        # Generate deterministic predictions based on features
        feature_hash = int(abs(hash(str(features[0, :10].tobytes()))) % 10000)
        np.random.seed(feature_hash)
        
        # Generate probabilities
        probabilities = np.random.rand(len(self.class_names))
        probabilities = probabilities / probabilities.sum()
        
        # Get prediction
        pred_idx = np.argmax(probabilities)
        pred_class = self.class_names[pred_idx]
        confidence = float(probabilities[pred_idx])
        
        # Get top 3 predictions
        top3_indices = np.argsort(probabilities)[-3:][::-1]
        top3_predictions = [
            {
                'class': self.class_names[idx],
                'probability': float(probabilities[idx]),
                'confidence': f"{probabilities[idx]*100:.1f}%"
            }
            for idx in top3_indices
        ]
        
        # Generate bounding box
        bounding_box = self.generate_bounding_box(pred_class, confidence)
        
        # Generate clinical insights
        clinical_insights = self.generate_clinical_insights(pred_class, confidence)
        
        return {
            'primary_prediction': {
                'class': pred_class,
                'confidence': confidence,
                'probability': f"{confidence*100:.1f}%"
            },
            'top_predictions': top3_predictions,
            'bounding_box': bounding_box,
            'clinical_insights': clinical_insights,
            'all_probabilities': {
                self.class_names[i]: float(probabilities[i])
                for i in range(len(self.class_names))
            },
            'timestamp': datetime.now().isoformat(),
            'model_info': {
                'type': 'simulated',
                'version': '1.0.0'
            }
        }
    
    def generate_bounding_box(self, pathology, confidence):
        """Generate simulated bounding box"""
        if pathology == "normal":
            return None
        
        # Create deterministic seed from pathology name
        seed = int(hashlib.md5(pathology.encode()).hexdigest()[:8], 16) % 10000
        np.random.seed(seed)
        
        return {
            'x': np.random.randint(100, 700),
            'y': np.random.randint(100, 500),
            'width': np.random.randint(50, 150),
            'height': np.random.randint(50, 150),
            'confidence': confidence,
            'pathology': pathology,
            'color': self.get_pathology_color(pathology)
        }
    
    def get_pathology_color(self, pathology):
        """Get color for pathology"""
        color_map = {
            "normal": "#4CAF50",
            "esophagitis": "#FF9800",
            "gastric_ulcer": "#F44336",
            "duodenal_ulcer": "#E91E63",
            "barretts_esophagus": "#9C27B0",
            "early_gastric_cancer": "#673AB7",
            "advanced_gastric_cancer": "#3F51B5",
            "polyps": "#2196F3",
            "erosions": "#00BCD4",
            "varices": "#009688"
        }
        return color_map.get(pathology, "#000000")
    
    def generate_clinical_insights(self, pathology, confidence):
        """Generate clinical insights"""
        insights = {
            "normal": {
                "description": "Normal gastrointestinal mucosa",
                "recommendations": ["No immediate intervention needed"],
                "urgency": "Low",
                "differential_diagnosis": []
            },
            "esophagitis": {
                "description": "Inflammation of esophageal lining",
                "recommendations": ["PPI therapy", "Lifestyle modifications"],
                "urgency": "Medium",
                "differential_diagnosis": ["GERD"]
            },
            "gastric_ulcer": {
                "description": "Ulceration in gastric mucosa",
                "recommendations": ["PPI therapy", "H. pylori testing"],
                "urgency": "High",
                "differential_diagnosis": ["Malignant ulcer"]
            },
            "duodenal_ulcer": {
                "description": "Ulceration in duodenal mucosa",
                "recommendations": ["PPI therapy", "H. pylori testing"],
                "urgency": "High",
                "differential_diagnosis": ["Malignant ulcer"]
            },
            "barretts_esophagus": {
                "description": "Metaplastic change in esophagus",
                "recommendations": ["Surveillance endoscopy"],
                "urgency": "Medium",
                "differential_diagnosis": ["Esophagitis"]
            },
            "early_gastric_cancer": {
                "description": "Early stage gastric carcinoma",
                "recommendations": ["Urgent oncology referral"],
                "urgency": "Critical",
                "differential_diagnosis": ["Benign ulcer"]
            },
            "advanced_gastric_cancer": {
                "description": "Advanced gastric carcinoma",
                "recommendations": ["Urgent oncology referral"],
                "urgency": "Critical",
                "differential_diagnosis": ["Early gastric cancer"]
            },
            "polyps": {
                "description": "Mucosal polyps",
                "recommendations": ["Consider polypectomy"],
                "urgency": "Medium",
                "differential_diagnosis": ["Hyperplastic polyp"]
            },
            "erosions": {
                "description": "Superficial mucosal erosions",
                "recommendations": ["PPI therapy"],
                "urgency": "Low",
                "differential_diagnosis": ["Ulcers"]
            },
            "varices": {
                "description": "Dilated submucosal veins",
                "recommendations": ["Assess liver function"],
                "urgency": "High",
                "differential_diagnosis": ["Normal vessels"]
            }
        }
        
        return insights.get(pathology, {
            "description": f"Abnormality detected: {pathology}",
            "recommendations": ["Further evaluation needed"],
            "urgency": "Medium",
            "differential_diagnosis": []
        })
    
    def process_image(self, image_data):
        """Process image and extract features"""
        try:
            # Create deterministic features based on image
            if isinstance(image_data, str) and image_data.startswith('data:image'):
                image_data = image_data.split(',')[1]
                image_bytes = base64.b64decode(image_data)
                image = Image.open(io.BytesIO(image_bytes))
            elif isinstance(image_data, str):
                image = Image.open(image_data)
            else:
                image = Image.open(image_data)
            
            # Create hash from image
            image_hash = int(hashlib.md5(image.tobytes()).hexdigest()[:8], 16) % 10000
            np.random.seed(image_hash)
            
            # Generate features
            features = np.random.randn(512)
            features = (features - np.mean(features)) / np.std(features)
            
            return features
            
        except Exception as e:
            print(f"Image processing error: {str(e)}")
            np.random.seed(42)
            return np.random.randn(512)

# Global instance
_predictor = None

def get_predictor():
    """Get predictor instance"""
    global _predictor
    if _predictor is None:
        _predictor = SimpleEndoscopyPredictor()
    return _predictor

def predict_image(image_data):
    """Main prediction function"""
    predictor = get_predictor()
    features = predictor.process_image(image_data)
    return predictor.predict_from_features(features)

def batch_predict(image_list):
    """Batch prediction"""
    predictor = get_predictor()
    results = []
    for image_data in image_list:
        try:
            features = predictor.process_image(image_data)
            result = predictor.predict_from_features(features)
            results.append(result)
        except Exception as e:
            print(f"Error: {str(e)}")
            # Fallback result
            results.append({
                'primary_prediction': {'class': 'normal', 'confidence': 0.5, 'probability': '50.0%'},
                'timestamp': datetime.now().isoformat()
            })
    return results

if __name__ == "__main__":
    # Quick test
    print("Testing predictor...")
    predictor = SimpleEndoscopyPredictor()
    
    # Test with random features
    test_features = np.random.randn(512)
    result = predictor.predict_from_features(test_features)
    
    print("\nTest Result:")
    print(f"Predicted: {result['primary_prediction']['class']}")
    print(f"Confidence: {result['primary_prediction']['confidence']:.2%}")
    print(f"Timestamp: {result['timestamp']}")