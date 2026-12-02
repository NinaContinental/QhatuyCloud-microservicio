const {
  SQSClient,
  ReceiveMessageCommand,
  DeleteMessageCommand
} = require('@aws-sdk/client-sqs');
const pool = require('./db');

const sqsClient = new SQSClient({
  region: process.env.AWS_REGION || 'us-east-1'
});

async function procesarMensajesSQS() {
  const queueUrl = process.env.AWS_SQS_QUEUE_URL;
  if (!queueUrl) return;

  try {
    const respuesta = await sqsClient.send(
      new ReceiveMessageCommand({
        QueueUrl: queueUrl,
        MaxNumberOfMessages: 5,
        WaitTimeSeconds: 5
      })
    );

    if (!respuesta.Messages || respuesta.Messages.length === 0) return;

    for (const msg of respuesta.Messages) {
      const envolturaSns = JSON.parse(msg.Body);
      const evento = JSON.parse(envolturaSns.Message);

      const { pedido_id, comprador, producto_id, cantidad, estado } = evento.datos;
      const mensaje = `Nuevo pedido (vía AWS SQS) registrado por ${comprador}. Producto ID: ${producto_id}. Cantidad: ${cantidad}.`;

      await pool.query(
        `INSERT INTO notificaciones (tipo, referencia_id, mensaje, datos)
         VALUES ($1, $2, $3, $4)`,
        [
          'pedido',
          pedido_id,
          mensaje,
          JSON.stringify({ pedido_id, comprador, producto_id, cantidad, estado, origen: 'AWS_SQS' })
        ]
      );

      await sqsClient.send(
        new DeleteMessageCommand({
          QueueUrl: queueUrl,
          ReceiptHandle: msg.ReceiptHandle
        })
      );

      console.log(`Notificación SQS procesada para pedido #${pedido_id}`);
    }
  } catch (error) {
    console.error('Error leyendo cola SQS:', error.message);
  }
}

function iniciarConsumidorSQS() {
  if (!process.env.AWS_SQS_QUEUE_URL) return;
  console.log('Consumidor AWS SQS iniciado para notificaciones...');
  setInterval(procesarMensajesSQS, 5000);
}

module.exports = { iniciarConsumidorSQS };
