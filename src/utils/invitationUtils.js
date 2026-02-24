const {
  userInvitationEmailTemplate,
  orgApprovalEmailTemplate,
  orgRejectionEmailTemplate,
  buyerOrgOnboardingEmailTemplate,
  buyerTransactionInitiationEmailTemplate,
  buyerTransactionCancellationEmailTemplate,
  orgDisableEmailTemplate,
  buyerTransactionSettledEmailTemplate,
  buyerOrgDiligenceExpireEmailTemplate,
  orgDiligenceExpireEightWeeksEmailTemplate,
  outcomesArchivedEmailTemplate,
  outcomesTransferredInAccountEmailTemplate,
  outcomesTransferredOutOfYourAccountEmailTemplate,
  producerInvitationEmailTemplate,
} = require('./emailTemplate');
const { getSecretFromKeyVault } = require('../common/keyVaultManager');
const UserService = require('../service/user');
const EmailService = require('./sendEmail');
const {
  INVITATION_SUBJECT,
  BASE_URL,
  STORAGE_CONTAINER_NAME,
  OUTCOMESX_ORG,
  FRONT_END_URL,
  ORGANISATION_APPROVAL_SUBJECT,
  ORGANISATION_REJECTION_SUBJECT,
  ORGANISATION_ONBOARDING_SUBJECT,
  TRANSACTION_INITIATION,
  TRANSACTION_CANCELLATION,
  ORGANISATION_DISABLE_SUBJECT,
  TRANSACTION_SETTLED,
  DILIGENCE_EXPIRED,
  DILIGENCE_EXPIRED_EIGHT_WEEKS,
  OUTCOMES_ARCHIVED,
  OUTCOMES_TRANSFERRED_IN_ACCOUNT,
  OUTCOMES_TRANSFERRED_OUT_OF_ACCOUNT,
  INVITED,
  OUTCOMESX_SUB_DOMAIN,
  SELLER_USER_TYPE,
} = require('../constant/constants');

const { generateTokenInHourTime } = require('./jwt');

class InvitationUtils {
  static compileUniqueInvitees(invitees) {
    return [...new Set(invitees)];
  }

  static compileOrganisationInvitees(orgUsers) {
    return [...new Set(orgUsers.map((user) => user.email))];
  }

  static compileSubDomain(origin) {
    if (origin.includes('-')) {
      return origin.split('-')[0].replace('https://', '');
    }
    return origin.split('.')[0].replace('https://', '');
  }

  static async getInvitationUrl() {
    return `${await getSecretFromKeyVault(FRONT_END_URL)}/verify-invitation`;
  }

  static async getDomainAndSubDomain(req) {
    const reqOrigin = req.get('origin') || req.get('host');
    const origin = reqOrigin.replace('https://', '');
    const subDomain = InvitationUtils.compileSubDomain(origin);
    const domain = null;
    const baseUrl = await getSecretFromKeyVault(BASE_URL);
    const storageConName = await getSecretFromKeyVault(STORAGE_CONTAINER_NAME);
    return {
      domain,
      subDomain,
      baseUrl,
      storageConName,
      origin,
    };
  }

  static async sendInvitationViaEmail(
    inviteeEmail,
    url,
    // senderEmail,
    // title,
    baseUrl,
    storageConName,
    domain,
    subDomain
    // inviteeRole
  ) {
    await EmailService.sendEmail(
      inviteeEmail,
      INVITATION_SUBJECT,
      userInvitationEmailTemplate(
        url,
        baseUrl,
        storageConName,
        inviteeEmail,
        domain,
        subDomain
      )
    );
    return true;
  }

  static async sendInvitationToProducerViaEmail(
    inviteeEmail,
    url,
    baseUrl,
    storageConName,
    domain,
    subDomain
  ) {
    await EmailService.sendEmail(
      inviteeEmail,
      INVITATION_SUBJECT,
      producerInvitationEmailTemplate(
        url,
        baseUrl,
        storageConName,
        inviteeEmail,
        domain,
        subDomain
      )
    );
    return true;
  }

  static async getDomainAndSubDomainForCronJobs(url) {
    const origin = url.replace('https://', '');
    const subDomain = InvitationUtils.compileSubDomain(origin);
    const domain = null;
    const baseUrl = await getSecretFromKeyVault(BASE_URL);
    const storageConName = await getSecretFromKeyVault(STORAGE_CONTAINER_NAME);
    return {
      domain,
      subDomain,
      baseUrl,
      storageConName,
      origin,
    };
  }

