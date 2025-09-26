from flask import Flask, request, jsonify
from flask_cors import CORS  # Add this line
import joblib
import numpy as np

app = Flask(__name__)
CORS(app)  # Add this line

model = joblib.load("model.pkl")

# Rest of your code stays exactly the same...
@app.route('/predict', methods=['POST'])
def predict():
    data = request.get_json()
    
    try:
        features = [
            data.get("bhk", 0),
            data.get("total_sqft", 0),
            data.get("bathrooms", 0),
            data.get("balcony", 0),
        ]
        prediction = model.predict([features])[0]
        return jsonify({"price": float(prediction)})
    except Exception as e:
        return jsonify({"error": str(e)}), 400

if __name__ == "__main__":
    app.run(port=8000, debug=True)