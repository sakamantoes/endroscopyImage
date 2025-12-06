import json
import os
import random
from datetime import datetime, timedelta
import numpy as np
from pathlib import Path

def generate_synthetic_dataset(num_images=1000):
    """
    Generate a comprehensive synthetic dataset for upper endoscopy images
    """
    
    # Create directories if they don't exist
    Path("dataset/raw_images").mkdir(parents=True, exist_ok=True)
    Path("dataset/processed").mkdir(parents=True, exist_ok=True)
    
    # Pathology classes with descriptions
    pathologies = {
        "normal": {
            "description": "Normal gastrointestinal mucosa",
            "prevalence": 0.35,
            "severity": "none"
        },
        "esophagitis": {
            "description": "Inflammation of esophageal lining",
            "prevalence": 0.15,
            "severity": "mild"
        },
        "gastric_ulcer": {
            "description": "Ulcer in gastric mucosa",
            "prevalence": 0.10,
            "severity": "moderate"
        },
        "duodenal_ulcer": {
            "description": "Ulcer in duodenal mucosa",
            "prevalence": 0.08,
            "severity": "moderate"
        },
        "barretts_esophagus": {
            "description": "Metaplastic change in esophageal epithelium",
            "prevalence": 0.05,
            "severity": "moderate"
        },
        "early_gastric_cancer": {
            "description": "Early stage gastric carcinoma",
            "prevalence": 0.04,
            "severity": "severe"
        },
        "advanced_gastric_cancer": {
            "description": "Advanced gastric carcinoma",
            "prevalence": 0.03,
            "severity": "severe"
        },
        "polyps": {
            "description": "Mucosal polyps",
            "prevalence": 0.07,
            "severity": "mild"
        },
        "erosions": {
            "description": "Superficial mucosal erosions",
            "prevalence": 0.08,
            "severity": "mild"
        },
        "varices": {
            "description": "Dilated submucosal veins",
            "prevalence": 0.05,
            "severity": "moderate"
        }
    }
    
    # Expert gastroenterologists
    experts = [
        {"id": "EXP001", "name": "Dr. Sarah Chen", "experience_years": 15},
        {"id": "EXP002", "name": "Dr. Michael Rodriguez", "experience_years": 12},
        {"id": "EXP003", "name": "Dr. James Wilson", "experience_years": 20},
        {"id": "EXP004", "name": "Dr. Emily Park", "experience_years": 8}
    ]
    
    # Medical institutions
    institutions = [
        "University Medical Center",
        "City General Hospital",
        "Metropolitan Gastro Clinic",
        "Research Institute of Gastroenterology"
    ]
    
    # Generate patient demographics
    def generate_patient():
        age = random.randint(18, 85)
        gender = random.choice(["Male", "Female"])
        patient_id = f"PAT{random.randint(10000, 99999)}"
        return {
            "id": patient_id,
            "age": age,
            "gender": gender,
            "risk_factors": random.sample([
                "smoking", "alcohol", "family_history", 
                "GERD", "NSAID_use", "H_pylori"
            ], random.randint(0, 3))
        }
    
    # Generate clinical notes based on pathology
    def generate_clinical_notes(pathology):
        notes_templates = {
            "normal": [
                "Normal mucosal appearance throughout.",
                "No abnormalities detected.",
                "Healthy gastrointestinal mucosa."
            ],
            "esophagitis": [
                "Erythematous mucosa in distal esophagus.",
                "Linear erosions with exudate.",
                "Los Angeles Grade {grade} esophagitis."
            ],
            "gastric_ulcer": [
                "Clean-based ulcer in gastric {location}.",
                "Ulcer with raised margins, approximately {size}cm.",
                "Forrest Class {class} ulcer."
            ],
            "duodenal_ulcer": [
                "Active ulcer in duodenal bulb.",
                "Ulcer with surrounding edema.",
                "Healing duodenal ulcer."
            ],
            "barretts_esophagus": [
                "Salmon-colored mucosa in distal esophagus.",
                "Circumferential Barrett's segment.",
                "Irregular Z-line with tongues of Barrett's."
            ],
            "early_gastric_cancer": [
                "Type {type} early gastric cancer.",
                "Depressed lesion with irregular margins.",
                "Early cancer confined to mucosa."
            ],
            "advanced_gastric_cancer": [
                "Ulcerated mass lesion.",
                "Borrmann type {type} gastric cancer.",
                "Advanced cancer with invasion."
            ],
            "polyps": [
                "{size}mm polyp in {location}.",
                "Pedunculated polyp.",
                "Multiple small polyps."
            ],
            "erosions": [
                "Multiple superficial erosions.",
                "Hemorrhagic erosions.",
                "Erosions in {location}."
            ],
            "varices": [
                "Grade {grade} esophageal varices.",
                "Large varices with red signs.",
                "Variceal columns."
            ]
        }
        
        template = random.choice(notes_templates[pathology])
        if "{grade}" in template:
            template = template.replace("{grade}", str(random.randint(1, 4)))
        if "{location}" in template:
            locations = ["antrum", "body", "fundus", "cardia", "duodenum", "esophagus"]
            template = template.replace("{location}", random.choice(locations))
        if "{size}" in template:
            template = template.replace("{size}", str(random.randint(2, 30)))
        if "{class}" in template:
            template = template.replace("{class}", random.choice(["Ia", "Ib", "IIa", "IIb", "IIc", "III"]))
        if "{type}" in template:
            template = template.replace("{type}", random.choice(["I", "II", "III", "IV"]))
        
        return template
    
    # Generate bounding box for abnormalities
    def generate_bounding_box(pathology):
        if pathology == "normal":
            return None
        
        # Different bounding box characteristics based on pathology
        if pathology in ["early_gastric_cancer", "advanced_gastric_cancer"]:
            size_range = (80, 200)
        elif pathology in ["gastric_ulcer", "duodenal_ulcer"]:
            size_range = (60, 150)
        else:
            size_range = (40, 120)
        
        return {
            "x": random.randint(100, 700),
            "y": random.randint(100, 500),
            "width": random.randint(size_range[0], size_range[1]),
            "height": random.randint(size_range[0], size_range[1]),
            "confidence": round(random.uniform(0.85, 0.98), 3)
        }
    
    # Generate image metadata
    def generate_image_metadata():
        procedures = [
            "Diagnostic EGD",
            "Surveillance EGD",
            "Therapeutic EGD",
            "Screening EGD"
        ]
        
        scopes = [
            "Olympus GIF-HQ190",
            "Pentax EG29-i10",
            "Fujifilm EG-760Z",
            "Olympus GIF-H290"
        ]
        
        start_date = datetime(2022, 1, 1)
        end_date = datetime(2024, 1, 1)
        random_date = start_date + timedelta(days=random.randint(0, (end_date - start_date).days))
        
        return {
            "procedure_type": random.choice(procedures),
            "scope_model": random.choice(scopes),
            "procedure_date": random_date.isoformat(),
            "resolution": random.choice(["1920x1080", "1280x720", "2560x1440"]),
            "color_space": "RGB",
            "compression": random.choice(["JPEG", "PNG"]),
            "magnification": f"{random.choice(['Standard', 'Narrow', 'Zoom'])}",
            "lighting": random.choice(["White Light", "NBI", "BLI"])
        }
    
    # Generate the dataset
    dataset = {
        "metadata": {
            "name": "Upper Endoscopy Medical Imaging Dataset (UEMID)",
            "version": "1.0.0",
            "created_date": datetime.now().isoformat(),
            "num_images": num_images,
            "num_classes": len(pathologies),
            "institutions": institutions,
            "annotators": experts,
            "license": "For research use only",
            "citation": "Please cite: UEMID v1.0"
        },
        "classes": list(pathologies.keys()),
        "class_details": pathologies,
        "images": []
    }
    
    print(f"Generating synthetic dataset with {num_images} images...")
    
    for i in range(num_images):
        # Determine pathology based on prevalence
        rand_val = random.random()
        cumulative = 0
        selected_pathology = "normal"
        
        for pathology, info in pathologies.items():
            cumulative += info["prevalence"]
            if rand_val <= cumulative:
                selected_pathology = pathology
                break
        
        # Generate image data
        patient = generate_patient()
        expert = random.choice(experts)
        
        image_data = {
            "id": f"END_{i:05d}",
            "filename": f"endoscopy_{i:05d}.jpg",
            "pathology": selected_pathology,
            "patient_info": patient,
            "annotator": expert,
            "annotation_date": (datetime.now() - timedelta(days=random.randint(0, 365))).isoformat(),
            "bounding_box": generate_bounding_box(selected_pathology),
            "clinical_notes": generate_clinical_notes(selected_pathology),
            "image_metadata": generate_image_metadata(),
            "quality_metrics": {
                "focus": round(random.uniform(0.7, 0.99), 2),
                "brightness": round(random.uniform(0.6, 0.95), 2),
                "contrast": round(random.uniform(0.65, 0.98), 2),
                "artifacts": random.choice(["none", "minimal", "moderate"])
            },
            "validation_status": random.choice(["single_read", "double_read", "consensus"]),
            "difficulty_level": random.choice(["easy", "moderate", "challenging"])
        }
        
        dataset["images"].append(image_data)
        
        # Progress indicator
        if (i + 1) % 100 == 0:
            print(f"Generated {i + 1}/{num_images} images")
    
    # Calculate statistics
    class_distribution = {}
    for img in dataset["images"]:
        pathology = img["pathology"]
        class_distribution[pathology] = class_distribution.get(pathology, 0) + 1
    
    dataset["statistics"] = {
        "class_distribution": class_distribution,
        "total_abnormal": sum([count for path, count in class_distribution.items() if path != "normal"]),
        "total_normal": class_distribution.get("normal", 0),
        "abnormal_ratio": round((num_images - class_distribution.get("normal", 0)) / num_images, 3)
    }
    
    # Save to JSON file
    output_file = "dataset/annotations.json"
    with open(output_file, 'w') as f:
        json.dump(dataset, f, indent=2)
    
    print(f"\nDataset generated successfully!")
    print(f"Saved to: {output_file}")
    print(f"\nClass Distribution:")
    for pathology, count in class_distribution.items():
        percentage = (count / num_images) * 100
        print(f"  {pathology}: {count} images ({percentage:.1f}%)")
    
    print(f"\nTotal Abnormal: {dataset['statistics']['total_abnormal']}")
    print(f"Total Normal: {dataset['statistics']['total_normal']}")
    print(f"Abnormal Ratio: {dataset['statistics']['abnormal_ratio']:.3f}")
    
    return dataset

if __name__ == "__main__":
    # Generate dataset with 1000 images (can be adjusted)
    dataset = generate_synthetic_dataset(1000)
    
    # Also create a smaller sample for testing
    sample_dataset = {
        "metadata": dataset["metadata"],
        "classes": dataset["classes"],
        "class_details": dataset["class_details"],
        "images": dataset["images"][:50],  # First 50 images as sample
        "statistics": {
            "total_images": 50,
            "class_distribution": {k: len([img for img in dataset["images"][:50] if img["pathology"] == k]) 
                                 for k in dataset["classes"]}
        }
    }
    
    with open("dataset/sample_annotations.json", 'w') as f:
        json.dump(sample_dataset, f, indent=2)
    
    print("\nSample dataset (50 images) saved to: dataset/sample_annotations.json")