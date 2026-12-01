const { SNSClient, PublishCommand } = require('@aws-sdk/client-sns');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');

const region = process.env.AWS_REGION || 'us-east-1';
const snsClient = new SNSClient({ region });
const s3Client = new S3Client({ region });

async function publicarEventoPedido(pedido) {
  const topicArn = process.env.AWS_SNS_TOPIC_ARN;
  const bucketName = process.env.AWS_S3_BUCKET_NAME;

  if (!topicArn || !bucketName) {
    return { enviado: false, motivo: 'AWS no configurado en entorno' };
  }

  const evento = {
    tipo: 'pedido',
    referencia_id: pedido.id,
    timestamp: new Date().toISOString(),
    datos: {
      pedido_id: pedido.id,
      comprador: pedido.comprador,
      producto_id: pedido.producto_id,
      cantidad: pedido.cantidad,
      estado: pedido.estado
    }
  };

  const cuerpoJson = JSON.stringify(evento, null, 2);

  await snsClient.send(
    new PublishCommand({
      TopicArn: topicArn,
      Message: cuerpoJson,
      Subject: `QhatuyCloud - Nuevo Pedido #${pedido.id}`
    })
  );

  const s3Key = `eventos/pedido-${pedido.id}-${Date.now()}.json`;
  await s3Client.send(
    new PutObjectCommand({
      Bucket: bucketName,
      Key: s3Key,
      Body: cuerpoJson,
      ContentType: 'application/json'
    })
  );

  return { enviado: true, s3Key };
}

module.exports = { publicarEventoPedido };
