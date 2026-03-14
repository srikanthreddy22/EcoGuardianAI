import pandas as pd
from prophet import Prophet
import pickle
import os

# Create dummy dataset
data = {
    'ds': pd.date_range(start='2024-01-01', periods=100, freq='H'),
    'y': [50 + i%20 + (5 if i%24 > 18 else 0) for i in range(100)]
}
df = pd.DataFrame(data)

def train_and_save():
    print("Training ECOGUARDIAN AI Prophet Model...")
    model = Prophet(
        changepoint_prior_scale=0.05,
        holidays_prior_scale=10,
        seasonality_prior_scale=10,
        weekly_seasonality=True,
        daily_seasonality=True
    )
    model.fit(df)
    
    # Save model
    if not os.path.exists('model'):
        os.makedirs('model')
        
    with open('model/aqi_model.pkl', 'wb') as f:
        pickle.dump(model, f)
    
    print("Model saved to model/aqi_model.pkl")

if __name__ == "__main__":
    train_and_save()
