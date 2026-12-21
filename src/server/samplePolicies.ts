export interface SamplePolicy {
  id: string;
  serviceName: string;
  documentType: string;
  tagline: string;
  expectedGrade: 'A' | 'C' | 'D' | 'F';
  text: string;
}

export const SAMPLE_POLICIES: SamplePolicy[] = [
  {
    id: 'predatory-stream',
    serviceName: 'ApexStream Unlimited',
    documentType: 'Terms of Use & Subscription Agreement',
    tagline: 'High-risk streaming service with binding arbitration, class-action waiver, and covert renewal',
    expectedGrade: 'F',
    text: `APEXSTREAM UNLIMITED SUBSCRIPTION TERMS OF USE
Effective Date: November 2026

PLEASE READ THESE TERMS CAREFULLY. SECTION 14 CONTAINS A MANDATORY ARBITRATION PROVISION AND CLASS ACTION WAIVER THAT AFFECT YOUR LEGAL RIGHTS.

1. Acceptance of Agreement
By clicking "Create Account", "Start Free Trial", or accessing ApexStream Unlimited, you explicitly agree to these Terms. If you do not agree, do not use the service.

2. Automatic Renewal and Covert Billing
Your subscription will automatically renew at the then-current non-promotional standard rate of $39.99/month at the conclusion of any promotional trial period without prior notification. We will bill the payment method provided. You must cancel at least 72 hours before the billing cycle begins to prevent renewal. No refunds will be provided for partial months.

3. License to User Content and Data Monetization
By submitting or streaming through our services, you grant ApexStream a perpetual, irrevocable, worldwide, royalty-free, transferable license to reproduce, commercialize, modify, and distribute your content and viewing activity. We reserve the full commercial right to sell, license, and transfer your personal viewing telemetry, search queries, device identifiers, and household IP address to third-party marketing partners and commercial data brokers.

4. Unilateral Modifications
ApexStream reserves the exclusive right to alter, update, or discontinue any feature, price, or clause in these Terms at any time without individual notice. Your continued access after modifications are posted online constitutes your non-negotiable consent to all revised obligations.

5. Complete Disclaimer of Warranties and Liability Limitation
TO THE FULLEST EXTENT PERMISSIBLE BY LAW, APEXSTREAM DISCLAIMS ALL WARRANTIES, EXPRESS OR IMPLIED. UNDER NO CIRCUMSTANCES SHALL APEXSTREAM'S TOTAL AGGREGATE LIABILITY FOR ANY CLAIM ARISING OUT OF OR RELATING TO THIS SERVICE EXCEED THE SUM OF $10.00 OR THE AMOUNT YOU PAID IN THE PRECEDING MONTH.

14. Mandatory Binding Individual Arbitration
YOU AGREE THAT ALL DISPUTES BETWEEN YOU AND APEXSTREAM MUST BE RESOLVED EXCLUSIVELY BY BINDING, INDIVIDUAL ARBITRATION ADMINISTERED BY THE AMERICAN ARBITRATION ASSOCIATION. YOU EXPRESSLY WAIVE ANY CONSTITUTIONAL RIGHT TO A JURY TRIAL IN A COURT OF LAW.

14.2. Class Action Waiver
YOU AND APEXSTREAM AGREE THAT CLAIMS MAY ONLY BE BROUGHT IN AN INDIVIDUAL CAPACITY AND NOT AS A PLAINTIFF OR CLASS MEMBER IN ANY PURPORTED CLASS, COLLECTIVE, OR REPRESENTATIVE PROCEEDING. THE ARBITRATOR MAY NOT CONSOLIDATE CLAIMS OF MORE THAN ONE INDIVIDUAL.`
  },
  {
    id: 'social-network',
    serviceName: 'PulseNet Social',
    documentType: 'End User Terms & Privacy Fine Print',
    tagline: 'Social network with biometric facial scanning, unlimited ad retargeting, and perpetual AI training license',
    expectedGrade: 'D',
    text: `PULSENET SOCIAL PLATFORM TERMS & PRIVACY POLICY

1. User Grant of Content License
You retain ownership of the photos, text, and videos you publish. However, you grant PulseNet a worldwide, perpetual, irrevocable, sublicensable, royalty-free license to use, display, reproduce, and train automated machine learning and generative artificial intelligence models on any media you submit or broadcast.

2. Biometric and Location Data Harvesting
PulseNet collects precise geolocation data at 5-meter resolution even when the application is minimized. We process facial biometric geometry from uploaded photos and videos to generate automated visual tags and commercial sentiment profiles. We may share anonymized biometric vector representations with advertising networks.

3. Data Sharing with Commercial Entities
We share personal profile information, including contact details, browsing history, and behavioral interactions, with parent companies, subsidiaries, and trusted affiliate brands for targeted behavioral advertising and cross-platform retargeting.

4. Arbitration and Legal Limitations
Disputes arising from your use of PulseNet shall be resolved exclusively through confidential binding arbitration in New Castle County, Delaware. You forfeit any right to pursue group or class-action litigation against PulseNet.

5. Termination and Data Retention
We reserve the right to suspend accounts at our discretion without prior explanation. Even upon account deletion, PulseNet retains anonymized logs, training datasets, and telemetry records indefinitely in archival servers.`
  },
  {
    id: 'privacy-first',
    serviceName: 'OpenTrust Cloud',
    documentType: 'Privacy-First Terms of Service',
    tagline: 'Gold standard ethical policy with zero data selling, no forced arbitration, and 1-click deletion',
    expectedGrade: 'A',
    text: `OPENTRUST CLOUD TERMS OF SERVICE & PRIVACY COMMITMENT
Version 3.2 - Transparent Consumer Edition

Our guiding principle is simple: your data belongs exclusively to you. We build software to serve you, not to commodify your attention or sell your digital footprint.

1. Absolute Zero-Selling Guarantee
OpenTrust does not sell, lease, rent, trade, or monetize personal information. We never partner with data brokers, ad networks, or third-party behavioral trackers. Any analytics collected are strictly aggregated, anonymized, and self-hosted with no cookies or persistent identifiers.

2. Complete User Ownership of Content
You retain 100% intellectual property ownership over everything you create, store, or transmit through OpenTrust. We claim no license other than the technical minimum required to host and deliver your encrypted files back to you. We do not use your content to train machine learning models.

3. Transparent Pricing & No Surprise Renewals
All subscription terms clearly specify billing frequency. We send an explicit reminder notification email 7 days prior to any recurring charge. You can cancel with a single click in your settings without retention screens or telephone calls.

4. Preservation of Constitutional Court Rights (No Forced Arbitration)
We do not force our users into mandatory binding arbitration or strip away class-action rights. Any unresolved legal disputes may be brought before standard local courts of competent jurisdiction.

5. Comprehensive Data Export and Deletion
You may export all your data in open JSON or CSV formats at any time. When you click "Delete Account", your data is permanently shredded from all production systems and active backups within 72 hours, with a signed cryptographic certificate of deletion provided upon request.`
  },
  {
    id: 'fitness-tracker',
    serviceName: 'AuraPulse Smart Health',
    documentType: 'Health App Terms & Sensor Agreement',
    tagline: 'Wearable health app with health data sharing caveats and 30-day arbitration opt-out',
    expectedGrade: 'C',
    text: `AURAPULSE SMART HEALTH WEARABLE TERMS OF SERVICE

1. Overview and Health Disclaimer
AuraPulse provides sleep, heart rate, and physiological tracking. AuraPulse is not a licensed medical diagnostic device and does not substitute for clinical emergency care.

2. Health Data Processing and Anonymized Aggregation
AuraPulse collects continuous optical photoplethysmography (PPG) readings, accelerometer data, body temperature, and GPS routes. We may de-identify and aggregate sensor records for medical research collaborations and pharmaceutical analytics. We do not sell raw identifiable health metrics directly to health insurers without your express opt-in consent.

3. Subscription Billing and Auto-Renewal
AuraPulse Premium is billed annually at $89.99. You will receive an automated email notice 14 days before your annual renewal date detailing upcoming charges. You may toggle automatic renewal off at any point in account settings.

4. Dispute Resolution and 30-Day Opt-Out Mechanism
All disputes shall be referred to individual arbitration under the AAA Commercial Rules. However, you have the right to OPT OUT of this arbitration agreement by sending a written notice to optout@aurapulse.health within 30 days of first activating your wearable. If you timely opt out, disputes will be adjudicated in standard civil courts.

5. Service Availability and Limitation of Damages
AuraPulse makes commercially reasonable efforts to ensure uptime. Damages for any malfunction or delayed notification shall be limited to the fee paid by the user over the preceding 6 months.`
  }
];
