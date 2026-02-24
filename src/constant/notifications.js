class Notifications {
  static DILIGENCE_EXPIRED_TITLE() {
    return `Annual KYB Requirement`;
  }

  static OUTCOMES_ARCHIVED_TITLE() {
    return `Outcomes Archived`;
  }

  static OUTCOMES_TRANSFERRED_TITLE() {
    return `Outcome(s) Transferred`;
  }

  static ORDER_CANCELLED_TITLE() {
    return `Order Cancelled`;
  }

  static ORDER_COMPLETED_TITLE() {
    return `Order Completed`;
  }

  static ORDER_INITIATED_TITLE() {
    return `Order Initiated`;
  }

  static prepareOutcomeMessages(outcomesDetail) {
    return outcomesDetail
      .map(
        ({ outcome, title, noOfOutcomes }) =>
          `${noOfOutcomes} ${outcome} outcome(s) (${title})`
      )
      .join(', ');
  }

  static prepareOutcomesTransferMessages(outcomesDetail) {
    const messages = outcomesDetail.map(
      ({ outcome, title, noOfOutcomes, outcomeProducer }) =>
        `${noOfOutcomes} ${outcome} outcome(s) (${title}) from ${outcomeProducer}`
    );

    return `${messages.join(', ')} have been transferred to your account. View more detail.`;
  }

  static DILIGENCE_EXPIRED_MESSAGE() {
    return {
      message: `Your buying is temporarily suspended. The OutcomesX Team will follow up with any questions.`,
      routeKey: 'organisation-settings',
    };
  }

  static DILIGENCE_EXPIRED_EIGHT_WEEKS_MESSAGE() {
    return {
      message: `Your organisation will undergo diligence in the next eight weeks. The OutcomesX Team will follow up with any questions.`,
      routeKey: 'organisation-settings',
    };
  }

  static OUTCOMES_TRANSFERRED_IN_MESSAGE(outcomesDetail) {
    const message =
      outcomesDetail.length === 1
        ? `${outcomesDetail[0].noOfOutcomes} ${outcomesDetail[0].outcome} outcome(s) (${outcomesDetail[0].title}) have been transferred from ${outcomesDetail[0].outcomeProducer} to your account. View more detail.`
        : `${Notifications.prepareOutcomesTransferMessages(outcomesDetail)}`;
    return {
      message,
      routeKey: 'transaction-history',
    };
  }

  static OUTCOMES_TRANSFERRED_OUT_MESSAGE(outcomesDetail) {
    const message =
      outcomesDetail.length === 1
        ? `${outcomesDetail[0].noOfOutcomes} ${outcomesDetail[0].outcome} outcome(s) (${outcomesDetail[0].title}) have been transferred out of your account. View more detail.`
        : `${Notifications.prepareOutcomeMessages(outcomesDetail)} have been transferred out of your account. View more detail.`;
    return {
      message,
      routeKey: 'transaction-history',
    };
  }

  static OUTCOMES_ARCHIVED_MESSAGE(outcomesDetail) {
    const message =
      outcomesDetail.length === 1
        ? `Your order for ${outcomesDetail[0].noOfOutcomes} ${outcomesDetail[0].outcome} outcome(s) were purchased over a year ago and have been archived.`
        : `Your order for ${Notifications.prepareOutcomeMessages(outcomesDetail)} outcome(s) were purchased over a year ago and have been archived.`;
    return {
      message,
      routeKey: 'all-outcomes',
    };
  }

  static ORDER_INITIATED_MESSAGE(outcomesDetail) {
    const message =
      outcomesDetail.length === 1
        ? `Your order for ${outcomesDetail[0].noOfOutcomes} ${outcomesDetail[0].outcome} outcome(s) (${outcomesDetail[0].title}) has been processed. View more detail.`
        : `Your order for ${Notifications.prepareOutcomeMessages(outcomesDetail)} has been processed. View more detail.`;
    return {
      message,
      routeKey: 'transaction-history',
    };
  }

  static ORDER_COMPLETED_MESSAGE(outcomesDetail) {
    const message =
      outcomesDetail.length === 1
        ? `Your order for ${outcomesDetail[0].noOfOutcomes} ${outcomesDetail[0].outcome} outcome(s) (${outcomesDetail[0].title}) has been completed. View more detail.`
        : `Your order for ${Notifications.prepareOutcomeMessages(outcomesDetail)} has been completed. View more detail.`;
    return {
      message,
      routeKey: 'transaction-history',
    };
  }

  static ORDER_CANCELLED_MESSAGE(outcomesDetail) {
    const message =
      outcomesDetail.length === 1
        ? `Your order for ${outcomesDetail[0].noOfOutcomes} ${outcomesDetail[0].outcome} outcome(s) (${outcomesDetail[0].title}) has been cancelled. View more detail.`
        : `Your order for ${Notifications.prepareOutcomeMessages(outcomesDetail)} has been cancelled. View more detail.`;
    return {
      message,
      routeKey: 'transaction-history',
    };
  }
}

module.exports = Notifications;
