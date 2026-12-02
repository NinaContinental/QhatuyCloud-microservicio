# QhatuyCloud-microservicio

Airton Waldir Nina Meza 

Frank Luis Gomez Cornejo

Jorcaef Vicente Rivera Cusihuaman

Iarley Josue Ranirez LLigua

Grimaldo Huacho Criollo


# Proyecto: QhatuyCloud



### 1. Proyecto



**QhatuyCloud** – Sistema de gestión de inventario y pedidos para artesanos textiles del Cusco.

---

### 2. Problema



En Chinchero y San Blas, las asociaciones de artesanos manejan su inventario en cuadernos, causando desabastecimiento de insumos (lana o tintes) y retrasos en las entregas por falta de visibilidad del stock entre talleres.

---

### 3. Usuarios



* **Artesanos:** Conectados desde smartphones básicos con datos limitados.


* **Tiendas y Mayoristas:** Compradores de productos terminados en Cusco.


* **Líderes de Asociación:** Coordinadores de producción y pedidos.



---

### 4. Solución



Plataforma ligera en la nube que permite a los artesanos actualizar stock e insumos desde su celular, agrupando pedidos automáticos y calculando tiempos de entrega.

---

### 5. Microservicios



| Servicio | Responsabilidad |
| --- | --- |
| **Artesanos** | Registro de productores, talleres y datos de contacto.

 |
| **Inventario** | Catálogo de productos terminados, insumos y alertas de bajo stock.

 |
| **Pedidos** | Registro de compras, validación contra stock y estado de entrega.

 |
| **Producción** | Asignación de tareas a talleres y seguimiento de avance de fabricación.

 |
| **Notificaciones** | Registro y consulta de avisos internos de pedido nuevo y stock bajo (envío por SMS/WhatsApp previsto como mejora futura). |

---
### 6. Base de datos y Ejecución

PostgreSQL 16 en un contenedor, con una base de datos por microservicio (`artesanos_db`, `inventario_db`, `pedidos_db`, `produccion_db`, `notificaciones_db`). Cada servicio crea sus tablas al iniciar.

Para ejecutar todo el sistema:
`docker compose up -d --build`
---

## 7. Pruebas

Las pruebas usan Jest y Supertest contra la base de datos PostgreSQL de cada servicio. Se ejecutan con:

```bash
docker compose exec <servicio> npm test
```
7.1 Microservicio Artesanos

El microservicio Artesanos funciona en el puerto 3001 y se encarga de gestionar la información de los productores textiles, talleres y sus datos de contacto. Permite centralizar la información de los artesanos para facilitar su identificación y participación en las actividades de producción.

Pruebas realizadas:

Se ejecutaron tres pruebas automatizadas para verificar el funcionamiento del microservicio, incluyendo su disponibilidad y el comportamiento de las operaciones implementadas.

Las pruebas verifican que el servicio responda correctamente, procese las solicitudes y gestione adecuadamente los datos recibidos.

Resultado: 3 de 3 pruebas aprobadas.

Comando utilizado:

docker compose exec artesanos npm test

<img width="817" height="310" alt="{01E2E5AE-0C4A-4624-BAF0-B0723DF90CA4}" src="https://github.com/user-attachments/assets/f22d1f3f-97ff-4672-9246-dbcd0e24c0a7" />

7.2 Microservicio Inventario

El microservicio Inventario funciona en el puerto 3002 y administra el catálogo de productos terminados e insumos utilizados por los artesanos. Permite consultar artículos, actualizar existencias y detectar productos con bajo stock. También comunica las alertas al microservicio Notificaciones.

Pruebas realizadas:

GET /health: verifica la disponibilidad del servicio. Se espera una respuesta 200 con estado ok.
POST /items: verifica el registro de artículos. Se espera que el artículo se guarde y pueda consultarse por su ID.
POST /items: comprueba que se rechacen tipos de artículos no permitidos. Se espera una respuesta 400.
PATCH /items//stock: verifica el control de existencias cuando se intenta descontar más stock del disponible. Se espera una respuesta 409 y que el stock no cambie.
GET /alertas/bajo-stock: verifica la identificación de artículos cuya existencia está por debajo del mínimo establecido.
Resultado: 5 de 5 pruebas aprobadas.

Comando utilizado:

