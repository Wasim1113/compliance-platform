export interface Control {
    id: string;
    code: string;
    title: string;
    description: string;
    status: "Implemented" | "Partial" | "Missing";
    owner: string;
    lastUpdated: string;
}

export const MOCK_CONTROLS: Control[] = [
    {
        id: "1",
        code: "AC-1",
        title: "Access Control Policy and Procedures",
        description:
            "The organization develops, documents, and disseminates to [Assignment: organization-defined personnel or roles] an access control policy.",
        status: "Implemented",
        owner: "CISO",
        lastUpdated: "2024-01-15",
    },
    {
        id: "2",
        code: "AC-2",
        title: "Account Management",
        description:
            "The organization identifies and selects the following types of information system accounts to support organizational missions/business functions.",
        status: "Implemented",
        owner: "IT Security",
        lastUpdated: "2024-02-10",
    },
    {
        id: "3",
        code: "AI-1",
        title: "AI Risk Assessment",
        description:
            "Conduct regular risk assessments for all high-risk AI systems deployed within the organization.",
        status: "Partial",
        owner: "AI Ethics Committee",
        lastUpdated: "2024-05-01",
    },
    {
        id: "4",
        code: "DP-1",
        title: "Data Minimization",
        description:
            "Ensure that personal data gathered is adequate, relevant, and limited to what is necessary in relation to the purposes for which they are processed.",
        status: "Missing",
        owner: "DPO",
        lastUpdated: "2023-11-20",
    },
];