  static async getCPDomainAndSubDomain(channelPartner) {
    const subDomain = InvitationUtils.compileSubDomain(channelPartner.url);
    const domain = null;
    const baseUrl = await getSecretFromKeyVault(BASE_URL);
    const storageConName = await getSecretFromKeyVault(STORAGE_CONTAINER_NAME);
    return {
      domain,
      subDomain,
      baseUrl,
      storageConName,
    };
  }

  static async prepareOxAdminAndSellerInviteesData(req) {
    /* eslint-disable camelcase */
    req.body.invitees = InvitationUtils.compileUniqueInvitees(
      req.body.invitees
    );
    const invitees = req.body.invitees.map((invitee) => ({
      invited_by: {
        id: req.headers?.loggedUser?.id,
        role: req.headers?.loggedUser?.role,
      },
      role: req.body.inviteeRole,
      email: invitee,
      organisation: req.body?.organisation
        ? { ...req.body.organisation, is_deleted: false }
        : {
            id: '00000000-0000-0000-0000-000000000000',
            title: OUTCOMESX_ORG,
            is_deleted: false,
          },
      created_at: new Date(),
      is_verified: false,
      is_deleted: false,
      status: INVITED,
      terms_accepted: req.body.inviteeRole === 'oxAdmin',
    }));
    return invitees;
    /* eslint-enable camelcase */
  }

  static async prepareAndSendInvitationsToOxAdminAndSeller(
    invitedByEmail,
    invitedById,
    invitedByRole,
    invitees,
    baseUrl,
    storageConName,
    domain,
    subDomain,
    organisation,
    inviteeRole,
    origin
  ) {
    await Promise.all(
      invitees.map(async (invitee) => {
        const verificationToken = await generateTokenInHourTime(
          {
            invitedById,
            invitedByRole,
            inviteeRole,
            inviteeEmail: invitee.email,
          },
          '100y'
        );
        const verificationUrl = await InvitationUtils.getInvitationUrl();
        const inviteUrl = `${verificationUrl}?token=${verificationToken}&role=${inviteeRole}&navigateUrl=${origin}`;
        if (inviteeRole === SELLER_USER_TYPE) {
          InvitationUtils.sendInvitationToProducerViaEmail(
            invitee.email,
            inviteUrl,
            baseUrl,
            storageConName,
            domain,
            OUTCOMESX_SUB_DOMAIN
          );
        } else {
          InvitationUtils.sendInvitationViaEmail(
            invitee.email,
            inviteUrl,
            // invitedByEmail,
            // organisation,
            baseUrl,
            storageConName,
            domain,
            // constant for now, will be updated later, once outcomesx domain is maped.
            OUTCOMESX_SUB_DOMAIN
            // inviteeRole === 'oxAdmin' ? 'OX Admin' : 'Seller'
          );
        }
      })
    );
  }

  static async processOxAdminAndSellerInvitation(req, domainAndSubDomain) {
    const invitees =
      await InvitationUtils.prepareOxAdminAndSellerInviteesData(req);
    await InvitationUtils.prepareAndSendInvitationsToOxAdminAndSeller(
      req.headers?.loggedUser?.email,
      req.headers?.loggedUser?.id,
      req.headers?.loggedUser?.role,
      invitees,
      domainAndSubDomain.baseUrl,
      domainAndSubDomain.storageConName,
      domainAndSubDomain.domain,
      domainAndSubDomain.subDomain,
      req.body?.organisation?.title || OUTCOMESX_ORG,
      req.body.inviteeRole,
      domainAndSubDomain.origin
    );
    return { invitees };
  }

  static async prepareAndSendInvitationsToCPAdminAndBuyer(
    invitedByEmail,
    invitedById,
    invitedByRole,
    invitees,
    baseUrl,
    storageConName,
    domain,
    subDomain,
    organisation,
    inviteeRole,
    origin
  ) {
    await Promise.all(
      invitees.map(async (invitee) => {
        const verificationToken = await generateTokenInHourTime(
          {
            invitedById,
            invitedByRole,
            inviteeRole,
            inviteeEmail: invitee.email,
          },
          '100y'
        );
        const verificationUrl = await InvitationUtils.getInvitationUrl();
        const inviteUrl = `${verificationUrl}?token=${verificationToken}&role=${inviteeRole}&navigateUrl=${origin}`;
        InvitationUtils.sendInvitationViaEmail(
          invitee.email,
          inviteUrl,
          // invitedByEmail,
          //  organisation,
          baseUrl,
          storageConName,
          domain,
          subDomain
          // inviteeRole === 'buyer' ? 'Buyer' : 'ChannelPartner Admin'
        );
      })
    );
  }