docker compose exec inventario npm test
<img width="910" height="288" alt="{7B2D028C-AF3F-4C97-9FEA-91EEB5363339}" src="https://github.com/user-attachments/assets/113817a2-3b88-44f4-a3a6-df814b874f7d" />

7.3 Microservicio Pedidos

El microservicio Pedidos funciona en el puerto 3003 y registra las compras realizadas por tiendas, mayoristas y asociaciones de artesanos. Verifica la disponibilidad de productos mediante Inventario, descuenta las existencias y envía notificaciones. Cuando un pedido es confirmado, comunica la información al microservicio Producción.

Pruebas realizadas:
GET /health: verifica la disponibilidad del servicio. Se espera una respuesta 200.
GET /pedidos: comprueba la consulta general de pedidos. Se espera una lista de registros.
POST /pedidos: verifica el rechazo de datos incompletos. Se espera una respuesta 400.
POST /pedidos: comprueba el registro de un pedido, el descuento de stock y el envío de una notificación. Se espera una respuesta 201.
POST /pedidos: verifica que el pedido se conserve cuando falla el servicio de Notificaciones y que se informe del inconveniente.
POST /pedidos: comprueba el rechazo de pedidos sin stock suficiente. Se espera una respuesta 409.
POST /pedidos: verifica el rechazo de productos inexistentes. Se espera una respuesta 404.
PATCH /pedidos//estado: comprueba la actualización del estado y la comunicación con Producción cuando el pedido se confirma. Se espera una respuesta 200.
PATCH /pedidos//estado: verifica que se conserve el estado anterior si Producción rechaza la solicitud. Se espera una respuesta 502.
PATCH /pedidos//estado: comprueba el rechazo de estados no permitidos. Se espera una respuesta 400.
Resultado: 10 de 10 pruebas aprobadas.

Comando utilizado:

docker compose exec pedidos npm test
<img width="478" height="168" alt="{E6A3BD52-3242-4B6E-BF12-4012C7CCD566}" src="https://github.com/user-attachments/assets/5193a1a2-df74-428f-91c1-d169de9cebb9" />

7.4 Microservicio Producción

El microservicio Producción funciona en el puerto 3004 y administra el seguimiento de fabricación de los pedidos confirmados. Recibe información desde Pedidos, registra órdenes de producción, permite consultar sus datos y actualizar sus estados.

Pruebas realizadas:

GET /health: verifica la disponibilidad del servicio. Se espera una respuesta 200.
POST /produccion: comprueba el registro de una orden de producción. Se espera una respuesta 201 y el estado inicial pendiente.
POST /produccion: verifica el rechazo de información incompleta. Se espera una respuesta 400.
POST /produccion: comprueba el rechazo de cantidades negativas. Se espera una respuesta 400.
POST /produccion: verifica que no se registren órdenes duplicadas para un mismo pedido. Se espera una respuesta 409.
GET /produccion: comprueba la consulta general de órdenes. Se espera una respuesta 200 con una lista.
GET /produccion/:id: verifica la consulta de una orden existente. Se espera una respuesta 200 con sus datos.
GET /produccion/:id: comprueba la respuesta ante una orden inexistente. Se espera una respuesta 404.
PATCH /produccion//estado: verifica la actualización de estados y el rechazo de estados inválidos. Se esperan respuestas 200 y 400, respectivamente.
Prueba de comunicación con Pedidos: verifica el manejo de errores cuando no se puede completar la comunicación requerida. Se espera una respuesta 503.
Resultado: 10 de 10 pruebas aprobadas.

Comando utilizado:
docker compose exec produccion npm test
<img width="884" height="291" alt="{2F54E8D6-25B1-4A09-8608-6BE38545C67D}" src="https://github.com/user-attachments/assets/4f90fd59-0ffd-4d2a-bfb0-3e5df18eda6f" />


### 7.5 Notificaciones

Puerto 3005, base de datos `notificaciones_db`. Recibe los avisos de pedido nuevo (desde Pedidos) y de stock bajo (desde Inventario), los valida y los guarda en PostgreSQL. Detalle de endpoints y base de datos en [notificaciones/README.md](notificaciones/README.md).

