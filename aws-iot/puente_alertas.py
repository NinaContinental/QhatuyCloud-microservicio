import json
import ssl
import time
from datetime import datetime, timezone
from pathlib import Path

import paho.mqtt.client as mqtt
import requests

BASE_DIR = Path(__file__).resolve().parent.parent

ENDPOINT = "a3j5is6312pow7-ats.iot.us-east-1.amazonaws.com"
PUERTO = 8883

CLIENT_ID = "QhatuyCloud-Sensor-Almacen"
TOPIC_ALERTAS = "qhatuycloud/almacen/alerts"
TOPIC_TELEMETRIA = "qhatuycloud/almacen/telemetry"

CERTIFICADO = BASE_DIR / "sensor-certificate-new.pem"
CLAVE = BASE_DIR / "sensor-private-new.key"
CA = Path(__file__).resolve().parent / "AmazonRootCA1.pem"

URL_NOTIFICACIONES = "http://localhost:3005/notificaciones/ambiente"

prueba_publicada = False


def al_conectar(client, userdata, flags, rc):
    if rc == 0:
        print("Conectado a AWS IoT Core")
        client.subscribe(TOPIC_ALERTAS, qos=1)
        print(f"Suscrito a: {TOPIC_ALERTAS}")
    else:
        print(f"Error de conexión MQTT: {rc}")


def al_suscribirse(client, userdata, mid, granted_qos):
    global prueba_publicada

    print("Suscripción confirmada. Enviando lectura de prueba...")

    if not prueba_publicada:
        lectura = {
            "sensor": CLIENT_ID,
            "temperatura": 35.5,
            "humedad": 65.0,
            "ubicacion": "Almacen",
            "fecha": datetime.now(timezone.utc).isoformat()
        }

        resultado = client.publish(
            TOPIC_TELEMETRIA,
            json.dumps(lectura),
            qos=1
        )

        if resultado.rc == mqtt.MQTT_ERR_SUCCESS:
            prueba_publicada = True
            print("Lectura de prueba publicada:", lectura)
        else:
            print("No se pudo publicar la lectura")


def al_recibir(client, userdata, msg):
    print("\nAlerta recibida desde AWS IoT Core")

    try:
        lectura = json.loads(msg.payload.decode("utf-8"))

        datos = {
            "sensor_id": lectura.get("sensor_id") or lectura.get("sensor"),
            "temperatura": lectura.get("temperatura"),
            "humedad": lectura.get("humedad"),
            "ubicacion": lectura.get("ubicacion"),
            "timestamp": lectura.get("timestamp") or lectura.get("fecha")
        }

        respuesta = requests.post(
            URL_NOTIFICACIONES,
            json=datos,
            timeout=10
        )

        print("Respuesta de Notificaciones:", respuesta.status_code)
        print(respuesta.text)

    except Exception as error:
        print("Error al procesar la alerta:", error)


client = mqtt.Client(client_id=CLIENT_ID)

client.on_connect = al_conectar
client.on_subscribe = al_suscribirse
client.on_message = al_recibir

client.tls_set(
    ca_certs=str(CA),
    certfile=str(CERTIFICADO),
    keyfile=str(CLAVE),
    cert_reqs=ssl.CERT_REQUIRED
)

print("Iniciando puente AWS IoT Core → QhatuyCloud...")
client.connect(ENDPOINT, PUERTO, 60)

try:
    client.loop_forever()
except KeyboardInterrupt:
    print("\nPuente detenido")
    client.disconnect()