  static async prepareCPAdminAndBuyerInviteesData(req) {
    req.body.invitees = InvitationUtils.compileUniqueInvitees(
      req.body.invitees
    );
    /* eslint-disable camelcase */
    const invitees = req.body.invitees.map((invitee) => ({
      invited_by: {
        id: req.headers?.loggedUser?.id,
        role: req.headers?.loggedUser?.role,
      },
      role: req.body.inviteeRole,
      email: invitee,
      organisation: { ...req.body?.organisation, is_deleted: false },
      channel_partner: req.body.channelPartner,
      created_at: new Date(),
      is_verified: false,
      is_deleted: false,
      status: INVITED,
      terms_accepted: false,
    }));
    return invitees;
    /* eslint-enable camelcase */
  }

  static async processCPAdminAndBuyerInvitation(req, domainAndSubDomain) {
    const invitees =
      await InvitationUtils.prepareCPAdminAndBuyerInviteesData(req);
    await InvitationUtils.prepareAndSendInvitationsToCPAdminAndBuyer(
      req.headers?.loggedUser?.email,
      req.headers?.loggedUser?.id,
      req.headers?.loggedUser?.role,
      invitees,
      domainAndSubDomain.baseUrl,
      domainAndSubDomain.storageConName,
      domainAndSubDomain.domain,
      domainAndSubDomain.subDomain,
      req.body?.organisation?.title || req.body.channelPartner?.name,
      req.body.inviteeRole,
      domainAndSubDomain.originx
    );
    return { invitees };
  }

  static async sendInviteToOxAdminAndSeller(req) {
    const domainAndSubDomain = await InvitationUtils.getDomainAndSubDomain(req);
    const { invitees } =
      await InvitationUtils.processOxAdminAndSellerInvitation(
        req,
        domainAndSubDomain
      );
    await UserService.inviteUsers(invitees);
    return true;
  }

  static async sendInviteToCPAdminAndBuyer(req) {
    let domainAndSubDomain;
    if (req.headers?.loggedUser.role === 'oxAdmin') {
      domainAndSubDomain = await InvitationUtils.getCPDomainAndSubDomain(
        req.body.channelPartner
      );
    } else {
      domainAndSubDomain = await InvitationUtils.getDomainAndSubDomain(req);
    }
    const { invitees } = await InvitationUtils.processCPAdminAndBuyerInvitation(
      req,
      domainAndSubDomain
    );
    await UserService.inviteUsers(invitees);
    return true;
  }

