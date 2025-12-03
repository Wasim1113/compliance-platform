export interface Regulation {
    id: string;
    title: string;
    summary: string;
    region: "Global" | "US" | "EU" | "CA" | "NY" | "TX";
    industry: "General" | "Healthcare" | "Finance" | "Tech";
    date: string;
    applicabilityScore: number; // 0-100
    status: "New" | "Updated" | "Pending";
}

export const MOCK_REGULATIONS: Regulation[] = [
    {
        id: "1",
        title: "EU AI Act",
        summary:
            "Comprehensive regulation on artificial intelligence, categorizing AI systems by risk level and imposing strict obligations on high-risk systems.",
        region: "EU",
        industry: "Tech",
        date: "2024-05-21",
        applicabilityScore: 95,
        status: "New",
    },
    {
        id: "2",
        title: "California Consumer Privacy Act (CCPA) Amendments",
        summary:
            "New amendments regarding automated decision-making technology and consumer opt-out rights.",
        region: "CA",
        industry: "General",
        date: "2024-06-01",
        applicabilityScore: 80,
        status: "Updated",
    },
    {
        id: "3",
        title: "HIPAA Privacy Rule Update Proposal",
        summary:
            "Proposed changes to enhance patient privacy regarding reproductive health care information.",
        region: "US",
        industry: "Healthcare",
        date: "2024-04-15",
        applicabilityScore: 10,
        status: "Pending",
    },
    {
        id: "4",
        title: "SEC Cybersecurity Disclosure Rules",
        summary:
            "Requirement for public companies to disclose material cybersecurity incidents and annual cybersecurity risk management, strategy, and governance.",
        region: "US",
        industry: "Finance",
        date: "2023-12-18",
        applicabilityScore: 45,
        status: "New",
    },
    {
        id: "5",
        title: "NIST AI Risk Management Framework 1.0",
        summary:
            "Voluntary guidance to improve the ability to incorporate trustworthiness considerations into the design, development, use, and evaluation of AI products, services, and systems.",
        region: "US",
        industry: "Tech",
        date: "2023-01-26",
        applicabilityScore: 60,
        status: "New",
    },
];
