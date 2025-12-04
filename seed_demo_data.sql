-- Clear existing demo data (optional, but good for idempotency if we had a way to identify it)
-- For now, we'll just insert new ones.

-- Insert Controls
INSERT INTO controls (code, title, description, status, type, owner, last_assessed) VALUES
('AC-01', 'Multi-Factor Authentication (MFA)', 'Enforce MFA for all users accessing the production environment and critical systems.', 'passing', 'technical', 'Identity Team', NOW() - INTERVAL '2 hours'),
('AC-02', 'Least Privilege Access', 'Access rights are granted based on the principle of least privilege and reviewed quarterly.', 'compliant', 'administrative', 'Security Ops', NOW() - INTERVAL '5 days'),
('ENC-01', 'Data Encryption at Rest', 'All sensitive customer data must be encrypted at rest using AES-256.', 'passing', 'technical', 'Platform Eng', NOW() - INTERVAL '1 hour'),
('ENC-02', 'Data Encryption in Transit', 'All data in transit must use TLS 1.2 or higher.', 'passing', 'technical', 'Platform Eng', NOW() - INTERVAL '1 hour'),
('AI-01', 'Human Oversight of High-Risk AI', 'High-risk AI systems must have a "human-in-the-loop" capability for intervention.', 'in_progress', 'technical', 'AI Safety Team', NOW() - INTERVAL '2 days'),
('AI-02', 'AI Bias Testing', 'Regular testing for bias in model outputs against protected groups.', 'failing', 'technical', 'Data Science', NOW() - INTERVAL '1 day'),
('IR-01', 'Incident Response Plan', 'Maintain and test an incident response plan annually.', 'compliant', 'administrative', 'CISO', NOW() - INTERVAL '3 months'),
('PHY-01', 'Data Center Physical Security', 'Ensure physical access controls (biometrics, guards) for data centers.', 'compliant', 'physical', 'Facilities', NOW() - INTERVAL '1 month'),
('VEN-01', 'Vendor Risk Assessment', 'All third-party vendors must undergo a security risk assessment before onboarding.', 'manual', 'administrative', 'GRC Team', NOW() - INTERVAL '1 week'),
('LOG-01', 'Centralized Logging', 'Aggregate logs from all production systems to a central SIEM.', 'passing', 'technical', 'SRE Team', NOW() - INTERVAL '10 minutes')
ON CONFLICT (code) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  status = EXCLUDED.status,
  type = EXCLUDED.type,
  owner = EXCLUDED.owner,
  last_assessed = EXCLUDED.last_assessed;

-- Insert Mappings (We need to look up IDs, but for a raw SQL script without variables, we might need to be clever or just assume the user runs this after clearing. 
-- To make it robust, we'll use subqueries to find the IDs.)

-- Map AC-01 (MFA) to GDPR and SOC2 (Assuming we have regulations, if not we insert placeholders)
-- First, let's ensure we have the regulations
-- Insert Regulations if they don't exist
INSERT INTO regulations (title, description, source, category, status)
SELECT 'General Data Protection Regulation (GDPR)', 'EU regulation on data protection and privacy.', 'EU Parliament', 'Privacy', 'active'
WHERE NOT EXISTS (SELECT 1 FROM regulations WHERE title = 'General Data Protection Regulation (GDPR)');

INSERT INTO regulations (title, description, source, category, status)
SELECT 'SOC 2 Type II', 'Service Organization Control 2.', 'AICPA', 'Security', 'active'
WHERE NOT EXISTS (SELECT 1 FROM regulations WHERE title = 'SOC 2 Type II');

-- Mapping: MFA -> GDPR Art 32
INSERT INTO control_mappings (control_id, regulation_id, justification)
SELECT c.id, r.id, 'MFA is a key measure for ensuring security of processing (Art. 32).'
FROM controls c, regulations r
WHERE c.code = 'AC-01' AND r.title LIKE '%GDPR%'
ON CONFLICT (control_id, regulation_id) DO NOTHING;

-- Mapping: Encryption -> GDPR Art 32
INSERT INTO control_mappings (control_id, regulation_id, justification)
SELECT c.id, r.id, 'Encryption is explicitly mentioned as a technical measure in Art. 32.'
FROM controls c, regulations r
WHERE c.code = 'ENC-01' AND r.title LIKE '%GDPR%'
ON CONFLICT (control_id, regulation_id) DO NOTHING;

-- Mapping: Human Oversight -> EU AI Act
INSERT INTO control_mappings (control_id, regulation_id, justification)
SELECT c.id, r.id, 'Article 14 requires human oversight measures.'
FROM controls c, regulations r
WHERE c.code = 'AI-01' AND r.title LIKE '%EU AI Act%'
ON CONFLICT (control_id, regulation_id) DO NOTHING;

-- Mapping: Bias Testing -> EU AI Act
INSERT INTO control_mappings (control_id, regulation_id, justification)
SELECT c.id, r.id, 'Article 10 requires data governance to prevent bias.'
FROM controls c, regulations r
WHERE c.code = 'AI-02' AND r.title LIKE '%EU AI Act%'
ON CONFLICT (control_id, regulation_id) DO NOTHING;