  static sendOrganisationApprovalEmail(invitees, req, title) {
    return new Promise((resolve, reject) => {
      InvitationUtils.getDomainAndSubDomain(req)
        .then(async (domainAndSubDomain) => {
          const loginUrl = `${await getSecretFromKeyVault(FRONT_END_URL)}/login`;
          const emailPromises = invitees.map(async (inviteeEmail) =>
            EmailService.sendEmail(
              inviteeEmail,
              ORGANISATION_APPROVAL_SUBJECT,
              orgApprovalEmailTemplate(
                loginUrl,
                title,
                domainAndSubDomain.baseUrl,
                domainAndSubDomain.storageConName,
                inviteeEmail,
                domainAndSubDomain.domain,
                domainAndSubDomain.subDomain
              )
            )
          );
          await Promise.all(emailPromises);
          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  static sendOrganisationRejectionEmail(invitees, req) {
    return new Promise((resolve, reject) => {
      InvitationUtils.getDomainAndSubDomain(req)
        .then(async (domainAndSubDomain) => {
          try {
            const emailPromises = invitees.map(async (inviteeEmail) =>
              EmailService.sendEmail(
                inviteeEmail,
                ORGANISATION_REJECTION_SUBJECT,
                orgRejectionEmailTemplate(
                  '',
                  domainAndSubDomain.baseUrl,
                  domainAndSubDomain.storageConName,
                  inviteeEmail,
                  domainAndSubDomain.domain,
                  domainAndSubDomain.subDomain
                )
              )
            );
            await Promise.all(emailPromises);
            resolve();
          } catch (error) {
            reject(error);
          }
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  static sendBuyerOrgOnboardingEmail(inviteeEmail, req) {
    return new Promise((resolve, reject) => {
      InvitationUtils.getDomainAndSubDomain(req)
        .then(async (domainAndSubDomain) => {
          const inviteeRole = 'buyer';
          const verificationToken = await generateTokenInHourTime(
            {
              invitedById: req.headers.loggedUser.id,
              invitedByRole: req.headers.loggedUser.role,
              inviteeRole,
              inviteeEmail,
            },
            '100y'
          );
          const verificationUrl = await InvitationUtils.getInvitationUrl();
          const inviteUrl = `${verificationUrl}?token=${verificationToken}&role=${inviteeRole}&navigateUrl=${domainAndSubDomain.origin}`;
          EmailService.sendEmail(
            inviteeEmail,
            ORGANISATION_ONBOARDING_SUBJECT,
            buyerOrgOnboardingEmailTemplate(
              req.body.organisationName,
              inviteUrl,
              domainAndSubDomain.baseUrl,
              domainAndSubDomain.storageConName,
              inviteeEmail,
              domainAndSubDomain.domain,
              domainAndSubDomain.subDomain
            )
          );
          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  static buyerTransactionInitiationEmail(buyerEmail, req) {
    return new Promise((resolve, reject) => {
      InvitationUtils.getDomainAndSubDomain(req)
        .then((domainAndSubDomain) => {
          const emailContent = buyerTransactionInitiationEmailTemplate(
            '',
            domainAndSubDomain.baseUrl,
            domainAndSubDomain.storageConName,
            buyerEmail,
            domainAndSubDomain.domain,
            domainAndSubDomain.subDomain
          );
          EmailService.sendEmail(
            buyerEmail,
            TRANSACTION_INITIATION,
            emailContent
          );
          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  static buyerTransactionCancellationEmail(buyerEmail, req) {
    return new Promise((resolve, reject) => {
      InvitationUtils.getDomainAndSubDomain(req)
        .then(async (domainAndSubDomain) => {
          const url = await getSecretFromKeyVault(FRONT_END_URL);
          const transactionHistoryLink = `${url}/transaction-history`;
          const emailContent = buyerTransactionCancellationEmailTemplate(
            transactionHistoryLink,
            domainAndSubDomain.baseUrl,
            domainAndSubDomain.storageConName,
            buyerEmail,
            domainAndSubDomain.domain,
            domainAndSubDomain.subDomain
          );
          return EmailService.sendEmail(
            buyerEmail,
            TRANSACTION_CANCELLATION,
            emailContent
          );
        })
        .then(() => {
          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  static sendOrganisationDisableEmail(users, req, title) {
    return new Promise((resolve, reject) => {
      InvitationUtils.getDomainAndSubDomain(req)
        .then(async (domainAndSubDomain) => {
          try {
            const emailPromises = users.map(async (email) =>
              EmailService.sendEmail(
                email,
                `${title} ${ORGANISATION_DISABLE_SUBJECT}`,
                orgDisableEmailTemplate(
                  '',
                  title,
                  domainAndSubDomain.baseUrl,
                  domainAndSubDomain.storageConName,
                  email,
                  domainAndSubDomain.domain,
                  domainAndSubDomain.subDomain
                )
              )
            );
            await Promise.all(emailPromises);
            resolve();
          } catch (error) {
            reject(error);
          }
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  static buyerTransactionSettledEmail(
    req,
    program,
    buyerEmail,
    organisationTitle
  ) {
    return new Promise((resolve, reject) => {
      InvitationUtils.getDomainAndSubDomain(req)
        .then(async (domainAndSubDomain) => {
          const url = await getSecretFromKeyVault(FRONT_END_URL);
          const transactionHistoryLink = `${url}/transaction-history`;
          const emailContent = buyerTransactionSettledEmailTemplate(
            transactionHistoryLink,
            organisationTitle,
            domainAndSubDomain.baseUrl,
            domainAndSubDomain.storageConName,
            buyerEmail,
            domainAndSubDomain.domain,
            domainAndSubDomain.subDomain,
            program
          );
          return EmailService.sendEmail(
            buyerEmail,
            TRANSACTION_SETTLED,
            emailContent
          );
        })
        .then(() => {
          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  static buyerOrgDiligenceExpireEmail(orgUsers, url) {
    return new Promise((resolve, reject) => {
      InvitationUtils.getDomainAndSubDomainForCronJobs(url)
        .then((domainAndSubDomain) => {
          const emailPromises = orgUsers.map((email) =>
            EmailService.sendEmail(
              email,
              DILIGENCE_EXPIRED,
              buyerOrgDiligenceExpireEmailTemplate(
                '',
                domainAndSubDomain.baseUrl,
                domainAndSubDomain.storageConName,
                email,
                domainAndSubDomain.domain,
                domainAndSubDomain.subDomain
              )
            )
          );
          return Promise.all(emailPromises);
        })
        .then(() => resolve())
        .catch((error) => reject(error));
    });
  }

  static orgDiligenceExpireEightWeeksEmail(admins, url) {
    return new Promise((resolve, reject) => {
      InvitationUtils.getDomainAndSubDomainForCronJobs(url)
        .then((domainAndSubDomain) => {
          const emailPromises = admins.map((email) =>
            EmailService.sendEmail(
              email,
              DILIGENCE_EXPIRED_EIGHT_WEEKS,
              orgDiligenceExpireEightWeeksEmailTemplate(
                '',
                domainAndSubDomain.baseUrl,
                domainAndSubDomain.storageConName,
                email,
                domainAndSubDomain.domain,
                domainAndSubDomain.subDomain
              )
            )
          );
          return Promise.all(emailPromises);
        })
        .then(() => resolve())
        .catch((error) => reject(error));
    });
  }

  static outcomesArchivedEmail(buyerEmail, req, programs) {
    return new Promise((resolve, reject) => {
      InvitationUtils.getDomainAndSubDomain(req)
        .then(async (domainAndSubDomain) => {
          try {
            const allOutcomesLink = `${await getSecretFromKeyVault(FRONT_END_URL)}/transaction-history`;
            await EmailService.sendEmail(
              buyerEmail,
              OUTCOMES_ARCHIVED,
              outcomesArchivedEmailTemplate(
                allOutcomesLink,
                domainAndSubDomain.baseUrl,
                domainAndSubDomain.storageConName,
                buyerEmail,
                domainAndSubDomain.domain,
                domainAndSubDomain.subDomain,
                programs
              )
            );
            resolve();
          } catch (error) {
            reject(error);
          }
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  static outcomesTransferredInAccountEmails(buyerEmails, url, programs) {
    return new Promise((resolve, reject) => {
      InvitationUtils.getDomainAndSubDomainForCronJobs(url)
        .then(async (domainAndSubDomain) => {
          try {
            const transactionHistoryLink = `${await getSecretFromKeyVault(FRONT_END_URL)}/transaction-history`;

            const emailPromises = buyerEmails.map((buyerEmail) =>
              EmailService.sendEmail(
                buyerEmail,
                OUTCOMES_TRANSFERRED_IN_ACCOUNT,
                outcomesTransferredInAccountEmailTemplate(
                  transactionHistoryLink,
                  domainAndSubDomain.baseUrl,
                  domainAndSubDomain.storageConName,
                  buyerEmail,
                  domainAndSubDomain.domain,
                  domainAndSubDomain.subDomain,
                  programs
                )
              )
            );

            await Promise.all(emailPromises);
            resolve();
          } catch (error) {
            reject(error);
          }
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  static outcomesTransferredOutOfAccountEmails(buyerEmails, url, programs) {
    return new Promise((resolve, reject) => {
      InvitationUtils.getDomainAndSubDomainForCronJobs(url)
        .then(async (domainAndSubDomain) => {
          try {
            const transactionHistoryLink = `${await getSecretFromKeyVault(FRONT_END_URL)}/transaction-history`;
            const emailPromises = buyerEmails.map((buyerEmail) =>
              EmailService.sendEmail(
                buyerEmail,
                OUTCOMES_TRANSFERRED_OUT_OF_ACCOUNT,
                outcomesTransferredOutOfYourAccountEmailTemplate(
                  transactionHistoryLink,
                  domainAndSubDomain.baseUrl,
                  domainAndSubDomain.storageConName,
                  buyerEmail,
                  domainAndSubDomain.domain,
                  domainAndSubDomain.subDomain,
                  programs
                )
              )
            );

            await Promise.all(emailPromises);
            resolve();
          } catch (error) {
            reject(error);
          }
        })
        .catch((error) => {
          reject(error);
        });
    });
  }
}

module.exports = InvitationUtils;
