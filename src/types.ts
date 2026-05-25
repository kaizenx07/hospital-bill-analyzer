export interface BillIssue {
  severity: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  recommendation: string;
  codes?: string[];
}

export interface ValidCode {
  code: string;
  type: 'ICD10' | 'CPT';
  description: string;
  valid: boolean;
}

export interface AnalysisResult {
  summary: string;
  issues: BillIssue[];
  validCodes: ValidCode[];
  suspiciousCodes: string[];
  totalCodesFound: number;
  icd10Count: number;
  cptCount: number;
}

export interface LineItem {
  description: string;
  code: string;
  amount: number;
}

export interface AnalysisResponse {
  success: boolean;
  icd10Codes: string[];
  cptCodes: string[];
  lineItems: LineItem[];
  analysisResult: AnalysisResult;
  disputeLetter: string;
  issuesFound: boolean;
  error?: string;
}
