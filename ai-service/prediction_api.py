from fastapi import FastAPI
from pydantic import BaseModel
import pandas as pd
import pickle
import os
from datetime import datetime, timedelta

app = FastAPI()

class PredictionRequest(BaseModel):
    location_id: str
    current_aqi: float

# Global model variable
model = None

def load_model():
    global model
    model_path = 'model/aqi_model.pkl'
    if os.path.exists(model_path):
        with open(model_path, 'rb') as f:
            model = pickle.load(f)
        print("✅ Prophet model loaded successfully.")
    else:
        print("⚠️ Model pkl not found. Run train_model.py first.")

@app.on_event("startup")
async def startup_event():
    load_model()

@app.get("/")
def read_root():
    return {"message": "ECOGUARDIAN AI Prediction Service"}

@app.post("/predict-aqi")
async def predict_aqi(request: PredictionRequest):
    if model is None:
        return {"status": "error", "message": "Model not loaded"}
    
    try:
        # Create future dataframe for 24 hours
        future = model.make_future_dataframe(periods=24, freq='H')
        forecast = model.predict(future)
        
        # Get predictions for 1h, 3h, 6h from the end
        # In a real scenario, we'd align this with current time
        predictions = {
            "1h": round(float(forecast.iloc[-24]['yhat']), 2),
            "3h": round(float(forecast.iloc[-22]['yhat']), 2),
            "6h": round(float(forecast.iloc[-18]['yhat']), 2)
        }
        
        return {
            "location_id": request.location_id,
            "predictions": predictions,
            "timestamp": datetime.now().isoformat(),
            "status": "success"
        }
    except Exception as e:
        return {"status": "error", "message": str(e)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