| Prueba | Funcionalidad que verifica | Microservicio | Comportamiento esperado |
|---|---|---|---|
| GET /health debe responder correctamente | Disponibilidad | Notificaciones | 200 con `{ servicio: "notificaciones", estado: "ok" }` |
| registra una notificación de pedido nuevo | Aviso desde Pedidos | Notificaciones | 201, tipo `pedido`, mensaje correcto, `leida` en false y datos originales guardados |
| rechaza datos incompletos con 400 | Validación de pedido | Notificaciones | 400 con detalle de los errores; no se guarda nada |
| rechaza cantidad cero o comprador vacío | Validación de pedido | Notificaciones | 400 |
| registra una alerta con el formato de Inventario | Alerta desde Inventario | Notificaciones | 201, tipo `stock_bajo`, respeta el contrato `itemId`, `nombre`, `stock`, `stockMinimo` |
| acepta stock igual a cero | Validación de stock bajo | Notificaciones | 201 |
| rechaza datos inválidos con 400 | Validación de stock bajo | Notificaciones | 400 con stock negativo, `itemId` no numérico o sin `stockMinimo` |
| GET /notificaciones devuelve una lista | Consulta general | Notificaciones | 200 con un arreglo ordenado de la más reciente a la más antigua |
| GET /notificaciones?tipo=stock_bajo filtra por tipo | Filtro por tipo | Notificaciones | Solo devuelve avisos `stock_bajo` |
| GET /notificaciones/:id devuelve una notificación | Consulta por id | Notificaciones | 200 con el registro |
| GET /notificaciones/:id devuelve 404 si no existe | Registro inexistente | Notificaciones | 404 |
| GET /notificaciones/:id con id no numérico devuelve 400 | Validación de id | Notificaciones | 400 |
| marca la notificación como leída | PATCH leída | Notificaciones | 200 y `leida` en true al volver a consultar |
| PATCH devuelve 404 si no existe | Registro inexistente | Notificaciones | 404 |
| la notificación persiste en PostgreSQL | Persistencia | Notificaciones | El registro se lee desde otra conexión a la base de datos |

**Resultado de las pruebas** (`docker compose exec notificaciones npm test`): 15 de 15 pruebas aprobadas.

![Pruebas de Notificaciones en verde](docs/img/notificaciones-tests.png)

**Avisos consultados por la API** (`curl http://localhost:3005/notificaciones`): dos alertas de stock bajo enviadas por Inventario y un aviso de pedido nuevo enviado por Pedidos.

![Consulta de notificaciones por la API](docs/img/notificaciones-api.png)

**Datos guardados en PostgreSQL** (`notificaciones_db`):

![Tabla notificaciones en PostgreSQL](docs/img/notificaciones-db.png)

> Alcance: los avisos se almacenan y se consultan por la API. En esta versión no se envían mensajes reales por WhatsApp, SMS ni correo.

---

8. Flujo de trabajo del equipo

- Repositorio central público administrado por el líder del equipo.
- Cada integrante trabaja en su propio fork (o en una rama propia, en el caso del líder) y propone sus cambios mediante Pull Requests hacia `main`.
- Antes de fusionar, cada Pull Request se revisa y el pipeline de GitHub Actions ejecuta las pruebas y la construcción de las imágenes Docker.

**Protección de la rama `main`** (regla `proteger-main`, activa y sin excepciones):

- **Require a pull request before merging** con **1 aprobación**: ningún cambio entra a `main` sin Pull Request aprobado.
- **Block force pushes**: no se puede reescribir el historial de `main`.
- **Restrict deletions**: no se puede eliminar la rama `main`.

![Regla de protección de la rama main](docs/img/proteccion-main.png)
---
### 9. Docker

Cada microservicio cuenta con su propio Dockerfile. El archivo docker-compose.yml orquesta los 5 servicios y la base de datos PostgreSQL, permitiendo levantar todo el ecosistema con un solo comando.

![Evidencia Docker](docs/img/Captura%20de%20pantalla%202026-11-08%20160710.png)

---
### 10. Integración Continua (GitHub Actions)

Se implementó un flujo en `.github/workflows/ci.yml` que se ejecuta automáticamente con cada Pull Request hacia la rama `main`. Este pipeline construye las imágenes Docker y ejecuta las pruebas de los 5 microservicios para asegurar la estabilidad.

![Evidencia Actions](Captura%20de%20pantalla%202026-11-08%20164930.png)
---
### 11. Uso de herramientas de IA

