import json
import ssl
import time
from datetime import datetime, timezone
from pathlib import Path
import paho.mqtt.client as mqtt

BASE_DIR = Path(__file__).resolve().parent.parent

ENDPOINT = "a3j5is6312pow7-ats.iot.us-east-1.amazonaws.com"
CLIENT_ID = "QhatuyCloud-Sensor-Almacen"
TOPIC = "qhatuycloud/almacen/telemetry"

CERTIFICATE = BASE_DIR / "sensor-certificate-new.pem"
PRIVATE_KEY = BASE_DIR / "sensor-private-new.key"
ROOT_CA = Path(__file__).resolve().parent / "AmazonRootCA1.pem"

for archivo in [CERTIFICATE, PRIVATE_KEY, ROOT_CA]:
    if not archivo.exists():
        raise FileNotFoundError(f"No se encuentra: {archivo}")

client = mqtt.Client(
    callback_api_version=mqtt.CallbackAPIVersion.VERSION2,
    client_id=CLIENT_ID,
    protocol=mqtt.MQTTv311
)

client.tls_set(
    ca_certs=str(ROOT_CA),
    certfile=str(CERTIFICATE),
    keyfile=str(PRIVATE_KEY),
    tls_version=ssl.PROTOCOL_TLS_CLIENT
)

def conectado(client, userdata, flags, reason_code, properties):
    print("Conexión MQTT establecida:", reason_code)

client.on_connect = conectado

print("Conectando con AWS IoT Core...")
client.connect(ENDPOINT, 8883, 60)
client.loop_start()

try:
    for intento in range(20):
        if client.is_connected():
            break
        time.sleep(1)

    if not client.is_connected():
        raise ConnectionError("No se pudo conectar con AWS IoT Core")

    lectura = {
        "sensor": CLIENT_ID,
        "ubicacion": "Almacen",
        "temperatura": 22.5,
        "humedad": 60.0,
        "fecha": datetime.now(timezone.utc).isoformat()
    }

    resultado = client.publish(
        TOPIC,
        json.dumps(lectura),
        qos=1
    )

    resultado.wait_for_publish(timeout=10)

    if not resultado.is_published():
        raise RuntimeError("No se confirmó la publicación MQTT")

    print("Telemetría publicada:")
    print(json.dumps(lectura, indent=2))

finally:
    client.disconnect()
    client.loop_stop()
