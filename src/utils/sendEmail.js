const { EmailClient } = require('@azure/communication-email');
const logger = require('../common/logger');
const {
  COMMUNICATION_SERVICES_STRING,
  EMAIL_SENDER,
} = require('../constant/constants');
const { getSecretFromKeyVault } = require('../common/keyVaultManager');

const POLLER_WAIT_TIME = 10;
class EmailService {
  static async sendEmail(email, subject, html) {
    const connectionString = await getSecretFromKeyVault(
      COMMUNICATION_SERVICES_STRING
    );
    const emailClient = new EmailClient(connectionString);

    const emailSender = await getSecretFromKeyVault(EMAIL_SENDER);
    const message = {
      senderAddress: emailSender,
      content: {
        subject,
        html,
      },
      recipients: {
        to: [
          {
            address: email,
          },
        ],
      },
    };

    const poller = await emailClient.beginSend(message);

    if (!poller.getOperationState().isStarted) {
      logger.log('Poller was not started.');
    }
    await this.pollUntilDone(poller);

    if (poller.getResult().status === 'Succeeded') {
      return;
    }
    logger.log('Error while sending email: ', poller.getResult().error);
  }

  static async pollUntilDone(poller, timeElapsed = 0) {
    if (!poller.isDone()) {
      poller.poll();
      await new Promise((resolve) => {
        setTimeout(resolve, POLLER_WAIT_TIME * 1000);
      });
      timeElapsed += 10;
      if (timeElapsed > 18 * POLLER_WAIT_TIME) {
        return;
      }
      await this.pollUntilDone(poller, timeElapsed);
    }
  }
}

module.exports = EmailService;
