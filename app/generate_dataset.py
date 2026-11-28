import numpy as np
import pandas as pd
from pathlib import Path

np.random.seed(42)

n = 2000

temperature = np.random.normal(70, 12, n)
vibration = np.random.normal(4, 1.5, n)
pressure = np.random.normal(100, 15, n)
rpm = np.random.normal(1500, 200, n)

# Synthetic failure rule for prototype training.
# These labels are generated from sensor thresholds,
# not from real industrial failure records.
failure = (
    (temperature > 95)
    | (vibration > 7)
    | (pressure < 65)
    | (rpm > 1900)
).astype(int)

data = pd.DataFrame({
    "temperature": temperature.round(2),
    "vibration": vibration.round(2),
    "pressure": pressure.round(2),
    "rpm": rpm.round(2),
    "machine_failure": failure,
})

output_path = Path("data") / "sensor_data.csv"
output_path.parent.mkdir(parents=True, exist_ok=True)
data.to_csv(output_path, index=False)

print(f"Dataset created: {output_path}")
print(f"Total readings: {len(data)}")
print(f"Failure labels: {data['machine_failure'].sum()}")
print(f"Normal labels: {(data['machine_failure'] == 0).sum()}")
print("\nSample readings:")
print(data.head())
