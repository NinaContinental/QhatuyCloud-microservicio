const app = require('./app');
const { iniciarConsumidorSQS } = require('./sqsConsumer');

const PORT = process.env.PORT || 3005;

app.listo
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Servicio notificaciones escuchando en puerto ${PORT}`);
      iniciarConsumidorSQS();
    });
  })
  .catch((err) => {
    console.error('Error al iniciar notificaciones:', err);
    process.exit(1);
  });
