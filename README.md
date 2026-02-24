# OutcomesX Backend ![Version](https://img.shields.io/badge/Version-1.0.1-lightblue)
> OutcomesX backend application connects charity organisations around the globe and provide them market platform with insights to their impact around the globe.

## Description
- OutcomesX backend is written in JavaScript, using (Node.js/Express.JS/Azure Cosmos) for backend.

## Project Status
![Project Status](https://img.shields.io/badge/Status-In%20Progress-orange)

## Table of Contents
* [Technologies Used](technologies-used)
* [Code Formality Tools](#code-formality-tools)
* [Branch Statuses](#branch-statuses)
* [License](#license)
* [Pre-Requisites](#pre-requisites)
* [Setup and Installation](#setup-and-installation)
* [API Documentation](#api-documentation)
* [Features](#features)
* [Project Structure](#project-structure)
* [Data Preparation](#data-preparation)

## Technologies Used
![Javascript](https://img.shields.io/badge/Javascript-gold) ![Node.js](https://img.shields.io/badge/Node.js-%3E=14-brightgreen) ![Express.js](https://img.shields.io/badge/Express.js-4.17.1-beige)
![Azure Cosmos](https://img.shields.io/badge/Azure%20Cosmos-4.0.0-cyan) ![Redis](https://img.shields.io/badge/Redis-1.1.7-maroon)
![ESLint](https://img.shields.io/badge/ESLint-8.57.0-purple) ![Jest](https://img.shields.io/badge/Jest-24.8.0-magenta)

## Code Formality Tools
 ![Husky](https://img.shields.io/badge/Husky-9.0.11-darkblue) ![Prettier](https://img.shields.io/badge/Prettier-3.2.5-black) 
![Bcrypt](https://img.shields.io/badge/Bcrypt-5.1.1-red) ![Joi](https://img.shields.io/badge/Joi-17.12.2-pink)
![Axios](https://img.shields.io/badge/Axios-1.6.7-white) ![JSON Web Token](https://img.shields.io/badge/JWT-8.5.1-orange)

## Branch Statuses
![Stable](https://img.shields.io/badge/Stable-uat-success) ![Unstable](https://img.shields.io/badge/Unstable-dev-yellow)

## License 
 [![Licence](https://img.shields.io/github/license/Ileriayo/markdown-badges?style=for-the-badge)](./LICENSE)

## Pre-Requisites
- Install [Node.js](https://nodejs.org/en/) version >= 14.0.0

## Setup and Installation
- Clone the repository
```
git clone https://username@bitbucket.org/tkxel/outcomesx-dw.git [Enter]
```
- Install dependencies
```
cd outcomesx-dw [Enter]
`yarn` or `npm install` [Enter]
```
- Build and run the project
```
npm start
```
- Navigate to `http://localhost:3500`
## API Documentation
- _For Local:_
  Swagger Spec Endpoint : http://localhost:3500/api-docs 
  
- _For Dev/UAT/Production:_
  Swagger Spec Endpoint : https://[URL]/api-docs 

## Features
OutcomesX developed features include:

- Buyer Organization (Signup and Login)
- Buyer Verification
- Data Migrations
- Data Seeders
- Buyer Organization Onboarding
- Market Place for Buyer Organization
- Impact/Outcome Reports for Buyer Organization

## Project Structure
The folder structure of this app is shown below:

```
📦src
 ┣ 📂common
 ┃ ┣ 📜config.js
 ┃ ┣ 📜cosmos.js
 ┃ ┣ 📜keyVaultManager.js
 ┃ ┣ 📜logger.js
 ┃ ┗ 📜webPubSubManager.js
 ┣ 📂constant
 ┃ ┣ 📜constants.js
 ┃ ┣ 📜containers.js
 ┃ ┣ 📜errorMessages.js
 ┃ ┣ 📜notifications.js
 ┃ ┗ 📜successMessage.js
 ┣ 📂controller
 ┃ ┣ 📂tests
 ┃ ┃ ┣ 📜buyerOrganisationProgram.spec.js
 ┃ ┃ ┣ 📜onboarding.spec.js
 ┃ ┃ ┣ 📜order.spec.js
 ┃ ┃ ┣ 📜organisation.spec.js
 ┃ ┃ ┣ 📜portfolio.spec.js
 ┃ ┃ ┣ 📜program.spec.js
 ┃ ┃ ┣ 📜reports.spec.js
 ┃ ┃ ┗ 📜user.spec.js
 ┃ ┣ 📜buyerOrgranisationProgram.js
 ┃ ┣ 📜channelPartner.js
 ┃ ┣ 📜defaultData.js
 ┃ ┣ 📜faq.js
 ┃ ┣ 📜index.js
 ┃ ┣ 📜notification.js
 ┃ ┣ 📜onboarding.js
 ┃ ┣ 📜order.js
 ┃ ┣ 📜organisation.js
 ┃ ┣ 📜outcome.js
 ┃ ┣ 📜portfolio.js
 ┃ ┣ 📜program.js
 ┃ ┣ 📜reports.js
 ┃ ┣ 📜role.js
 ┃ ┣ 📜task.js
 ┃ ┗ 📜user.js
 ┣ 📂crons
 ┃ ┣ 📜organisation.js
 ┃ ┗ 📜program.js
 ┣ 📂dal
 ┃ ┣ 📜buyerOrganisationProgram.js
 ┃ ┣ 📜channelPartner.js
 ┃ ┣ 📜defaultData.js
 ┃ ┣ 📜notification.js
 ┃ ┣ 📜onboarding.js
 ┃ ┣ 📜order.js
 ┃ ┣ 📜organisation.js
 ┃ ┣ 📜outcome.js
 ┃ ┣ 📜portfolio.js
 ┃ ┣ 📜program.js
 ┃ ┣ 📜role.js
 ┃ ┣ 📜task.js
 ┃ ┗ 📜user.js
 ┣ 📂data
 ┃ ┣ 📂media
 ┃ ┣ 📂sheets
 ┃ ┃ ┣ 📂pdf
 ┃ ┃ ┃ ┗ 📜TermsAndConditions.pdf
 ┃ ┃ ┣ 📜beneficiary.xlsx
 ┃ ┃ ┣ 📜buyerEntityTypes.xlsx
 ┃ ┃ ┗ 📜outcomeSeederData.xlsx
 ┃ ┗ 📂text
 ┃ ┃ ┣ 📜adminUsers.js
 ┃ ┃ ┣ 📜organisationData.js
 ┃ ┃ ┣ 📜organisationFootprint.js
 ┃ ┃ ┗ 📜program.js
 ┣ 📂helper
 ┃ ┣ 📜customValidation.js
 ┃ ┣ 📜orderHelper.js
 ┃ ┗ 📜programHelper.js
 ┣ 📂middleware
 ┃ ┣ 📜auth.js
 ┃ ┣ 📜invitationValidation.js
 ┃ ┣ 📜invitationVerification.js
 ┃ ┣ 📜organisationValidation.js
 ┃ ┣ 📜orgnisationExpiration.js
 ┃ ┣ 📜req-limit.js
 ┃ ┗ 📜validation.js
 ┣ 📂migration
 ┃ ┗ 📜cosmos.js
 ┣ 📂models
 ┃ ┣ 📜buyerOrganisationProgram.js
 ┃ ┣ 📜channelPartner.js
 ┃ ┣ 📜defaultData.js
 ┃ ┣ 📜notification.js
 ┃ ┣ 📜order.js
 ┃ ┣ 📜orderPerProgram.js
 ┃ ┣ 📜organisation.js
 ┃ ┣ 📜outcome.js
 ┃ ┣ 📜portfolio.js
 ┃ ┣ 📜program.js
 ┃ ┣ 📜task.js
 ┃ ┗ 📜user.js
 ┣ 📂queries
 ┃ ┣ 📜buyerOrganisationProgram.js
 ┃ ┣ 📜notification.js
 ┃ ┣ 📜order.js
 ┃ ┣ 📜organisation.js
 ┃ ┗ 📜user.js
 ┣ 📂route
 ┃ ┣ 📂tests
 ┃ ┃ ┣ 📜buyerOrganisationProgram.spec.js
 ┃ ┃ ┣ 📜onboarding.spec.js
 ┃ ┃ ┣ 📜order.spec.js
 ┃ ┃ ┣ 📜organisation.spec.js
 ┃ ┃ ┣ 📜portfolio.spec.js
 ┃ ┃ ┣ 📜program.spec.js
 ┃ ┃ ┗ 📜user.spec.js
 ┃ ┣ 📜api.js
 ┃ ┣ 📜buyerOrganisationProgram.js
 ┃ ┣ 📜channelPartner.js
 ┃ ┣ 📜defaultData.js
 ┃ ┣ 📜faq.js
 ┃ ┣ 📜notification.js
 ┃ ┣ 📜onboarding.js
 ┃ ┣ 📜order.js
 ┃ ┣ 📜organisation.js
 ┃ ┣ 📜portfolio.js
 ┃ ┣ 📜program.js
 ┃ ┣ 📜task.js
 ┃ ┗ 📜user.js
 ┣ 📂seeder
 ┃ ┣ 📜additionalProgram.js
 ┃ ┣ 📜adminUser.js
 ┃ ┣ 📜beneficiaryInfo.js
 ┃ ┣ 📜channelPartner.js
 ┃ ┣ 📜country.js
 ┃ ┣ 📜entityTypes.js
 ┃ ┣ 📜impactAreaInfo.js
 ┃ ┣ 📜index.js
 ┃ ┣ 📜organisation.js
 ┃ ┣ 📜outcome.js
 ┃ ┣ 📜permission.js
 ┃ ┣ 📜program.js
 ┃ ┣ 📜role.js
 ┃ ┣ 📜task.js
 ┃ ┗ 📜user.js
 ┣ 📂service
 ┃ ┣ 📂tests
 ┃ ┃ ┣ 📜buyerOrganisation.spec.js
 ┃ ┃ ┣ 📜onboarding.spec.js
 ┃ ┃ ┣ 📜order.spec.js
 ┃ ┃ ┣ 📜organisation.spec.js
 ┃ ┃ ┣ 📜portfolio.spec.js
 ┃ ┃ ┣ 📜program.spec.js
 ┃ ┃ ┣ 📜reports.spec.js
 ┃ ┃ ┗ 📜user.spec.js
 ┃ ┣ 📜buyerOrganisationProgram.js
 ┃ ┣ 📜channelPartner.js
 ┃ ┣ 📜defaultData.js
 ┃ ┣ 📜faq.js
 ┃ ┣ 📜notification.js
 ┃ ┣ 📜onboarding.js
 ┃ ┣ 📜order.js
 ┃ ┣ 📜organisation.js
 ┃ ┣ 📜outcome.js
 ┃ ┣ 📜portfolio.js
 ┃ ┣ 📜program.js
 ┃ ┣ 📜reports.js
 ┃ ┣ 📜task.js
 ┃ ┗ 📜user.js
 ┣ 📂utils
 ┃ ┣ 📂test
 ┃ ┃ ┣ 📜beneficiaryPercentage.spec.js
 ┃ ┃ ┣ 📜footPrintPercentageHelper.spec.js
 ┃ ┃ ┣ 📜geographicalDistributionHelper.spec.js
 ┃ ┃ ┣ 📜OutcomeReportUtility.spec.js
 ┃ ┃ ┣ 📜producerAnnualRevenueReportUtility.spec.js
 ┃ ┃ ┗ 📜programHelper.spec.js
 ┃ ┣ 📜beneficiaryReport.js
 ┃ ┣ 📜buyerOrganizationReport.js
 ┃ ┣ 📜commonUtils.js
 ┃ ┣ 📜compressMedia.js
 ┃ ┣ 📜csvDataProcessor.js
 ┃ ┣ 📜dateUtils.js
 ┃ ┣ 📜defaultDataUtils.js
 ┃ ┣ 📜emailTemplate.js
 ┃ ┣ 📜error.js
 ┃ ┣ 📜footprintReport.js
 ┃ ┣ 📜generalFunc.js
 ┃ ┣ 📜geographicalReport.js
 ┃ ┣ 📜helper.js
 ┃ ┣ 📜invitationUtils.js
 ┃ ┣ 📜jwt.js
 ┃ ┣ 📜mathUtils.js
 ┃ ┣ 📜notificationUtils.js
 ┃ ┣ 📜orderUtility.js
 ┃ ┣ 📜organisationUtils.js
 ┃ ┣ 📜outcomeAndAnnualRevenueReport.js
 ┃ ┣ 📜oxAdminEmailUtils.js
 ┃ ┣ 📜producerEmailUtils.js
 ┃ ┣ 📜queryPrepUtils.js
 ┃ ┣ 📜response.js
 ┃ ┣ 📜sendEmail.js
 ┃ ┣ 📜sortingUtil.js
 ┃ ┗ 📜userUtils.js
 ┣ 📂validations
 ┃ ┣ 📜buyerOrganisationProgram.js
 ┃ ┣ 📜channelPartner.js
 ┃ ┣ 📜defaultData.js
 ┃ ┣ 📜notification.js
 ┃ ┣ 📜onboarding.js
 ┃ ┣ 📜order.js
 ┃ ┣ 📜organisation.js
 ┃ ┣ 📜portfolio.js
 ┃ ┣ 📜program.js
 ┃ ┣ 📜reports.js
 ┃ ┣ 📜task.js
 ┃ ┗ 📜user.js
 ┣ 📜app.js
 ┗ 📜swagger.json
```

## Data Preparation
![Migrate Icon](https://img.shields.io/badge/Migrate-%F0%9F%94%81-blue) ![Seed Icon](https://img.shields.io/badge/Seed-%E2%9C%BF-green)
Follow the below to prepare the data for application:

- Prepare Migrations for Database

```
1. Download Media Folder from Azure Blob Storage
2. Unzip the Media Folder
3. Place All Media Files at path src -> data -> media
```

- Run Migrations for Database

```
npm run migrate [Enter]
```

- Run Data Seeder

```
npm run seed [Enter]
```