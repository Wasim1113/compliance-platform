-- Seed Regulations
insert into regulations (title, description, source, category, status, applicability_score, created_at)
values
  (
    'EU AI Act',
    'Comprehensive regulation on artificial intelligence, categorizing AI systems by risk level and imposing strict obligations on high-risk systems.',
    'EU Parliament',
    'Tech',
    'active',
    95,
    '2024-05-21'
  ),
  (
    'California Consumer Privacy Act (CCPA) Amendments',
    'New amendments regarding automated decision-making technology and consumer opt-out rights.',
    'California State Legislature',
    'Privacy',
    'active',
    80,
    '2024-06-01'
  ),
  (
    'HIPAA Privacy Rule Update Proposal',
    'Proposed changes to enhance patient privacy regarding reproductive health care information.',
    'HHS',
    'Healthcare',
    'draft',
    10,
    '2024-04-15'
  ),
  (
    'SEC Cybersecurity Disclosure Rules',
    'Requirement for public companies to disclose material cybersecurity incidents and annual cybersecurity risk management, strategy, and governance.',
    'SEC',
    'Finance',
    'active',
    45,
    '2023-12-18'
  ),
  (
    'NIST AI Risk Management Framework 1.0',
    'Voluntary guidance to improve the ability to incorporate trustworthiness considerations into the design, development, use, and evaluation of AI products, services, and systems.',
    'NIST',
    'Tech',
    'active',
    60,
    '2023-01-26'
  );

-- Seed Controls
-- Note: status mapped from 'Implemented'/'Partial'/'Missing' to 'compliant'/'in_progress'/'not_started'
insert into controls (code, title, description, status, owner, last_assessed)
values
  (
    'AC-1',
    'Access Control Policy and Procedures',
    'The organization develops, documents, and disseminates to [Assignment: organization-defined personnel or roles] an access control policy.',
    'compliant',
    'CISO',
    '2024-01-15'
  ),
  (
    'AC-2',
    'Account Management',
    'The organization identifies and selects the following types of information system accounts to support organizational missions/business functions.',
    'compliant',
    'IT Security',
    '2024-02-10'
  ),
  (
    'AI-1',
    'AI Risk Assessment',
    'Conduct regular risk assessments for all high-risk AI systems deployed within the organization.',
    'in_progress',
    'AI Ethics Committee',
    '2024-05-01'
  ),
  (
    'DP-1',
    'Data Minimization',
    'Ensure that personal data gathered is adequate, relevant, and limited to what is necessary in relation to the purposes for which they are processed.',
    'not_started',
    'DPO',
    '2023-11-20'
  );