Se utilizaron herramientas de IA como apoyo para proponer la estructura inicial del proyecto, generar el código base de los microservicios y resolver errores de orquestación en la terminal. Cada integrante revisó, ejecutó y probó el código de su respectivo servicio antes de subirlo mediante Pull Request, asegurando comprender la lógica. Las pruebas automáticas y el pipeline de CI verifican que el sistema funciona de manera integrada. La propuesta del contexto y el problema fue elaborada íntegramente por el equipo.


## 12. Integración de servicios AWS: IoT Core y Amazon S3

### 12.1. Objetivo

Integrar servicios de Amazon Web Services (AWS) en QhatuyCloud para incorporar el monitoreo ambiental del almacén, el almacenamiento de datos en la nube y la generación automática de alertas.

La solución utiliza AWS IoT Core para recibir lecturas de un sensor virtual desarrollado en Python mediante el protocolo MQTT. Amazon S3 almacena automáticamente las lecturas en formato JSON. Asimismo, las alertas por temperaturas superiores a 30 °C se envían al microservicio Notificaciones, donde se validan y almacenan en PostgreSQL.

### 12.2. Arquitectura de la integración

La integración implementada sigue el siguiente flujo:

1. El sensor virtual desarrollado en Python genera lecturas de temperatura y humedad.
2. Las lecturas se publican mediante MQTT en AWS IoT Core.
3. La regla `QhatuyCloudTelemetryToS3` almacena automáticamente los mensajes recibidos en un bucket de Amazon S3.
4. La regla `QhatuyCloudTemperatureAlert` identifica temperaturas superiores a 30 °C.
5. Cuando se cumple la condición, AWS IoT Core publica una alerta en el tópico MQTT correspondiente.
6. El puente desarrollado en Python recibe la alerta y realiza una solicitud HTTP al microservicio Notificaciones.
7. Notificaciones valida la información y registra el aviso en PostgreSQL.

### 12.3. Servicios y recursos AWS utilizados

**AWS IoT Core**

- Región: `us-east-1`.
- Dispositivo registrado: `QhatuyCloud-Sensor-Almacen`.
- Protocolo de comunicación: MQTT.
- Tópico de telemetría: `qhatuycloud/almacen/telemetry`.
- Tópico de alertas: `qhatuycloud/almacen/alerts`.
- Política de acceso: `QhatuyCloudSensorPolicy`.

**Amazon S3**

- Bucket: `qhatuycloud-telemetry-992382462616-20261130`.
- Directorio de almacenamiento: `telemetry/`.
- Formato de los registros: JSON.
- Los objetos se generan automáticamente mediante una regla de AWS IoT Core.

### 12.4. Configuración de reglas en AWS IoT Core

Se configuraron dos reglas para automatizar el procesamiento de la telemetría.

**Regla 1: QhatuyCloudTelemetryToS3**

Recibe los mensajes del tópico de telemetría y los almacena en Amazon S3.

Consulta SQL:

```sql
SELECT * FROM 'qhatuycloud/almacen/telemetry'
```

**Regla 2: QhatuyCloudTemperatureAlert**

Evalúa las lecturas recibidas y genera una alerta cuando la temperatura supera los 30 °C.

Consulta SQL:

```sql
SELECT * FROM 'qhatuycloud/almacen/telemetry' WHERE temperatura > 30
```

La acción configurada publica el mensaje en el tópico:

```text
qhatuycloud/almacen/alerts
```

### 12.5. Desarrollo del sensor virtual en Python

Se desarrolló el archivo `aws-iot/sensor_iot.py`, encargado de generar y publicar lecturas ambientales hacia AWS IoT Core.

Los datos enviados incluyen:

- Identificador del sensor.
- Temperatura.
- Humedad.
- Ubicación del almacén.
- Fecha y hora de la lectura.

La comunicación utiliza MQTT con certificados digitales para la autenticación del dispositivo.

### 12.6. Almacenamiento de telemetría en Amazon S3

Se configuró una regla de AWS IoT Core para guardar automáticamente los mensajes recibidos en el bucket de Amazon S3.

Los registros se almacenan en formato JSON dentro del directorio `telemetry/`, permitiendo conservar las lecturas ambientales para su posterior consulta y análisis.

Se verificó la creación de objetos en el bucket mediante AWS CLI.

### 12.7. Integración de alertas con el microservicio Notificaciones

Se desarrolló el archivo `aws-iot/puente_alertas.py`, que establece una conexión con AWS IoT Core y se suscribe al tópico de alertas ambientales.

Cuando recibe una alerta, transforma los datos al formato esperado por el microservicio Notificaciones y envía una solicitud HTTP POST al endpoint:

```text
POST /notificaciones/ambiente
```

El servicio Notificaciones valida la información recibida y registra el aviso en la base de datos PostgreSQL `notificaciones_db`, en la tabla `notificaciones`.

### 12.8. Prueba de funcionamiento

Se realizó una prueba de integración utilizando una lectura ambiental de temperatura de 35.5 °C y humedad de 65 %.

**Resultados obtenidos:**

| Comprobación | Resultado |
|---|---|
| Conexión con AWS IoT Core | Exitosa |
| Publicación de telemetría MQTT | Exitosa |
| Detección de temperatura superior a 30 °C | Exitosa |
| Recepción de alerta MQTT | Exitosa |
| Envío HTTP al microservicio Notificaciones | Código 201 |
| Registro de la notificación en PostgreSQL | Verificado |

La respuesta del microservicio confirmó la creación de la notificación con identificador `45`, tipo `ambiente` y el mensaje correspondiente a la lectura recibida.

También se comprobó la persistencia del registro mediante una consulta a PostgreSQL.

### 12.9. Archivos incorporados al proyecto

| Archivo | Descripción |
|---|---|
| `aws-iot/sensor_iot.py` | Generación y publicación de telemetría ambiental. |
| `aws-iot/puente_alertas.py` | Recepción de alertas y comunicación con Notificaciones. |
| `aws-iot/requirements.txt` | Dependencias de Python. |
| `aws-iot/AmazonRootCA1.pem` | Certificado raíz público de Amazon. |
| `regla-iot-s3.json` | Configuración de la regla de almacenamiento en S3. |
| `regla-alertas-iot.json` | Configuración de la regla de alertas ambientales. |

Los certificados privados, las claves y el entorno virtual de Python se excluyen del repositorio mediante `.gitignore` para evitar publicar información sensible.

### 12.10. Alcance de la implementación

La integración utiliza un sensor virtual desarrollado en Python, AWS IoT Core, Amazon S3 y el microservicio Notificaciones existente en QhatuyCloud.

El puente Python se ejecuta como un proceso independiente y comunica las alertas recibidas desde AWS con la API del proyecto. Esta implementación permite demostrar el flujo de telemetría, almacenamiento, detección de condiciones ambientales y persistencia de notificaciones.

---

## Arquitectura Orientada a Eventos en la Nube (AWS SNS + SQS + S3)

Para desacoplar el procesamiento de órdenes y garantizar auditoría inmutable sin comprometer la latencia transaccional de los pedidos, se integraron tres servicios administrados de AWS (`us-east-1`):

* **Amazon SNS (`qhatuycloud-eventos-negocio`):** Al registrarse un pedido válido en `POST /pedidos` (`3003`) y descontarse el stock en Inventario (`3002`), se publica el evento JSON de negocio en el tópico SNS.
* **Amazon S3 (`qhatuycloud-auditoria-989682619760-jorcaef`):** Almacena el respaldo histórico de auditoría de cada evento bajo la ruta `eventos/pedido-<id>-<timestamp>.json`.
* **Amazon SQS (`qhatuycloud-notificaciones-cola`):** Suscrita al tópico SNS. El microservicio de **Notificaciones** (`3005`) ejecuta un consumidor asíncrono (`notificaciones/src/sqsConsumer.js`) mediante *long polling* que procesa los mensajes en cola, los guarda en PostgreSQL (`notificaciones_db`) con `"origen": "AWS_SQS"` y elimina el mensaje procesado.

### Evidencia de Integración AWS (SNS + SQS + S3)
* **Suscripción SNS → SQS:** ![Suscripción SNS a SQS](docs/img/aws-sns-sqs.png)
* **Auditoría en Amazon S3:** ![Auditoría en S3](docs/img/aws-s3-auditoria.png)
* **Flujo E2E en Terminal:** ![Flujo E2E Terminal](docs/img/aws-flujo-e2e.png)
